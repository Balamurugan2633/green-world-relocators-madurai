// Writes the rendered page into dist/index.html so search engines and slow
// phones get the full content before JavaScript loads.
import { readFile, writeFile, rm } from 'node:fs/promises';
import { render, structuredData } from '../.ssr/entry-server.js';

const file = new URL('../dist/index.html', import.meta.url);
const jsonLd = JSON.stringify(structuredData()).replace(/</g, '\\u003c');
let html = await readFile(file, 'utf8');

for (const [marker, value] of [
  ['<!--app-->', render()],
  ['<!--structured-data-->', `<script type="application/ld+json">${jsonLd}</script>`],
]) {
  if (!html.includes(marker)) throw new Error(`Missing ${marker} in dist/index.html`);
  html = html.replace(marker, () => value);
}

await writeFile(file, html);
await rm(new URL('../.ssr', import.meta.url), { recursive: true, force: true });
console.log('Prerendered dist/index.html');
