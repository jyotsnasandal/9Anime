import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

export const SITE_URL = "https://9anime.onslate.in";
export const MAX_URLS_PER_SITEMAP = 50_000;
export const MAX_SITEMAP_BYTES = 50 * 1024 * 1024;

const SITEMAP_NAMESPACE = "http://www.sitemaps.org/schemas/sitemap/0.9";
const PUBLIC_PATHS = ["/"];
const PUBLIC_DIRECTORY = fileURLToPath(new URL("../public/", import.meta.url));

function escapeXml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function canonicalizePaths(paths, siteUrl = SITE_URL) {
  const site = new URL(siteUrl);
  if (site.protocol !== "https:" || site.origin !== SITE_URL) {
    throw new Error(`Sitemap site URL must be ${SITE_URL}`);
  }

  const canonicalUrls = new Set();
  for (const routePath of paths) {
    if (
      typeof routePath !== "string" ||
      !routePath.startsWith("/") ||
      routePath.startsWith("//") ||
      routePath.includes("?") ||
      routePath.includes("#") ||
      /[\u0000-\u001f\u007f]/.test(routePath)
    ) {
      throw new Error(`Invalid public sitemap path: ${String(routePath)}`);
    }

    const normalizedPath =
      routePath === "/" ? "/" : routePath.replace(/\/+$/, "");
    const url = new URL(normalizedPath, SITE_URL);
    if (url.origin !== SITE_URL || url.search || url.hash) {
      throw new Error(`Sitemap path is not a canonical public URL: ${routePath}`);
    }
    canonicalUrls.add(url.href);
  }
  return [...canonicalUrls];
}

function renderUrlSet(urls) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="${SITEMAP_NAMESPACE}">\n${urls
    .map((url) => `  <url><loc>${escapeXml(url)}</loc></url>`)
    .join("\n")}\n</urlset>\n`;
}

function renderSitemapIndex(filenames) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="${SITEMAP_NAMESPACE}">\n${filenames
    .map(
      (filename) =>
        `  <sitemap><loc>${escapeXml(`${SITE_URL}/${filename}`)}</loc></sitemap>`,
    )
    .join("\n")}\n</sitemapindex>\n`;
}

export function createSitemapFiles(
  paths,
  { maxUrls = MAX_URLS_PER_SITEMAP, maxBytes = MAX_SITEMAP_BYTES } = {},
) {
  if (!Number.isSafeInteger(maxUrls) || maxUrls < 1 || maxUrls > MAX_URLS_PER_SITEMAP) {
    throw new Error(`maxUrls must be between 1 and ${MAX_URLS_PER_SITEMAP}`);
  }
  if (!Number.isSafeInteger(maxBytes) || maxBytes < 1 || maxBytes > MAX_SITEMAP_BYTES) {
    throw new Error(`maxBytes must be between 1 and ${MAX_SITEMAP_BYTES}`);
  }

  const urls = canonicalizePaths(paths);
  const chunks = [];
  let currentChunk = [];

  for (const url of urls) {
    const candidate = [...currentChunk, url];
    const candidateXml = renderUrlSet(candidate);
    if (
      currentChunk.length > 0 &&
      (candidate.length > maxUrls ||
        Buffer.byteLength(candidateXml, "utf8") > maxBytes)
    ) {
      chunks.push(currentChunk);
      currentChunk = [url];
    } else {
      currentChunk = candidate;
    }

    if (Buffer.byteLength(renderUrlSet(currentChunk), "utf8") > maxBytes) {
      throw new Error(`A sitemap URL exceeds the configured ${maxBytes}-byte limit`);
    }
  }
  if (currentChunk.length > 0) chunks.push(currentChunk);

  if (chunks.length === 0) {
    return new Map([["sitemap.xml", renderUrlSet([])]]);
  }
  if (chunks.length === 1) {
    return new Map([["sitemap.xml", renderUrlSet(chunks[0])]]);
  }

  const files = new Map();
  const filenames = chunks.map((_, index) => `sitemap-${index + 1}.xml`);
  chunks.forEach((chunk, index) => {
    files.set(filenames[index], renderUrlSet(chunk));
  });
  files.set("sitemap.xml", renderSitemapIndex(filenames));
  return files;
}

export async function generateSitemap() {
  const files = createSitemapFiles(PUBLIC_PATHS);
  await mkdir(PUBLIC_DIRECTORY, { recursive: true });
  await Promise.all(
    [...files].map(([filename, content]) =>
      writeFile(path.join(PUBLIC_DIRECTORY, filename), content, "utf8"),
    ),
  );

  const sitemapUrls = [...files.keys()].filter((name) =>
    /^sitemap-\d+\.xml$/.test(name),
  );
  const urlCount = sitemapUrls.length
    ? sitemapUrls.reduce((sum, filename) => {
        const content = files.get(filename);
        return sum + (content.match(/<url>/g) ?? []).length;
      }, 0)
    : (files.get("sitemap.xml").match(/<url>/g) ?? []).length;
  console.log(
    `Generated ${files.has("sitemap.xml") ? "sitemap.xml" : "sitemap files"} with ${urlCount} public URL(s): ${[...files.keys()].join(", ")}`,
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  generateSitemap().catch((error) => {
    console.error("Sitemap generation failed:", error);
    process.exitCode = 1;
  });
}
