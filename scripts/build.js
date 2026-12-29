// Writes index.html and 404.html at the root, where Cloudflare Pages serves them.
import { writeFileSync } from 'node:fs';
import { content } from '../src/content.js';
import { place } from '../src/place.js';
import { render } from '../src/page.js';

for (const [page, file] of [['home', 'index.html'], ['missing', '404.html']]) {
  writeFileSync(new URL(`../${file}`, import.meta.url), render(page, content, place));
  console.log(`wrote ${file}`);
}
