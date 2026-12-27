// Every page the build writes. `path` is relative to the site root and ends in
// a slash, so each page is written to <path>index.html.
import { createContext, useContext } from 'react';
import { guides } from './blog.js';
import { business } from './content.js';

export const pages = [
  { path: '', type: 'home' },
  {
    path: 'blog/',
    type: 'blog',
    title: 'Moving Guides from Madurai: City and State Routes | Green World Relocators',
    description: 'Practical moving guides for shifting from Madurai to Chennai, Coimbatore, Bengaluru, Hyderabad, Trichy, Kerala and towns across Tamil Nadu, plus local moves within Madurai.',
  },
  ...guides.map((guide) => ({
    path: `blog/${guide.slug}/`,
    type: 'guide',
    guide,
    title: guide.metaTitle,
    description: guide.description,
  })),
];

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
