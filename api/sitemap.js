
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

// Convert physical HTML paths into website URLs.
function getPageUrl(file) {
  const relativePath = path.relative(ROOT_DIR, file)
    .split(path.sep)
    .join('/');

  let urlPath;

  if (relativePath.toLowerCase() === 'index.html') {
    urlPath = '/';
  } else if (/\/index\.html$/i.test(relativePath)) {
    urlPath = '/' + relativePath.replace(/\/index\.html$/i, '/');
  } else {
    urlPath = '/' + relativePath.replace(/\.html$/i, '');
  }

  return new URL(urlPath, BASE_URL).href;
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

    // 4. Sort and prepare XML.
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

    // 5. Return XML.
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
