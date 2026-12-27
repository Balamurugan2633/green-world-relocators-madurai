// Every page the build writes. `path` is relative to the site root and ends in
// a slash, so each page is written to <path>index.html.
import { createContext, useContext } from 'react';
import { guides } from './blog.js';
import { business } from './content.js';
import { posts } from './posts.js';

export const pages = [
  { path: '', type: 'home' },
  {
    path: 'blog/',
    type: 'blog',
    title: 'Moving Blog: Tips, Packing Advice and Route Guides from Madurai | Green World Relocators',
    description: 'Moving tips, packing advice and route guides for shifting from Madurai to Chennai, Coimbatore, Bengaluru, Hyderabad, Trichy, Kerala and across Tamil Nadu.',
  },
  ...guides.map((guide) => ({
    path: `blog/${guide.slug}/`,
    type: 'guide',
    guide,
    title: guide.metaTitle,
    description: guide.description,
  })),
  ...posts.map((post) => ({
    path: `blog/${post.slug}/`,
    type: 'post',
    post,
    title: post.metaTitle,
    description: post.description,
  })),
];

// Articles and guides share /blog/, so two of them must never use the same address.
const seen = new Set();
for (const p of pages) {
  if (seen.has(p.path)) throw new Error(`Two pages use the web address /${p.path}. Change one of them in the admin panel.`);
  seen.add(p.path);
}

export const pageUrl = (page) => business.url + page.path;

// Relative prefix from a page back to the site root, e.g. "../../" for a guide.
// Relative links keep the site working at a domain root or in an XAMPP subfolder.
export const rootPrefix = (path) => '../'.repeat(path.split('/').filter(Boolean).length);

// Finds the page for a browser path, which may include a subfolder.
export function pageForLocation(pathname) {
  const clean = pathname.replace(/index\.html$/, '').replace(/\/?$/, '/');
  return [...pages].sort((a, b) => b.path.length - a.path.length).find((p) => clean.endsWith(`/${p.path}`)) ?? pages[0];
}

export const RootContext = createContext('');
export const useRoot = () => useContext(RootContext);
