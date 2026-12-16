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
      if (e.name.endsWith('.html')) { html = photos(html); pages++; }
      fs.writeFileSync(to, html);
    } else fs.copyFileSync(from, to);
  }
})(SRC);
console.log(`Built ${pages} pages into dist/ (${data.projects.length} projects, ${data.reviews.length} reviews, ${data.team.length} team members)`);
