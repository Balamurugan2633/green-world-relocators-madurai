// Blog articles shown under /blog/. Each article is one JSON file in content/posts/,
// written in the admin panel at /admin. The body is Markdown (see src/markdown.jsx).
import { slugify } from './blog.js';

export const postCategories = ['Moving tips', 'Packing', 'Costs & quotes', 'Local moves', 'Company news'];

const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// Same output on the server and in the browser, so prerendered pages hydrate cleanly.
export const formatDate = (iso) => {
  const [y, m, d] = String(iso).split('-').map(Number);
  return y && m && d ? `${d} ${months[m - 1]} ${y}` : '';
};

export const readingMinutes = (body) => Math.max(1, Math.round(String(body).split(/\s+/).filter(Boolean).length / 200));

const validDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s ?? '');

// Fills gaps so a half-finished article from the admin panel cannot break the build.
export const normalisePost = (p, file = 'new.json') => {
  const title = p.title || 'Untitled article';
  return {
    ...p,
    kind: 'post',
    slug: slugify(p.slug || file.split('/').pop().replace(/\.json$/, '')),
    title,
    date: validDate(p.date) ? p.date : '2026-01-01',
    updated: validDate(p.updated) ? p.updated : undefined,
    category: p.category || postCategories[0],
    excerpt: p.excerpt || '',
    metaTitle: p.metaTitle || `${title} | Green World Relocators`,
    description: p.description || p.excerpt || '',
    image: p.image || 'packing',
    imageAlt: p.imageAlt || '',
    body: p.body || '',
  };
};

const files = import.meta.glob('../content/posts/*.json', { eager: true, import: 'default' });

export const posts = Object.entries(files)
  .map(([file, p]) => normalisePost(p, file))
  .filter((p) => p.published !== false)
  .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
