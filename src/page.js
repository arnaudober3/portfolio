import { readFileSync } from 'node:fs';
import { sceneAt } from './scene.js';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8').trim();
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const ICONS = {
  linkedin: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 11v5M8 8v.01M12 16v-5M16 16v-3a2 2 0 0 0-4 0"/>',
  github: '<path d="M9 19c-4 1.5-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
  youtube: '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3Z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  download: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 20h14"/>',
  wrench: '<path d="M14.5 6.5a4 4 0 0 0-5.3 5L4 16.7 7.3 20l5.2-5.2a4 4 0 0 0 5-5.3L15 12l-3-3Z"/>',
  open: '<path d="M7 17 17 7M8 7h9v9"/>',
  copy: '<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  alert: '<path d="M12 7v6M12 16.5v.01"/><circle cx="12" cy="12" r="9"/>',
};
const icon = (name, size = 20, width = 1.8, cls = 'ic') =>
  `<svg class="${cls}" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;
const ring = '<span class="ring"></span>';

const link = ({ icon: name, name: label, url }) =>
  `<a class="btn" href="${esc(url)}" target="_blank" rel="noopener">${icon(name)}${ring}${esc(label)}</a>`;

const tag = ({ label, icon: name, color }) =>
  `<span class="tag" style="color:${color}">${icon(name, 16, 2)}${esc(label)}</span>`;

const card = ({ art, name, text, status, url }, i, { statuses }) => `
<article class="card ${i < 2 ? 'big' : 'sm'}">
<div class="view">
${read(`art/${art}.svg`)}
</div>
<div class="tx">
<div class="hd"><h2>${esc(name)}</h2>${status ? tag(statuses[status]) : ''}</div>
<p>${esc(text)}</p>
<div class="ft">
<a class="btn p" href="${esc(url)}" target="_blank" rel="noopener" aria-label="Open ${esc(name)}"><span class="lb">Open</span>${icon('open', 18)}${ring}</a>
<button class="btn i" type="button" aria-label="Copy the link to ${esc(name)}" data-copy="${esc(url)}" data-name="${esc(name)}">${icon('copy')}</button>
</div>
</div>
</article>`;

// The browser code: the modules of src/, without their imports and exports.
const script = (place, now) => {
  const code = ['scene.js', 'client.js'].map((file) => read(file))
    .join('\n').replace(/^import .*\n/gm, '').replace(/^export /gm, '').replace(/^\s*\/\/.*\n/gm, '');
  return `<script>\n(() => {\n${code}\nstart(${JSON.stringify(place)}${now ? `, ${now}` : ''});\n})();\n</script>`;
};

// page: 'home' or 'missing'. now: browser code for another clock, for the dev server only.
export function render(page, content, place, { year = new Date().getFullYear(), now } = {}) {
  const home = page === 'home';
  const still = sceneAt({ year, day: 100, hour: 13 }, place); // no JavaScript: midday in spring
  const image = content.url + 'og.png';
  const title = home ? content.name : `${content.missing.title} · ${content.name}`;

  const meta = home ? `
<meta name="description" content="${esc(content.description)}">
<link rel="canonical" href="${content.url}">
<meta property="og:type" content="website">
<meta property="og:locale" content="en_US">
<meta property="og:site_name" content="${esc(content.name)}">
<meta property="og:url" content="${content.url}">
<meta property="og:title" content="${esc(content.name)}">
<meta property="og:description" content="${esc(content.description)}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(content.shareImageAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(content.name)}">
<meta name="twitter:description" content="${esc(content.description)}">
<meta name="twitter:image" content="${image}">
<meta name="twitter:image:alt" content="${esc(content.shareImageAlt)}">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"Person","name":"Arnaud Ober","jobTitle":"Lead developer","worksFor":{"@type":"Organization","name":"Regisco"},"url":"${content.url}"}</script>` : `
<meta name="robots" content="noindex">`;

  const main = home ? `
<header>
<h1>${esc(content.name)}</h1>
<p>${esc(content.role)}</p>
</header>
<nav class="soc" aria-label="Elsewhere">
${content.links.map(link).join('\n')}
</nav>
<div class="grid">${content.projects.map((p, i) => card(p, i, content)).join('')}
</div>
<p class="foot">© <span id="year">${year}</span> ${esc(content.name)}</p>` : `
<header>
<h1>${esc(content.missing.title)}</h1>
<p>${esc(content.missing.text)}</p>
</header>
<div class="back"><a class="btn p" href="/">${esc(content.missing.back)}</a></div>`;

  return `<!DOCTYPE html>
<!-- Generated by \`npm run build\` from src/. Don't edit by hand. -->
<html lang="en" data-air="${still.air}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="theme-color" content="${still.wall}">${meta}
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/figtree.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/home.css">
<style>:root{${Object.entries(still.vars).map(([k, v]) => `--${k}:${v}`).join(';')}}</style>
<noscript><style>[data-copy]{display:none!important}</style></noscript>
${script(place, now)}
</head>
<body>
<div class="page">
<div class="pic">
${read('art/window.svg').replace('<!--screen-->', () => read(`art/screen-${home ? 'code' : '404'}.svg`))}
</div>
<main class="in">${main}
</main>${home ? `
<div class="toast" aria-hidden="true">${icon('check', 20, 1.8, 'ic good')}${icon('alert', 20, 1.8, 'ic wrong')}<span><b></b><small></small></span></div>
<p class="vh" role="status"></p>` : ''}
</div>
</body>
</html>
`;
}
