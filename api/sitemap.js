import fs from 'node:fs';
import path from 'node:path';
import { supabaseAdmin } from '../lib/cms/database.js';

const BASE_URL = 'https://network-consultancy.com';
const ROOT_DIR = process.cwd();

const EXCLUDED_DIRS = new Set([
  'node_modules',
  '.git',
  '.vercel',
  'dist',
  'build'
]);

const EXCLUDED_FILES = new Set([
  '404.html',
  '500.html',
  'thank-you.html',
  'test.html'
]);
// Paths that must never appear in the sitemap.
const EXCLUDED_PATHS = new Set([
  '/resources/blogs/network-cabling-installation-uk-business-guide'
]);
// Escape XML special characters.
function escapeXml(value) {
  return String(value).replace(/[<>&'"]/g, character => ({
    '<': '&lt;',
    '>': '&gt;',
    '&': '&amp;',
    "'": '&apos;',
    '"': '&quot;'
  })[character]);
}

// Read HTML attributes regardless of their order.
function getAttributes(tag) {
  const attributes = {};
  const regex = /([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g;

  let match;

  while ((match = regex.exec(tag)) !== null) {
    attributes[match[1].toLowerCase()] =
      match[2] ?? match[3] ?? match[4] ?? '';
  }

  return attributes;
}

// Check whether a page should be excluded.
function isNoindex(html) {
  const metaTags = html.match(/<meta\b[^>]*>/gi) || [];

  return metaTags.some(tag => {
    const attributes = getAttributes(tag);
    const name = (attributes.name || '').toLowerCase();

    return ['robots', 'googlebot'].includes(name) &&
      /\bnoindex\b/i.test(attributes.content || '');
  });
}

// Extract canonical URL.
function getCanonical(html) {
  const linkTags = html.match(/<link\b[^>]*>/gi) || [];

  for (const tag of linkTags) {
    const attributes = getAttributes(tag);
    const rel = (attributes.rel || '').toLowerCase().split(/\s+/);

    if (rel.includes('canonical') && attributes.href) {
      try {
        return new URL(attributes.href, BASE_URL).href;
      } catch {
        return null;
      }
    }
  }

  return null;
}

// Read all HTML files recursively.
function getHtmlFiles(directory, results = []) {
  const entries = fs.readdirSync(directory, {
    withFileTypes: true
  });

  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;

    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      if (!EXCLUDED_DIRS.has(entry.name)) {
        getHtmlFiles(fullPath, results);
      }
    } else if (
      entry.isFile() &&
      entry.name.toLowerCase().endsWith('.html') &&
      !EXCLUDED_FILES.has(entry.name.toLowerCase())
    ) {
      results.push(fullPath);
    }
  }

  return results;
}

// Convert physical HTML paths into website URLs (no trailing slash,
// matching trailingSlash: false in vercel.json).
function getPageUrl(file) {
  const relativePath = path.relative(ROOT_DIR, file)
    .split(path.sep)
    .join('/');

  let urlPath;

  if (relativePath.toLowerCase() === 'index.html') {
    urlPath = '/';
  } else if (/\/index\.html$/i.test(relativePath)) {
    urlPath = '/' + relativePath.replace(/\/index\.html$/i, '');
  } else {
    urlPath = '/' + relativePath.replace(/\.html$/i, '');
  }

  return new URL(urlPath, BASE_URL).href;
}

// Reduce a path to the form used for comparisons:
// "/about.html" -> "/about", "/services/" -> "/services", "/services/index" -> "/services"
function normalisePath(p) {
  if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
  return p.replace(/\.html$/i, '').replace(/\/index$/i, '') || '/';
}

// Map each redirect source to its destination, using the same
// normalisation as the sitemap paths. The first matching rule wins,
// as it does on Vercel.
function loadRedirectMap() {
  const config = JSON.parse(
    fs.readFileSync(path.join(ROOT_DIR, 'vercel.json'), 'utf8')
  );

  const map = new Map();

  for (const redirect of config.redirects || []) {
    const from = normalisePath(redirect.source);

    if (!map.has(from)) {
      map.set(from, normalisePath(redirect.destination));
    }
  }

  return map;
}

// Follow chains (A -> B -> C) to the final destination.
// The seen-set stops the loop if a redirect cycle exists.
function resolveFinal(pathname, redirectMap) {
  const seen = new Set();
  let current = pathname;

  while (redirectMap.has(current) && !seen.has(current)) {
    seen.add(current);
    current = redirectMap.get(current);
  }

  return current;
}

// Generate dynamic sitemap.
export default async function handler(request, response) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return response.status(405).send('Method not allowed');
  }

  try {
    const urlMap = new Map();
    const excludedUrls = new Set();

    // 1. Collect static HTML pages.
    const files = getHtmlFiles(ROOT_DIR);

    for (const file of files) {
      const html = fs.readFileSync(file, 'utf8');
      const physicalUrl = getPageUrl(file);
      const canonical = getCanonical(html);

      if (isNoindex(html)) {
        excludedUrls.add(physicalUrl);

        if (canonical) {
          excludedUrls.add(canonical);
        }

        continue;
      }

      const pageUrl = canonical || physicalUrl;

      try {
        const parsedUrl = new URL(pageUrl);

        if (parsedUrl.origin !== BASE_URL) continue;
        if (parsedUrl.search || parsedUrl.hash) continue;

        // Normalise the path so "/services/" and "/services" are one URL.
        parsedUrl.pathname = normalisePath(parsedUrl.pathname);

        urlMap.set(parsedUrl.href, {
          loc: parsedUrl.href,
          lastmod: fs.statSync(file).mtime.toISOString()
        });
      } catch {
        console.warn('Invalid URL skipped:', pageUrl);
      }
    }

    // 2. Fetch published blogs from Supabase.
    const client = supabaseAdmin();

    const { data: posts, error: postsError } = await client
      .from('blog_posts')
      .select('id, public_slug, published_revision_id')
      .is('archived_at', null)
      .not('published_revision_id', 'is', null);

    if (postsError) throw postsError;

    const publishedPosts = posts || [];

    const revisionIds = publishedPosts
      .map(post => post.published_revision_id)
      .filter(Boolean);

    let revisions = [];

    if (revisionIds.length) {
      const { data, error } = await client
        .from('blog_revisions')
        .select('id, published_at')
        .in('id', revisionIds)
        .eq('status', 'published');

      if (error) throw error;

      revisions = data || [];
    }

    const revisionsById = new Map(
      revisions.map(revision => [revision.id, revision])
    );

    // 3. Add published CMS blogs.
    for (const post of publishedPosts) {
      const revision = revisionsById.get(post.published_revision_id);

      if (!revision || !post.public_slug) continue;

      const blogUrl = new URL(
        '/resources/blogs/' + encodeURIComponent(post.public_slug),
        BASE_URL
      ).href;

      if (excludedUrls.has(blogUrl)) continue;

      urlMap.set(blogUrl, {
        loc: blogUrl,
        lastmod: revision.published_at
          ? new Date(revision.published_at).toISOString()
          : null
      });
    }

    // 4. Replace redirecting URLs with their final destination.
    // If the destination is already listed, the source is just removed.
    const redirectMap = loadRedirectMap();

    for (const loc of [...urlMap.keys()]) {
      const pathname = normalisePath(new URL(loc).pathname);

      if (!redirectMap.has(pathname)) continue;

      const { lastmod } = urlMap.get(loc);
      const finalUrl = new URL(
        resolveFinal(pathname, redirectMap),
        BASE_URL
      ).href;

      urlMap.delete(loc);

      if (!urlMap.has(finalUrl)) {
        urlMap.set(finalUrl, { loc: finalUrl, lastmod });
      }
    }
    // 4b. Remove paths that should never appear in the sitemap.
    // Runs after the redirect step so it also catches URLs that
    // were rewritten to a destination.
    for (const loc of [...urlMap.keys()]) {
      const pathname = normalisePath(new URL(loc).pathname);

      if (EXCLUDED_PATHS.has(pathname)) {
        urlMap.delete(loc);
      }
    }
    // 5. Sort and prepare XML.
    const pages = [...urlMap.values()]
      .sort((a, b) => a.loc.localeCompare(b.loc));

    if (pages.length > 50000) {
      throw new Error('More than 50,000 URLs found.');
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(page => `  <url>
    <loc>${escapeXml(page.loc)}</loc>${page.lastmod ? `
    <lastmod>${escapeXml(page.lastmod)}</lastmod>` : ''}
  </url>`).join('\n')}
</urlset>`;

    // 6. Return XML.
    response.setHeader(
      'Content-Type',
      'application/xml; charset=utf-8'
    );

    response.setHeader(
      'Cache-Control',
      'public, s-maxage=60, stale-while-revalidate=300'
    );

    return response.status(200).send(
      request.method === 'HEAD' ? undefined : xml
    );

  } catch (error) {
    console.error('Sitemap generation failed:', error);

    return response.status(500).send('Sitemap generation failed.');
  }
}
