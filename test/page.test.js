import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { content } from '../src/content.js';
import { place } from '../src/place.js';
import { render } from '../src/page.js';

const built = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const pages = { 'index.html': 'home', '404.html': 'missing' };

for (const [file, page] of Object.entries(pages)) {
  test(`${file} is up to date (otherwise: npm run build)`, () => {
    const year = Number(built(file).match(/id="year">(\d{4})/)?.[1] ?? new Date().getFullYear());
    const strip = (html) => html.replace(/<style>:root.*<\/style>/, ''); // the still scene depends slightly on the year
    assert.ok(strip(built(file)) === strip(render(page, content, place, { year })), `${file} differs from src/`);
  });

  test(`${file} has unique ids, and no dev-only code`, () => {
    const ids = [...built(file).matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length);
    assert.doesNotMatch(built(file), /location\.search/);
  });
}

test('the released status switches the tag and the link', () => {
  const [game, ...others] = content.projects;
  const url = 'https://apps.apple.com/app/id0';
  const html = render('home', { ...content, projects: [{ ...game, status: 'released', url }, ...others] }, place);
  assert.match(html, /On the App Store/);
  assert.doesNotMatch(html, /App Store soon/);
  assert.match(html, new RegExp(`href="${url}"`));
  assert.match(html, new RegExp(`data-copy="${url}"`));
});
