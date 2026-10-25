import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import Mock, patch
from xml.etree import ElementTree

from generate_sitemap import (
    SITEMAP_NAMESPACE,
    build_sitemap_urls,
    canonical_anime_url,
    create_sitemap_files,
    fetch_rows,
    generate_sitemap,
)


class SitemapTests(unittest.TestCase):
    def test_slug_is_encoded_as_one_path_segment(self) -> None:
        self.assertEqual(
            canonical_anime_url("my anime & more"),
            "https://9anime.onslate.in/anime/my%20anime%20%26%20more",
        )

    def test_invalid_slugs_are_skipped(self) -> None:
        for slug in (None, "", " leading", "trailing ", ".", "..", "a/b", "a?b", "a#b"):
            with self.subTest(slug=slug):
                self.assertIsNone(canonical_anime_url(slug))

    def test_xml_escapes_locations_and_deduplicates(self) -> None:
        files = create_sitemap_files(
            [
                "https://9anime.onslate.in/",
                "https://9anime.onslate.in/anime/a&b",
                "https://9anime.onslate.in/anime/a&b",
            ]
        )
        self.assertEqual(list(files), ["sitemap.xml"])
        xml = files["sitemap.xml"].decode("utf-8")
        parsed = ElementTree.fromstring(xml)
        self.assertEqual(parsed.tag, f"{{{SITEMAP_NAMESPACE}}}urlset")
        self.assertEqual(
            len(parsed.findall(f"{{{SITEMAP_NAMESPACE}}}url")),
            2,
        )
        self.assertIn("a&amp;b", xml)

    def test_splits_sitemaps_at_protocol_url_limit(self) -> None:
        import generate_sitemap

        original_limit = generate_sitemap.MAX_URLS_PER_SITEMAP
        try:
            generate_sitemap.MAX_URLS_PER_SITEMAP = 2
            files = create_sitemap_files(
                ["https://9anime.onslate.in/" + str(i) for i in range(3)]
            )
        finally:
            generate_sitemap.MAX_URLS_PER_SITEMAP = original_limit

        self.assertEqual(set(files), {"sitemap-1.xml", "sitemap-2.xml", "sitemap.xml"})
        index = ElementTree.fromstring(files["sitemap.xml"])
        self.assertEqual(index.tag, f"{{{SITEMAP_NAMESPACE}}}sitemapindex")

    def test_pagination_fetches_all_batches_in_stable_id_order(self) -> None:
        import generate_sitemap

        original_page_size = generate_sitemap.PAGE_SIZE
        generate_sitemap.PAGE_SIZE = 2
        try:
            client = Mock()
            responses = []
            for start, end, total, batch in (
                (0, 1, 3, [{"id": 1, "slug": "a"}, {"id": 2, "slug": "b"}]),
                (2, 2, 3, [{"id": 3, "slug": "c"}]),
            ):
                response = Mock()
                response.headers = {"content-range": f"{start}-{end}/{total}"}
                response.json.return_value = batch
                response.raise_for_status.return_value = None
                responses.append(response)
            client.get.side_effect = responses

            rows = fetch_rows(
                client,
                "https://supabase.example",
                "test-key",
                "anime",
                "id,slug",
            )
        finally:
            generate_sitemap.PAGE_SIZE = original_page_size

        self.assertEqual([row["slug"] for row in rows], ["a", "b", "c"])
        self.assertEqual(client.get.call_count, 2)

    def test_missing_exact_range_fails_instead_of_returning_partial_rows(self) -> None:
        client = Mock()
        response = Mock()
        response.headers = {"content-range": "0-0/*"}
        response.json.return_value = [{"id": 1, "slug": "a"}]
        response.raise_for_status.return_value = None
        client.get.return_value = response

        with self.assertRaisesRegex(RuntimeError, "exact Content-Range"):
            fetch_rows(
                client,
                "https://supabase.example",
                "test-key",
                "anime",
                "id,slug",
            )

    def test_empty_table_is_a_valid_result(self) -> None:
        client = Mock()
        response = Mock()
        response.headers = {"content-range": "*/0"}
        response.json.return_value = []
        response.raise_for_status.return_value = None
        client.get.return_value = response

        self.assertEqual(
            fetch_rows(
                client,
                "https://supabase.example",
                "test-key",
                "anime",
                "id,slug",
            ),
            [],
        )

    def test_includes_anime_detail_urls_but_not_episode_urls(self) -> None:
        urls, skipped_anime = build_sitemap_urls([{"id": 1, "slug": "naruto-eybxz"}])

        self.assertEqual(
            urls,
            [
                "https://9anime.onslate.in/",
                "https://9anime.onslate.in/anime/naruto-eybxz",
            ],
        )
        self.assertFalse(any("/episodes" in url for url in urls))
        self.assertEqual(skipped_anime, 0)

    def test_duplicate_or_invalid_anime_slugs_are_not_published(self) -> None:
        urls, skipped_anime = build_sitemap_urls(
            [
                {"id": 1, "slug": "duplicate"},
                {"id": 2, "slug": "duplicate"},
                {"id": 3, "slug": "valid"},
                {"id": 4, "slug": None},
            ]
        )

        self.assertEqual(
            urls,
            [
                "https://9anime.onslate.in/",
                "https://9anime.onslate.in/anime/valid",
            ],
        )
        self.assertEqual(skipped_anime, 3)

    def test_generator_only_queries_anime_and_writes_detail_urls(self) -> None:
        anime_response = Mock()
        anime_response.headers = {"content-range": "0-0/1"}
        anime_response.json.return_value = [{"id": 1, "slug": "example-anime"}]
        anime_response.raise_for_status.return_value = None

        client = Mock()
        client.get.return_value = anime_response

        with TemporaryDirectory() as directory:
            with (
                patch(
                    "generate_sitemap.get_environment",
                    return_value=("https://db.example", "secret"),
                ),
                patch("generate_sitemap.httpx.Client") as http_client,
                patch("generate_sitemap.PUBLIC_DIRECTORY", Path(directory)),
            ):
                http_client.return_value.__enter__.return_value = client
                database_count, url_count = generate_sitemap()

            sitemap_file = Path(directory) / "sitemap.xml"
            sitemap = ElementTree.parse(sitemap_file).getroot()

        self.assertEqual((database_count, url_count), (1, 2))
        self.assertEqual(client.get.call_count, 1)
        self.assertEqual(
            [
                location.text
                for location in sitemap.findall(
                    f"{{{SITEMAP_NAMESPACE}}}url/{{{SITEMAP_NAMESPACE}}}loc"
                )
            ],
            [
                "https://9anime.onslate.in/",
                "https://9anime.onslate.in/anime/example-anime",
            ],
        )


if __name__ == "__main__":
    unittest.main()
