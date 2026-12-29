// Builds the website: reads the pages in site/ and the editable content in content/,
// fills in the {{...}} spots and writes the finished site to dist/.
// Cloudflare Pages runs this automatically:  build command "node build.js", output "dist".
const fs = require('fs');
const path = require('path');

const read = (f) => JSON.parse(fs.readFileSync(path.join(__dirname, 'content', f), 'utf8'));
const settings = read('settings.json');
const data = {
  s: settings.contact || {},
  p: settings.plans || {},
  a: read('answers.json'),
  home: read('home.json'),
  photos: read('photos.json'),
  projects: (read('projects.json').items || []).filter((x) => x && x.title_en),
  reviews: (read('reviews.json').items || []).filter((x) => x && (x.quote_en || x.quote_rw)),
  team: (read('team.json').items || []).filter((x) => x && x.name),
};
data.home.stats = (data.home.stats || []).filter((x) => x && x.value);

const KIND = {
  church: ['CHURCH', 'URUSENGERO'], home: ['HOME', 'MU RUGO'], business: ['BUSINESS', 'IKIGO'],
  hotel: ['HOTEL', 'HOTELI'], office: ['OFFICE', 'IBIRO'], school: ['SCHOOL', 'ISHURI'],
};
data.reviews.forEach((r) => { const k = KIND[r.kind] || KIND.business; r.kind_en = k[0]; r.kind_rw = k[1]; });

// phone number for links: digits only, with Rwanda code
data.s.whatsapp = String(data.s.whatsapp || '').replace(/\D/g, '');

// ---------- tiny template engine ----------
const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const filled = (v) => Array.isArray(v) ? v.length > 0 : v !== undefined && v !== null && String(v).trim() !== '';
function lookup(expr, scope) {
  for (const alt of expr.split('|')) {
    let v = scope;
    for (const k of alt.trim().split('.')) v = v == null ? undefined : v[k];
    if (filled(v)) return v;
  }
  return '';
}
function parse(src) {
  const re = /\{\{(#if|#each|else|\/if|\/each)?\s*([^}]*)\}\}/g;
  const root = { kids: [] }; const stack = [root]; let last = 0; let m;
  const top = () => stack[stack.length - 1];
  const push = (n) => { const t = top(); (t.inElse ? t.elseKids : t.kids).push(n); };
  while ((m = re.exec(src))) {
    if (m.index > last) push(src.slice(last, m.index));
    last = re.lastIndex;
    const [tag, arg] = [m[1], m[2].trim()];
    if (tag === '#if' || tag === '#each') { const n = { tag, arg, kids: [], elseKids: [] }; push(n); stack.push(n); }
    else if (tag === 'else') top().inElse = true;
    else if (tag === '/if' || tag === '/each') stack.pop();
    else push({ tag: 'var', arg });
  }
  push(src.slice(last));
  if (stack.length !== 1) throw new Error('Unclosed {{#if}} or {{#each}}');
  return root.kids;
}
function render(nodes, scope) {
  let out = '';
  for (const n of nodes) {
    if (typeof n === 'string') out += n;
    else if (n.tag === 'var') out += esc(lookup(n.arg, scope));
    else if (n.tag === '#if') out += render(filled(lookup(n.arg, scope)) ? n.kids : n.elseKids, scope);
    else if (n.tag === '#each') {
      const [name, lim] = n.arg.split(/\s+limit=/);
      let list = lookup(name, scope) || [];
      if (lim) list = list.slice(0, +lim);
      for (const it of list) out += render(n.kids, Object.assign({}, scope, { it }));
    }
  }
  return out;
}
// photo spots: <div class="slot" data-photo="key" style="...">label</div>
function photos(html) {
  return html.replace(/<div class="slot" data-photo="([\w]+)"((?: style="[^"]*")?)>(.*?)<\/div>/g, (all, key, style, label) => {
    const src = data.photos[key];
    if (!filled(src)) return `<div class="slot"${style}>${label}</div>`;
    const alt = label.replace(/<[^>]+>/g, ' ').replace(/^(Photo|Ifoto)[^:]*:\s*/i, '').trim();
    return `<div class="slot has-photo"${style}><img src="${esc(src)}" alt="${esc(alt)}" loading="lazy"></div>`;
  });
}


// empty photo spots: a clean illustration panel (icon by topic) instead of a dashed box.
// When a real photo is added in content/photos.json, the photo replaces the panel.
const ICONS = {
  chat: '<path d="M10 38l3-8a15 15 0 1 1 6 5z"/><path d="M19 21c1 4 4 7 8 8l2-2 4 2-1 4c-8 0-15-7-15-15l4-1 2 4z"/>',
  doc: '<rect x="12" y="6" width="24" height="36" rx="3"/><path d="M18 16h12M18 23h12M18 30h7"/>',
  snow: '<path d="M24 4v40M7 14l34 20M41 14L7 34"/><path d="M19 7l5 4 5-4M19 41l5-4 5 4"/>',
  bulb: '<path d="M18 34h12M19 40h10"/><path d="M24 6a12 12 0 0 0-7 22c1 1 2 3 2 5h10c0-2 1-4 2-5A12 12 0 0 0 24 6z"/>',
  bolt: '<path d="M27 4L11 27h12l-3 17 17-24H25z"/>',
  people: '<circle cx="17" cy="16" r="6"/><circle cx="33" cy="18" r="5"/><path d="M6 40c1-8 6-12 11-12s10 4 11 12M29 30c5 0 11 3 12 10"/>',
  tool: '<path d="M30 6a10 10 0 0 0-9 14L7 34a4 4 0 0 0 6 6l14-14a10 10 0 0 0 13-12l-6 6-6-1-1-6z"/>',
};
function artIcon(label, html) {
  const t = label.toLowerCase();
  if (/whatsapp|chat|ubutumwa|message/.test(t)) return 'chat';
  if (/quote|report|plan|drawing|igiciro|raporo|igishushanyo|inyandiko|gahunda/.test(t)) return 'doc';
  if (/cold|freez|chill|ubukonje|gikonje|firigo/.test(t)) return 'snow';
  if (/light|lit |stage|lamp|amatara|urumuri|ijwi/.test(t)) return 'bulb';
  if (/board|circuit|electric|wiring|amashanyarazi|insinga/.test(t)) return 'bolt';
  if (/client|manager|meeting|team|umukiriya|umuyobozi|inama|itsinda|abakozi/.test(t)) return 'people';
  return 'tool';
}
function art(html) {
  return html.replace(/<div class="slot"((?: style="[^"]*")?)>([\s\S]*?)<\/div>/g, (all, style, label) => {
    const ic = artIcon(label);
    return `<div class="slot art art-${ic}"${style} role="img" aria-label="${esc(label.replace(/<[^>]+>/g, ' ').replace(/^(Photo|Ifoto|Map|Ikarita)[^:]*:\s*/i, '').trim())}"><svg viewBox="0 0 48 48" width="56" height="56" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[ic]}</svg></div>`;
  });
}

const VER = Date.now().toString(36);
// ---------- build ----------
const SRC = path.join(__dirname, 'site');
const OUT = path.join(__dirname, 'dist');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
let pages = 0;
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const from = path.join(dir, e.name);
    const to = path.join(OUT, path.relative(SRC, from));
    if (e.isDirectory()) { fs.mkdirSync(to, { recursive: true }); walk(from); continue; }
    if (/\.(html|js)$/.test(e.name)) {
      let html = render(parse(fs.readFileSync(from, 'utf8')), data);
      if (e.name.endsWith('.html')) { html = art(photos(html)).replace(/(src|href)="((?:\.\.\/)?(?:site\.js|style\.css))"/g, (m, k, f) => `${k}="${f}?v=${VER}"`); pages++; }
      fs.writeFileSync(to, html);
    } else fs.copyFileSync(from, to);
  }
})(SRC);
console.log(`Built ${pages} pages into dist/ (${data.projects.length} projects, ${data.reviews.length} reviews, ${data.team.length} team members)`);
