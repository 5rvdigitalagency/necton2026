/**
 * scripts/generate-sitemap.cjs   (NO Supabase login needed)
 *
 * Generates sitemap.xml from:
 *   1. Static HTML files in the project
 *   2. Blog posts discovered by reading your LIVE blog listing page
 *      (https://network-consultancy.com/resources/blogs) and following
 *      its pagination links
 *
 * Safety features:
 *   - Blogs already in the existing sitemap.xml are kept (nothing is lost
 *     if the live site is temporarily unreachable)
 *   - Blogs that now return 404/410 are removed
 *   - Blog pages marked noindex are skipped
 *   - lastmod is read from each blog page (article:modified_time,
 *     JSON-LD dateModified / datePublished) when available
 *
 * Run:   node scripts/generate-sitemap.cjs
 * Needs: Node 18+ (built-in fetch)
 */

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { execFileSync } = require("child_process");

const BASE_URL = "https://network-consultancy.com";
const BLOG_PATH_PREFIX = "/resources/blogs/";

// Pages that list your blogs. The crawler follows pagination links too.
const BLOG_INDEX_PATHS = ["/resources/blogs", "/resources"];
const MAX_INDEX_PAGES = 30;

const ROOT_DIR = path.resolve(__dirname, "..");
const OUTPUT_FILE = path.join(ROOT_DIR, "sitemap.xml");

// Remembers a fingerprint of each blog page so we can detect edits and
// set lastmod automatically. Commit this file to your repo.
const STATE_FILE = path.join(ROOT_DIR, "sitemap-state.json");

const EXCLUDED_DIRS = new Set([
  "node_modules",
  ".git",
  ".github",
  ".vercel",
  "dist",
  "build"
]);

const EXCLUDED_FILES = new Set([
  "404.html",
  "500.html",
  "thank-you.html",
  "test.html"
]);

// Manual safety list. Add any blog slug here that the crawler cannot find.
const MANUAL_BLOG_SLUGS = [
  "identify-network-security-weaknesses",
  "network-infrastructure-decisions-before-scaling",
  "identify-network-capacity-problems-before-downtime",
  "it-support-companies-birmingham-break-fix-managed-it",
  "business-network-slows-down-as-company-grows",
  "remote-team-connectivity-problems",
  "network-design-deployment-services",
  "network-cabling-installation"
];

// ----------------------------------------------------------------
// Generic helpers
// ----------------------------------------------------------------

function escapeXml(value) {
  return String(value).replace(/[<>&'"]/g, character => ({
    "<": "&lt;",
    ">": "&gt;",
    "&": "&amp;",
    "'": "&apos;",
    '"': "&quot;"
  })[character]);
}

// Read HTML attributes regardless of their order.
function getAttributes(tag) {
  const attributes = {};
  const regex = /([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g;

  let match;

  while ((match = regex.exec(tag)) !== null) {
    attributes[match[1].toLowerCase()] =
      match[2] ?? match[3] ?? match[4] ?? "";
  }

  return attributes;
}

function isNoindex(html) {
  const metaTags = html.match(/<meta\b[^>]*>/gi) || [];

  for (const tag of metaTags) {
    const attributes = getAttributes(tag);
    const name = (attributes.name || "").toLowerCase();

    if (
      ["robots", "googlebot"].includes(name) &&
      /\bnoindex\b/i.test(attributes.content || "")
    ) {
      return true;
    }
  }

  return false;
}

function getCanonical(html) {
  const linkTags = html.match(/<link\b[^>]*>/gi) || [];

  for (const tag of linkTags) {
    const attributes = getAttributes(tag);
    const rel = (attributes.rel || "").toLowerCase().split(/\s+/);

    if (rel.includes("canonical") && attributes.href) {
      try {
        return new URL(attributes.href, BASE_URL).href;
      } catch {
        return null;
      }
    }
  }

  return null;
}

function toIsoDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

// ----------------------------------------------------------------
// Network helpers
// ----------------------------------------------------------------

async function fetchPage(url) {
  try {
    const response = await fetch(url, {
      redirect: "follow",
      signal: AbortSignal.timeout(15000),
      headers: { "User-Agent": "NetworkConsultancySitemapBot/1.0" }
    });

    const text = response.ok ? await response.text() : "";

    return {
      ok: response.ok,
      status: response.status,
      text,
      redirected: response.redirected,
      finalUrl: response.url
    };
  } catch (error) {
    return { ok: false, status: 0, text: "", error: error.message };
  }
}

// ----------------------------------------------------------------
// Blog discovery
// ----------------------------------------------------------------

// Find blog post links and pagination links inside a listing page.
function collectLinks(html) {
  const slugs = new Set();
  const pages = new Set();

  const regex = /href\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
  let match;

  while ((match = regex.exec(html)) !== null) {
    const href = (match[1] ?? match[2] ?? "").trim();
    if (!href || href.startsWith("#") || /^(mailto|tel|javascript):/i.test(href)) {
      continue;
    }

    let url;

    try {
      url = new URL(href, BASE_URL);
    } catch {
      continue;
    }

    if (url.origin !== BASE_URL) continue;

    const pathname = url.pathname;

    // Blog post: /resources/blogs/<slug>
    if (pathname.startsWith(BLOG_PATH_PREFIX) && !url.search) {
      const rest = pathname.slice(BLOG_PATH_PREFIX.length).replace(/\/$/, "");

      // Pagination like /resources/blogs/page/2
      if (/^page\/\d+$/i.test(rest)) {
        pages.add(url.href);
        continue;
      }

      if (rest && !rest.includes("/")) {
        try {
          slugs.add(decodeURIComponent(rest));
        } catch {
          slugs.add(rest);
        }
      }

      continue;
    }

    // Pagination like /resources/blogs?page=2
    const isBlogIndex = BLOG_INDEX_PATHS.some(
      p => pathname === p || pathname === p + "/"
    );

    if (isBlogIndex && /(^|&)page=\d+/i.test(url.search.slice(1))) {
      pages.add(url.href);
    }
  }

  return { slugs, pages };
}

async function crawlBlogIndex() {
  const queue = BLOG_INDEX_PATHS.map(p => new URL(p, BASE_URL).href);
  const visited = new Set();
  const found = new Set();

  while (queue.length && visited.size < MAX_INDEX_PAGES) {
    const url = queue.shift();

    if (visited.has(url)) continue;
    visited.add(url);

    const page = await fetchPage(url);

    if (!page.ok) {
      console.warn(`  Could not read ${url} (status ${page.status || page.error})`);
      continue;
    }

    const { slugs, pages } = collectLinks(page.text);

    slugs.forEach(slug => found.add(slug));
    pages.forEach(next => {
      if (!visited.has(next)) queue.push(next);
    });
  }

  return found;
}

// Opens the blog listing in a real (headless) browser so blogs that are
// loaded by JavaScript are visible. Needs: npm i -D playwright
//                                          npx playwright install chromium
async function crawlBlogIndexWithBrowser() {
  let chromium;

  try {
    ({ chromium } = require("playwright"));
  } catch {
    console.warn("  Playwright not installed - skipping browser crawl.");
    return new Set();
  }

  const found = new Set();
  let browser;

  try {
    browser = await chromium.launch();
    const page = await browser.newPage();

    const queue = BLOG_INDEX_PATHS.map(p => new URL(p, BASE_URL).href);
    const visited = new Set();

    while (queue.length && visited.size < MAX_INDEX_PAGES) {
      const url = queue.shift();

      if (visited.has(url)) continue;
      visited.add(url);

      try {
        await page.goto(url, { waitUntil: "networkidle", timeout: 45000 });

        // Scroll to the bottom a few times to trigger lazy loading.
        for (let i = 0; i < 6; i++) {
          await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
          await page.waitForTimeout(700);
        }

        // Click "Load more" / "Show more" buttons if the page has them.
        for (let i = 0; i < 15; i++) {
          const button = page
            .getByRole("button", { name: /load more|show more|view more/i })
            .first();

          if (!(await button.isVisible().catch(() => false))) break;

          await button.click().catch(() => {});
          await page.waitForTimeout(1000);
        }

        const { slugs, pages } = collectLinks(await page.content());

        slugs.forEach(slug => found.add(slug));
        pages.forEach(next => {
          if (!visited.has(next)) queue.push(next);
        });
      } catch (error) {
        console.warn(`  Browser could not load ${url}: ${error.message}`);
      }
    }
  } catch (error) {
    console.warn("  Browser crawl failed:", error.message);
  } finally {
    if (browser) await browser.close();
  }

  return found;
}

// Read the existing sitemap.xml so known blogs are never lost.
function readPreviousBlogs() {
  const previous = new Map();

  if (!fs.existsSync(OUTPUT_FILE)) return previous;

  const xml = fs.readFileSync(OUTPUT_FILE, "utf8");
  const blocks = xml.match(/<url>[\s\S]*?<\/url>/g) || [];

  for (const block of blocks) {
    const loc = (block.match(/<loc>([^<]+)<\/loc>/) || [])[1];
    const lastmod = (block.match(/<lastmod>([^<]+)<\/lastmod>/) || [])[1] || null;

    if (!loc) continue;

    const decoded = loc
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
      .replace(/&amp;/g, "&");

    let url;

    try {
      url = new URL(decoded);
    } catch {
      continue;
    }

    if (url.origin === BASE_URL && url.pathname.startsWith(BLOG_PATH_PREFIX)) {
      const rest = url.pathname.slice(BLOG_PATH_PREFIX.length).replace(/\/$/, "");

      if (rest && !rest.includes("/")) {
        let slug = rest;

        try {
          slug = decodeURIComponent(rest);
        } catch {
          // keep raw slug
        }

        previous.set(slug, lastmod);
      }
    }
  }

  return previous;
}

// Read the last-modified date from a blog page.
function extractLastModified(html) {
  const metaTags = html.match(/<meta\b[^>]*>/gi) || [];
  const wanted = [
    "article:modified_time",
    "og:updated_time",
    "article:published_time"
  ];

  for (const key of wanted) {
    for (const tag of metaTags) {
      const attributes = getAttributes(tag);
      const name = (attributes.property || attributes.name || "").toLowerCase();

      if (name === key) {
        const iso = toIsoDate(attributes.content);
        if (iso) return iso;
      }
    }
  }

  const modified = html.match(/"dateModified"\s*:\s*"([^"]+)"/);
  if (modified && toIsoDate(modified[1])) return toIsoDate(modified[1]);

  const published = html.match(/"datePublished"\s*:\s*"([^"]+)"/);
  if (published && toIsoDate(published[1])) return toIsoDate(published[1]);

  return null;
}

// Check one blog page: still exists? indexable? when was it modified?
function normalizePath(value) {
  try {
    return decodeURIComponent(new URL(value, BASE_URL).pathname).replace(/\/+$/, "");
  } catch {
    return null;
  }
}

// If a URL points to another blog, return that blog's slug.
function blogSlugFromUrl(value) {
  const p = normalizePath(value);

  if (!p || !p.startsWith(BLOG_PATH_PREFIX.replace(/\/$/, "") + "/")) return null;

  const rest = p.slice(BLOG_PATH_PREFIX.length);

  return rest && !rest.includes("/") ? rest : null;
}

// Fingerprint of the page content (ignores scripts, styles, comments).
function getContentHash(html) {
  const cleaned = html
    .replace(/<script\b(?![^>]*application\/ld\+json)[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[\s\S]*?<\/style>/gi, "")
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\s(nonce|data-reactid|data-react-helmet)="[^"]*"/gi, "")
    .replace(/\s+/g, " ")
    .trim();

  return crypto.createHash("sha256").update(cleaned).digest("hex");
}

// Check one blog page: still exists? same URL? indexable? changed?
async function inspectBlog(slug) {
  const url = new URL(BLOG_PATH_PREFIX + encodeURIComponent(slug), BASE_URL).href;
  const page = await fetchPage(url);

  if (page.status === 404 || page.status === 410) {
    return { url, remove: true, reason: `HTTP ${page.status}` };
  }

  if (!page.ok) {
    // Temporary problem: keep the URL, no new info.
    return { url, remove: false, temporaryError: true };
  }

  // The old URL redirects to a new one (slug was renamed).
  if (page.redirected && normalizePath(page.finalUrl) !== normalizePath(url)) {
    return {
      url,
      remove: true,
      reason: `redirects to ${page.finalUrl}`,
      moveTo: blogSlugFromUrl(page.finalUrl)
    };
  }

  if (isNoindex(page.text)) {
    return { url, remove: true, reason: "noindex" };
  }

  // The page says its real address is a different URL.
  const canonical = getCanonical(page.text);

  if (canonical && normalizePath(canonical) !== normalizePath(url)) {
    return {
      url,
      remove: true,
      reason: `canonical points to ${canonical}`,
      moveTo: blogSlugFromUrl(canonical)
    };
  }

  return {
    url,
    remove: false,
    metaDate: extractLastModified(page.text),
    hash: getContentHash(page.text)
  };
}

function loadState() {
  try {
    return JSON.parse(fs.readFileSync(STATE_FILE, "utf8"));
  } catch {
    return {};
  }
}

// Decide the lastmod for one blog.
function resolveLastmod(old, info, previousLastmod, nowIso) {
  let lastmod;

  if (!old) {
    // First time we see this blog: keep the best date we already know.
    lastmod = info.metaDate || previousLastmod || null;
  } else if (old.hash !== info.hash) {
    // Page content changed since the last run.
    lastmod = nowIso;
  } else {
    lastmod = old.lastmod || previousLastmod || info.metaDate || null;
  }

  // If the page itself reports a newer date, trust it.
  if (info.metaDate && (!lastmod || new Date(info.metaDate) > new Date(lastmod))) {
    lastmod = info.metaDate;
  }

  return lastmod;
}

// Last commit date of a file (falls back to file time).
function getFileLastmod(file) {
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%cI", "--", file], {
      cwd: ROOT_DIR,
      stdio: ["ignore", "pipe", "ignore"]
    })
      .toString()
      .trim();

    if (out) return new Date(out).toISOString();
  } catch {
    // git not available: use file time below
  }

  return fs.statSync(file).mtime.toISOString();
}

// ----------------------------------------------------------------
// Static HTML pages
// ----------------------------------------------------------------

function getHtmlFiles(directory, results = []) {
  const entries = fs.readdirSync(directory, { withFileTypes: true });

  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;

    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      if (!EXCLUDED_DIRS.has(entry.name)) {
        getHtmlFiles(fullPath, results);
      }
    } else if (
      entry.isFile() &&
      entry.name.toLowerCase().endsWith(".html")
    ) {
      results.push(fullPath);
    }
  }

  return results;
}

function getPageUrl(file) {
  const relativePath = path
    .relative(ROOT_DIR, file)
    .split(path.sep)
    .join("/");

  let urlPath;

  if (relativePath.toLowerCase() === "index.html") {
    urlPath = "/";
  } else if (/\/index\.html$/i.test(relativePath)) {
    urlPath = "/" + relativePath.replace(/\/index\.html$/i, "/");
  } else {
    urlPath = "/" + relativePath.replace(/\.html$/i, "");
  }

  return new URL(urlPath, BASE_URL).href;
}

// ----------------------------------------------------------------
// Main
// ----------------------------------------------------------------

async function generateSitemap() {
  const urlMap = new Map();
  const excludedUrls = new Set();

  // Read previous blogs BEFORE overwriting the file.
  const previousBlogs = readPreviousBlogs();

  // 1. Static HTML pages
  console.log("Scanning static HTML pages...");

  const files = getHtmlFiles(ROOT_DIR);
  let staticCount = 0;

  for (const file of files) {
    const filename = path.basename(file).toLowerCase();

    if (EXCLUDED_FILES.has(filename)) continue;

    const html = fs.readFileSync(file, "utf8");
    const canonical = getCanonical(html);
    const physicalUrl = getPageUrl(file);

    if (isNoindex(html)) {
      excludedUrls.add(physicalUrl);
      if (canonical) excludedUrls.add(canonical);
      continue;
    }

    const pageUrl = canonical || physicalUrl;

    let parsedUrl;

    try {
      parsedUrl = new URL(pageUrl);
    } catch {
      console.warn("Invalid URL skipped:", pageUrl);
      continue;
    }

    if (parsedUrl.origin !== BASE_URL) continue;
    if (parsedUrl.search || parsedUrl.hash) continue;

    const finalUrl = parsedUrl.href;
    const lastModified = getFileLastmod(file);

    urlMap.set(finalUrl, { loc: finalUrl, lastmod: lastModified });
    staticCount++;
  }

  // 2. Blogs: crawl live site + previous sitemap + manual list
  console.log("Looking for blog posts on the live site...");

  const plainFound = await crawlBlogIndex();
  console.log(`  Found by plain crawl: ${plainFound.size}`);

  const browserFound = await crawlBlogIndexWithBrowser();
  console.log(`  Found by browser crawl: ${browserFound.size}`);

  const discovered = new Set([...plainFound, ...browserFound]);

  console.log(`  Found on live blog pages: ${discovered.size}`);
  console.log(`  Already in previous sitemap: ${previousBlogs.size}`);

  const allSlugs = new Set([
    ...discovered,
    ...previousBlogs.keys(),
    ...MANUAL_BLOG_SLUGS
  ]);

  let blogCount = 0;
  const removed = [];
  const changed = [];
  const state = loadState();
  const newState = {};
  const nowIso = new Date().toISOString();

  // Note: slugs added to this Set inside the loop are visited too.
  for (const slug of allSlugs) {
    const info = await inspectBlog(slug);

    if (info.remove) {
      removed.push(`${info.url} (${info.reason})`);

      // Renamed blog: make sure the new address is included.
      if (info.moveTo && !allSlugs.has(info.moveTo)) {
        allSlugs.add(info.moveTo);
      }

      continue;
    }

    if (excludedUrls.has(info.url)) continue;
    if (urlMap.has(info.url)) continue;

    let lastmod;

    if (info.temporaryError) {
      // Site hiccup: keep what we knew before.
      lastmod = (state[slug] && state[slug].lastmod) || previousBlogs.get(slug) || null;

      if (state[slug]) newState[slug] = state[slug];
    } else {
      lastmod = resolveLastmod(
        state[slug],
        info,
        previousBlogs.get(slug) || null,
        nowIso
      );

      if (state[slug] && state[slug].hash !== info.hash) {
        changed.push(`${info.url} -> ${lastmod}`);
      }

      newState[slug] = { hash: info.hash, lastmod };
    }

    blogCount++;
    urlMap.set(info.url, { loc: info.url, lastmod });
  }

  if (removed.length) {
    console.log("Removed from sitemap (old / renamed / noindex):");
    removed.forEach(line => console.log("  -", line));
  }

  if (changed.length) {
    console.log("Blog content changed, lastmod updated:");
    changed.forEach(line => console.log("  -", line));
  }

  fs.writeFileSync(STATE_FILE, JSON.stringify(newState, null, 2) + "\n", "utf8");

  // 3. Sort and build XML
  const pages = [...urlMap.values()].sort((a, b) =>
    a.loc.localeCompare(b.loc)
  );

  if (pages.length > 50000) {
    throw new Error("More than 50,000 URLs found. A sitemap index is required.");
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map(
    page => `  <url>
    <loc>${escapeXml(page.loc)}</loc>${
      page.lastmod
        ? `
    <lastmod>${escapeXml(page.lastmod)}</lastmod>`
        : ""
    }
  </url>`
  )
  .join("\n")}
</urlset>
`;

  // 4. Write sitemap.xml
  fs.writeFileSync(OUTPUT_FILE, xml, "utf8");

  console.log("-----------------------------------");
  console.log("XML Sitemap generated successfully");
  console.log("Website:", BASE_URL);
  console.log("Static HTML URLs:", staticCount);
  console.log("Blog URLs:", blogCount);
  console.log("Total unique URLs:", pages.length);
  console.log("Output:", OUTPUT_FILE);
  console.log("-----------------------------------");
}

generateSitemap().catch(error => {
  console.error("Sitemap generation failed:", error.message);
  process.exit(1);
});