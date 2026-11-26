# SEO audit and action plan

This is a code-based review of the current frontend and sitemap files, not a live
Google Search Console or performance report. SEO cannot guarantee a ranking, but
these steps make pages easier for search engines and people to understand.

## What is already in place

- `robots.txt` allows crawlers and points to a sitemap.
- There is a sitemap generator that reads anime slugs from the database and
  avoids emitting malformed or duplicate anime URLs.
- Anime detail pages have a visible title, description, poster alt text, and
  links to related genres and studios.
- Anime detail URLs use readable slugs.

## Main gaps found

### 1. Every route gets the homepage metadata

`frontend/index.html` contains one title, description, and canonical URL for the
homepage. The canonical always points to `/`, including on anime, genre, studio,
and episode routes. The React pages do not currently update those tags. Search
engines may therefore see the wrong title and canonical for those pages.

### 2. Most page content is rendered in the browser

The initial HTML contains an empty React root. Anime and listing content is
loaded from the API after JavaScript runs. Google can render JavaScript, but
rendering can take longer and some crawlers and social-media preview bots may
not see the page content or metadata. Server-side rendering or pre-rendering
would make the important pages more dependable to crawl and share.

### 3. The sitemap URL and generator output do not match

`frontend/public/robots.txt` points to `/sitemap_index.xml`, and that file
currently contains a normal sitemap URL set (not a sitemap index). However,
`workers/generate_sitemap.py` writes `sitemap.xml`. The current file can still
be read as a sitemap, but future generated updates may not reach the URL that
robots.txt advertises.

### 4. The sitemap only lists the homepage and anime detail pages

The generator includes anime detail URLs, but not genre or studio pages. Add
those only if they have useful, distinct content and should appear in search.
Episode/watch pages may be thin or near-duplicates; decide intentionally
whether they should be indexed rather than adding every route automatically.

### 5. Genre and studio pages lack a clear main heading

The genre and studio pages currently use an `h3` for their page heading. Use one
descriptive `h1` on each page so both visitors and search engines can identify
the page topic.

### 6. Social previews and structured data are missing

There are no Open Graph or Twitter/X preview tags, so shared links may show a
generic preview. There is also no structured data (JSON-LD) to describe anime
pages in a standard format.

## Recommended to-do list

### Do first

- [ ] Decide which page types should appear in search: homepage, anime details,
  genre pages, studio pages, and/or episode pages.
- [ ] Make metadata specific to each page: a unique title, a useful description,
  and an absolute canonical URL for that page. Do not reuse the homepage
  canonical on other routes.
- [ ] Choose one sitemap URL. Make the sitemap generator, generated file, and
  `robots.txt` all use that same URL. Keep the sitemap limited to canonical
  pages that return successfully and are meant to be indexed.
- [ ] Give each genre and studio page a single, descriptive `h1`.

### Improve how pages are delivered

- [ ] Server-render or pre-render the homepage and indexable anime/listing
  pages. At minimum, make each route's title, description, canonical, and main
  page content available in the initial HTML.
- [ ] If episode/watch pages should not appear in search, add a deliberate
  `noindex` policy for those pages. Do not block them in `robots.txt` if search
  engines need to read the `noindex` tag.

### Improve previews and page meaning

- [ ] Add Open Graph tags (`og:title`, `og:description`, `og:url`,
  `og:image`) and Twitter/X card tags using the page's actual content.
- [ ] Add accurate JSON-LD for anime detail pages (for example, `TVSeries`) and
  breadcrumbs where appropriate. Only include facts the site actually knows;
  do not invent ratings or review counts.
- [ ] Keep titles and descriptions natural and unique. A useful pattern is
  `Anime title | Synopsis and details | 9Anime`; describe the page in one or two
  clear sentences instead of repeating keywords.
- [ ] Check that images have meaningful alt text when they convey information.
  Use empty alt text for purely decorative images.

### Verify and maintain

- [ ] Configure the web host to serve the frontend for direct visits to routes
  like `/anime/example-slug`, while keeping API routes routed to the backend.
- [ ] Add the site to Google Search Console and Bing Webmaster Tools, submit the
  sitemap, and inspect a few anime and category URLs.
- [ ] Check mobile layout and Core Web Vitals with PageSpeed Insights. Fix
  slow-loading images and layout shifts that show up in those reports.
- [ ] Regenerate and publish the sitemap whenever anime URLs change. Only add
  `lastmod` if the database has a trustworthy last-updated date.

## Simple explanation

- **Title and description:** the page's label and short summary in search
  results.
- **Canonical:** tells search engines which URL is the official copy of a page.
- **Sitemap:** a list of the important URLs search engines should discover.
- **Rendering:** makes sure the title and page content are present when a
  crawler first opens a URL, not only after the browser runs JavaScript.
- **Search Console:** shows which pages Google found, indexed, or had trouble
  reading.

Start with unique page metadata and fixing the sitemap URL mismatch. Then make
the important routes render their content and metadata reliably, and use Search
Console to see whether Google can index them.
