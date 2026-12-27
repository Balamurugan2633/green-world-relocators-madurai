// Writes every page as its own HTML file (dist/index.html, dist/blog/index.html,
// dist/blog/<guide>/index.html) so search engines and slow phones get the full
// content, title and description before JavaScript loads. Also writes the sitemap.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { pages, pageUrl, render, structuredData } from '../.ssr/entry-server.js';

const dist = new URL('../dist/', import.meta.url);
const template = await readFile(new URL('index.html', dist), 'utf8');

const escapeAttr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function replaceOnce(html, pattern, value, name) {
  if (!pattern.test(html)) throw new Error(`Missing ${name} in dist/index.html`);
  return html.replace(pattern, () => value);
}

for (const page of pages) {
  const prefix = '../'.repeat(page.path.split('/').filter(Boolean).length);
  const url = pageUrl(page);
  const jsonLd = JSON.stringify(structuredData(page)).replace(/</g, '\\u003c');
  let html = template;

  if (page.title) {
    const title = escapeAttr(page.title);
    const description = escapeAttr(page.description);
    html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${title}</title>`, '<title>');
    html = replaceOnce(html, /<meta name="description" content="[^"]*"/, `<meta name="description" content="${description}"`, 'description');
    html = replaceOnce(html, /<meta property="og:title" content="[^"]*"/, `<meta property="og:title" content="${title}"`, 'og:title');
    html = replaceOnce(html, /<meta property="og:description" content="[^"]*"/, `<meta property="og:description" content="${description}"`, 'og:description');
    html = replaceOnce(html, /<meta property="og:type" content="[^"]*"/, `<meta property="og:type" content="${page.type === 'guide' || page.type === 'post' ? 'article' : 'website'}"`, 'og:type');
  }
  html = replaceOnce(html, /<link rel="canonical" href="[^"]*"/, `<link rel="canonical" href="${url}"`, 'canonical');
  html = replaceOnce(html, /<meta property="og:url" content="[^"]*"/, `<meta property="og:url" content="${url}"`, 'og:url');
  html = replaceOnce(html, /<div id="root"><!--app--><\/div>/, `<div id="root" data-page="${page.path}">${render(page)}</div>`, 'root');

  // Make asset links relative to this page, so the site works in a subfolder too.
  html = html.replace(/="\.\//g, `="${prefix || './'}`).replace(/(["\s,])\/assets\//g, `$1${prefix}assets/`);
  html = replaceOnce(html, /<!--structured-data-->/, `<script type="application/ld+json">${jsonLd}</script>`, 'structured-data marker');

  const dir = new URL(page.path, dist);
  await mkdir(dir, { recursive: true });
  await writeFile(new URL('index.html', dir), html);
  console.log(`Prerendered ${page.path || '/'}`);
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => { const d = p.post && (p.post.updated || p.post.date); return `  <url><loc>${pageUrl(p)}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}</url>`; }).join('\n')}
</urlset>
`;
await writeFile(new URL('sitemap.xml', dist), sitemap);
await rm(new URL('../.ssr', import.meta.url), { recursive: true, force: true });
console.log(`Wrote sitemap.xml with ${pages.length} pages`);
