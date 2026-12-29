// Local server. Pages are rendered from src/ on each request, and take ?hour=18.5 (0 to 24) and ?day=293 (1 to 366).
import { createServer } from 'node:http';
import { spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const TYPES = { '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const PORT = Number(process.env.PORT ?? 3000);

const now = `() => {
  const at = localTime(new Date(), place.timeZone), ask = new URLSearchParams(location.search);
  for (const key of ['hour', 'day']) if (ask.get(key)) at[key] = Number(ask.get(key));
  return at;
}`;

// a fresh process each time, so that changes in src/ show on reload
const renderPage = (page) => {
  const code = `
    import { content } from './src/content.js';
    import { place } from './src/place.js';
    import { render } from './src/page.js';
    const now = ${JSON.stringify(now)}.replace('place.timeZone', () => JSON.stringify(place.timeZone));
    process.stdout.write(render(${JSON.stringify(page)}, content, place, { now }));`;
  const run = spawnSync(process.execPath, ['--input-type=module', '-e', code], { cwd: new URL('..', import.meta.url), encoding: 'utf8' });
  return run.status === 0 ? run.stdout : `<pre>${run.stderr.replace(/</g, '&lt;')}</pre>`;
};

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  const type = TYPES[extname(pathname)];
  if (type) {
    try {
      const body = await readFile(new URL('..' + pathname, import.meta.url));
      return res.writeHead(200, { 'content-type': type }).end(body);
    } catch { /* not a file: the 404 page */ }
  }
  const home = pathname === '/';
  res.writeHead(home ? 200 : 404, { 'content-type': 'text/html; charset=utf-8' }).end(renderPage(home ? 'home' : 'missing'));
}).listen(PORT, 'localhost', () => console.log(`http://localhost:${PORT}`));
