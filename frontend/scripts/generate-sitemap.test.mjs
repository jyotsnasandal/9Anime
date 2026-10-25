import assert from "node:assert/strict";
import test from "node:test";

import {
  canonicalizePaths,
  createSitemapFiles,
} from "./generate-sitemap.mjs";

test("canonicalizes paths, removes trailing slash variants, and deduplicates", () => {
  assert.deepEqual(canonicalizePaths(["/", "/anime/example/", "/anime/example"]), [
    "https://9anime.onslate.in/",
    "https://9anime.onslate.in/anime/example",
  ]);
});

test("escapes XML metacharacters in canonical URL locations", () => {
  const files = createSitemapFiles(["/anime/a&b"]);
  assert.match(files.get("sitemap.xml"), /a&amp;b/);
  assert.match(files.get("sitemap.xml"), /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(
    files.get("sitemap.xml"),
    /xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9"/,
  );
});

test("rejects non-path, query, fragment, and invalid-site inputs", () => {
  for (const path of ["https://example.com/", "//other.example/path", "/?q=a", "/#top"]) {
    assert.throws(() => canonicalizePaths([path]), /Invalid public sitemap path/);
  }
  assert.throws(
    () => canonicalizePaths(["/"], "http://9anime.onslate.in"),
    /must be https:\/\/9anime\.onslate\.in/,
  );
});

test("splits only when URL count exceeds the configured limit", () => {
  const oneFile = createSitemapFiles(["/", "/about"], { maxUrls: 2 });
  assert.deepEqual([...oneFile.keys()], ["sitemap.xml"]);

  const splitFiles = createSitemapFiles(["/", "/about", "/contact"], {
    maxUrls: 2,
  });
  assert.deepEqual([...splitFiles.keys()], [
    "sitemap-1.xml",
    "sitemap-2.xml",
    "sitemap.xml",
  ]);
  assert.match(splitFiles.get("sitemap.xml"), /sitemap-1\.xml/);
  assert.equal(
    [...splitFiles.values()].filter((xml) => xml.includes("<url>")).length,
    2,
  );
});

test("splits when uncompressed sitemap size exceeds the limit", () => {
  const files = createSitemapFiles(["/one", "/two"], {
    maxBytes: Buffer.byteLength(
      createSitemapFiles(["/one"]).get("sitemap.xml"),
      "utf8",
    ),
  });
  assert.deepEqual([...files.keys()], [
    "sitemap-1.xml",
    "sitemap-2.xml",
    "sitemap.xml",
  ]);
});

test("rejects invalid sitemap protocol limits", () => {
  assert.throws(() => createSitemapFiles(["/"], { maxUrls: 0 }), /maxUrls/);
  assert.throws(() => createSitemapFiles(["/"], { maxBytes: 0 }), /maxBytes/);
});
