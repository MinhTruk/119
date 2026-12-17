#!/usr/bin/env node
/* Builds assets/data/presentation.js from 1.html.
   Run: node tools/build-presentation.js
   The atlas page is the single source of truth: slide text is taken verbatim from
   its articles, so window.I18N translations apply to 3.html as well. Re-run this
   after editing 1.html. */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, '1.html'), 'utf8');
const DEMO = process.argv.includes('--demo'); /* demo build adds Economy slides; 3.html data stays unchanged */

/* ---------- small HTML helpers ---------- */
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '\u2014', ndash: '\u2013', middot: '\u00b7', hellip: '\u2026', rsquo: '\u2019', lsquo: '\u2018', ldquo: '\u201c', rdquo: '\u201d', copy: '\u00a9', deg: '\u00b0' };
function dec(s) {
  return String(s).replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') return String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
    return ENT[e.toLowerCase()] !== undefined ? ENT[e.toLowerCase()] : m;
  });
}
function strip(s) {
  return dec(String(s).replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')).replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim();
}
const segments = [];
function txt(s) {
  const raw = String(s);
  const out = strip(raw).replace(/\s+/g, ' ').trim();
  if (/<(em|b|strong|i|span)\b/i.test(raw) && out) segments.push({ html: raw, plain: out });
  return out;
}
function attr(s, name) {
  const m = String(s).match(new RegExp(name + '="([^"]*)"', 'i'));
  return m ? dec(m[1]) : '';
}
function all(s, re) { return Array.from(String(s).matchAll(re)); }

/* ---------- shared atlas data ---------- */
const atlasLine = html.split('\n').find((l) => l.startsWith('<script>window.ATLAS='));
if (!atlasLine) throw new Error('ATLAS data not found in 1.html');
const split = atlasLine.indexOf('};window.I18N = ');
if (split < 0) throw new Error('I18N data not found in 1.html');
const ATLAS = JSON.parse(atlasLine.slice('<script>window.ATLAS='.length, split + 1));
const I18N = JSON.parse(atlasLine.slice(split + '};window.I18N = '.length).replace(/;*<\/script>[\s\S]*$/, ''));

/* ---------- palettes ---------- */
const palettes = {};
for (const m of all(html, /:root\[data-country="([a-z-]+)"\]\{([^}]*)\}/g)) {
  const p = {};
  for (const d of m[2].split(';')) {
    const kv = d.split(':'); if (kv.length === 2) p[kv[0].trim()] = kv[1].trim();
  }
  palettes[m[1]] = p;
}

/* ---------- image credits ---------- */
const credits = {};
try {
  const md = fs.readFileSync(path.join(ROOT, 'assets/countries/image-credits.md'), 'utf8');
  let country = '';
  for (const line of md.split('\n')) {
    const h = line.match(/^##\s+(.+)$/);
    if (h) { country = h[1].trim().toLowerCase(); continue; }
    const r = line.match(/^\|\s*`([^`]+)`\s*\|\s*(.*?)\s*\|\s*(.*?)\s*\|\s*(.*?)\s*\|\s*\[Commons\]\((https?:[^)]+)\)\s*\|/);
    if (r && country) {
      credits[r[1]] = { file: r[1], subject: r[2], author: r[3], licence: r[4], source: r[5] };
    }
  }
} catch (e) { /* credits are optional */ }
function creditFor(src) {
  const c = credits[src]; if (!c) return '';
  return [c.author, c.licence, 'Wikimedia Commons'].join(' \u00b7 ');
}

/* ---------- slide builder ---------- */
let uid = 0;
function nid() { return 'o' + (++uid); }
function T(text, x, y, w, h, o) {
  o = o || {};
  return {
    id: nid(), t: 'text', x, y, w, h, text: String(text),
    font: o.font || 'sans', size: o.size || 16, weight: o.weight || 400,
    italic: !!o.italic, underline: false, color: o.color || 'ink',
    align: o.align || 'left', lh: o.lh || 1.45, ls: o.ls || 0,
    caps: !!o.caps, opacity: o.opacity == null ? 1 : o.opacity
  };
}
function IMG(src, alt, x, y, w, h, o) {
  o = o || {};
  return { id: nid(), t: 'img', x, y, w, h, src, alt: alt || '', fit: o.fit || 'cover', radius: o.radius == null ? 6 : o.radius, credit: creditFor(src) };
}
function SHP(x, y, w, h, o) {
  o = o || {};
  return { id: nid(), t: 'shape', x, y, w, h, fill: o.fill || 'line', radius: o.radius || 0, opacity: o.opacity == null ? 1 : o.opacity };
}
function slide(title, layout, objects, o) {
  o = o || {};
  return { nid: null, title: title, layout: layout, transition: o.transition || 'fade', bg: o.bg || null, objects: objects };
}

function sectionHead(title, num, code, accent, note) {
  const objs = [
    T(num + ' \u00b7 ' + code, 64, 52, 460, 22, { font: 'mono', size: 12, color: 'muted', caps: true, ls: 1.6 }),
    T(title, 64, 84, 900, 58, { font: 'display', size: 42, weight: 600, color: 'ink', lh: 1.1 }),
    SHP(64, 156, 56, 3, { fill: 'accent' })
  ];
  if (note) objs.push(T(note, 64, 172, 900, 22, { font: 'mono', size: 11, color: 'muted', caps: true, ls: 1.2 }));
  return objs;
}
function footerSlide(s, idx, total, name) {
  const objs = [
    T(name + ' \u00b7 SEA/ATLAS', 64, 668, 600, 20, { font: 'mono', size: 10, color: 'muted', caps: true, ls: 1.4 }),
    T(String(idx + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0'), 1150, 668, 66, 20, { font: 'mono', size: 10, color: 'muted', align: 'right', caps: true, ls: 1.4 })
  ];
  return s.objects.push.apply(s.objects, objs), s;
}

const decks = {};
const usedStrings = new Set();
function use(s) { if (s && typeof s === 'string') usedStrings.add(s); return s; }
function U(s) { use(s); return s; }

for (const slug of ATLAS.order) {
  const name = ATLAS.names[slug];
  const code = ATLAS.codes[slug];
  const pal = Object.assign({ '--paper': '#f4ede2', '--paper-2': '#ece3d4', '--ink': '#191714', '--muted': '#6b6358', '--line': 'rgba(25,23,20,.15)', '--accent': '#9e2a2b', '--accent-2': '#2f6b4f' }, palettes[slug] || {});
  const m = html.match(new RegExp('<article class="poster[^"]*" id="poster-' + slug + '"[\\s\\S]*?</article>'));
  if (!m) throw new Error('article not found: ' + slug);
  const art = m[0];

  const heroImg = art.match(/<figure class="hero__fig">[\s\S]*?<img src="([^"]+)" alt="([^"]*)"/);
  const heroCap = art.match(/<figure class="hero__fig">[\s\S]*?<figcaption>(.*?)<\/figcaption>/);
  const nameH = art.match(/<h1 class="hero__name"[^>]*>(.*?)<\/h1>/);
  const tag = art.match(/<p class="hero__tag">([\s\S]*?)<\/p>/);
  const metaBlock = art.match(/<ul class="hero__meta">([\s\S]*?)<\/ul>/);
  const meta = metaBlock ? all(metaBlock[1], /<li>([\s\S]*?)<\/li>/g).map((x) => txt(x[1])) : [];

  const folder = 'assets/countries/' + slug + '/';
  const slides = [];
  const total0 = 10;

  /* 1 cover */
  {
    const objs = [
      SHP(64, 64, 4, 592, { fill: 'accent' }),
      T('SEA / ATLAS \u00b7 ' + code, 96, 76, 500, 20, { font: 'mono', size: 11, color: 'accent', caps: true, ls: 2 }),
      T(name, 96, 120, 610, 132, { font: 'display', size: 88, weight: 600, color: 'ink', lh: 0.98 }),
      T(tag ? txt(tag[1]) : '', 96, 286, 520, 132, { font: 'sans', size: 19, color: 'ink', lh: 1.5, opacity: 0.86 })
    ];
    const startY = 452;
    meta.slice(0, 4).forEach((it, i) => {
      objs.push(T(it, 96, startY + i * 36, 500, 26, { font: 'mono', size: 13, color: 'ink', caps: false, ls: 0.2 }));
      objs.push(SHP(96, startY + i * 36 + 31, 480, 1, { fill: 'line' }));
    });
    if (heroImg) {
      objs.push(IMG(heroImg[1], heroImg[2], 686, 64, 530, 520, { radius: 8 }));
      objs.push(T(heroCap ? txt(heroCap[1].replace(/<\/span>\s*<span[^>]*>/g, ' \u00b7 ')) : '', 686, 594, 530, 20, { font: 'mono', size: 10, color: 'muted', caps: true, ls: 1 }));
    }
    const s = slide(name, 'cover', objs, { transition: 'slide' });
    slides.push(s);
  }

  /* parse sections */
  const sections = all(art, /<section class="sec"[^>]*>([\s\S]*?)<\/section>/g).map((x) => x[1]);
  const secTitle = (s) => { const t = s.match(/<h2 class="sec__title"[^>]*>([\s\S]*?)<\/h2>/); return t ? txt(t[1]) : ''; };
  const secNote = (s) => { const t = s.match(/<span class="sec__note">([\s\S]*?)<\/span>/); return t ? txt(t[1]) : ''; };
  const findSec = (prefix) => sections.find((s) => secTitle(s).toLowerCase().indexOf(prefix) === 0) || '';

  /* 2 at a glance */
  {
    const sec = findSec('at a glance');
    const stats = all(sec, /<div class="stat"[^>]*>([\s\S]*?)<\/div>/g).map((x) => ({
      k: txt((x[1].match(/<p class="stat__k">([\s\S]*?)<\/p>/) || [, ''])[1]),
      v: txt((x[1].match(/<p class="stat__v">([\s\S]*?)<\/p>/) || [, ''])[1]),
      n: txt((x[1].match(/<p class="stat__n">([\s\S]*?)<\/p>/) || [, ''])[1])
    })).filter((s) => s.k);
    const foot = (sec.match(/<div class="glance__foot">([\s\S]*?)<\/div>/) || [, ''])[1];
    const foots = all(foot, /<span class="micro">([\s\S]*?)<\/span>/g).map((x) => txt(x[1]));
    const objs = sectionHead(U('At a glance'), '02', name, code, secNote(sec));
    const cols = 3, cw = 368, ch = 176, gx = 24, gy = 26, x0 = 64, y0 = 214;
    stats.slice(0, 6).forEach((st, i) => {
      const x = x0 + (i % cols) * (cw + gx), y = y0 + Math.floor(i / cols) * (ch + gy);
      objs.push(SHP(x, y, cw, ch, { fill: 'paper2', radius: 8 }));
      objs.push(T(U(st.k), x + 22, y + 20, cw - 44, 18, { font: 'mono', size: 10, color: 'muted', caps: true, ls: 1.4 }));
      objs.push(T(st.v, x + 22, y + 44, cw - 44, 58, { font: 'display', size: st.v.length > 14 ? 27 : 40, weight: 600, color: 'accent', lh: 1.05 }));
      objs.push(T(st.n, x + 22, y + 106, cw - 44, 56, { font: 'sans', size: 12, color: 'ink', lh: 1.4, opacity: 0.78 }));
    });
    if (foots.length) objs.push(T(foots.join('  \u00b7  '), 64, 622, 1100, 22, { font: 'mono', size: 10, color: 'muted', caps: true, ls: 1.1 }));
    slides.push(slide(U('At a glance'), 'stats', objs));
  }

  /* 3 geography */
  {
    const sec = findSec('geography');
    const prose = all(sec, /<p class="prose"[^>]*>([\s\S]*?)<\/p>/g).map((x) => txt(x[1]));
    const facts = all(sec, /<dl class="facts">([\s\S]*?)<\/dl>/g).length
      ? all(sec.match(/<dl class="facts">([\s\S]*?)<\/dl>/)[1], /<div><dt>([\s\S]*?)<\/dt><dd>([\s\S]*?)<\/dd><\/div>/g).map((x) => [txt(x[1]), txt(x[2])])
      : [];
    const strip = sec.match(/<div class="strip">[\s\S]*?<img src="([^"]+)" alt="([^"]*)"/);
    const pull = sec.match(/<p class="pull">([\s\S]*?)<\/p>/);
    const objs = sectionHead(U('Geography and nature'), '03', name, code, secNote(sec));
    objs.push(T(U(prose[0] || ''), 64, 212, 588, 168, { font: 'sans', size: 15, color: 'ink', lh: 1.6 }));
    if (prose[1]) objs.push(T(U(prose[1]), 64, 392, 588, 150, { font: 'sans', size: 15, color: 'ink', lh: 1.6 }));
    if (facts.length) {
      facts.slice(0, 5).forEach((f, i) => {
        const y = 212 + i * 62;
        objs.push(T(U(f[0]), 700, y, 250, 18, { font: 'mono', size: 10, color: 'muted', caps: true, ls: 1.2 }));
        objs.push(T(U(f[1]), 700, y + 20, 516, 38, { font: 'sans', size: 14, color: 'ink', lh: 1.4 }));
        objs.push(SHP(700, y + 56, 516, 1, { fill: 'line' }));
      });
    }
    if (strip) {
      objs.push(IMG(strip[1], strip[2], 64, 550, 700, 150, { radius: 6 }));
      if (pull) objs.push(T(U(txt(pull[1])), 792, 560, 424, 128, { font: 'display', size: 22, italic: true, color: 'accent', lh: 1.35 }));
    }
    slides.push(slide(U('Geography and nature'), 'geo', objs));
  }

  /* 4 people and culture + 5 language/faith */
  {
    const sec = findSec('people');
    const fig = sec.match(/<figure>[\s\S]*?<img src="([^"]+)" alt="([^"]*)"/);
    const figCap = sec.match(/<figcaption>([\s\S]*?)<\/figcaption>/);
    const prose = all(sec, /<p class="prose">([\s\S]*?)<\/p>/g).map((x) => txt(x[1]));
    const rows = all(sec, /<dl class="rows">([\s\S]*?)<\/dl>/g).length
      ? all(sec.match(/<dl class="rows">([\s\S]*?)<\/dl>/)[1], /<div><dt>([\s\S]*?)<\/dt><dd>([\s\S]*?)<\/dd><\/div>/g).map((x) => [txt(x[1]), txt(x[2])])
      : [];
    {
      const objs = sectionHead(U('People and culture'), '04', name, code, secNote(sec));
      if (fig) {
        objs.push(IMG(fig[1], fig[2], 64, 212, 500, 360, { radius: 8 }));
        if (figCap) objs.push(T(U(txt(figCap[1])), 64, 582, 500, 40, { font: 'mono', size: 10, color: 'muted', caps: true, ls: 0.8, lh: 1.5 }));
      }
      objs.push(T(U(prose[0] || ''), 604, 212, 612, 240, { font: 'sans', size: 15, color: 'ink', lh: 1.6 }));
      rows.slice(0, 2).forEach((r, i) => {
        const y = 470 + i * 74;
        objs.push(T(U(r[0]), 604, y, 120, 18, { font: 'mono', size: 10, color: 'accent', caps: true, ls: 1.2 }));
        objs.push(T(U(r[1]), 730, y - 3, 486, 68, { font: 'sans', size: 13, color: 'ink', lh: 1.45 }));
        objs.push(SHP(604, y + 62, 612, 1, { fill: 'line' }));
      });
      slides.push(slide(U('People and culture'), 'culture', objs));
    }
    if (rows.length > 2) {
      const objs = sectionHead(U('Languages and beliefs'), '05', name, code, U('Language \u00b7 faith \u00b7 identity'));
      rows.slice(2, 4).forEach((r, i) => {
        const y = 224 + i * 190;
        objs.push(SHP(64, y, 560, 150, { fill: 'paper2', radius: 8 }));
        objs.push(T(U(r[0]), 88, y + 22, 300, 18, { font: 'mono', size: 10, color: 'accent', caps: true, ls: 1.4 }));
        objs.push(T(U(r[1]), 88, y + 50, 512, 90, { font: 'sans', size: 15, color: 'ink', lh: 1.55 }));
      });
      if (fig) objs.push(IMG(fig[1], fig[2], 664, 224, 552, 316, { radius: 8 }));
      objs.push(T(U('Identity is carried by language, food and the calendar of festivals.'), 664, 560, 552, 100, { font: 'display', size: 20, italic: true, color: 'ink', lh: 1.4, opacity: 0.85 }));
      slides.push(slide(U('Languages and beliefs'), 'split', objs));
    }
  }

  /* food */
  {
    const sec = findSec('food');
    const dishes = all(sec, /<figure class="dish">([\s\S]*?)<\/figure>/g).map((x) => ({
      img: (x[1].match(/<img src="([^"]+)" alt="([^"]*)"/) || []),
      name: txt((x[1].match(/<h3>([\s\S]*?)<\/h3>/) || [, ''])[1]),
      text: txt((x[1].match(/<p>([\s\S]*?)<\/p>/) || [, ''])[1]),
      where: txt((x[1].match(/<span class="where">([\s\S]*?)<\/span>/) || [, ''])[1])
    })).filter((d) => d.name);
    const also = sec.match(/<p class="food__also">([\s\S]*?)<\/p>/);
    const objs = sectionHead(U('Food'), '06', name, code, secNote(sec));
    dishes.slice(0, 3).forEach((d, i) => {
      const x = 64 + i * 392;
      if (d.img[1]) objs.push(IMG(d.img[1], d.img[2], x, 214, 368, 236, { radius: 8 }));
      objs.push(T(U(d.name), x, 466, 368, 34, { font: 'display', size: 25, weight: 600, color: 'ink', lh: 1.1 }));
      objs.push(T(U(d.text), x, 506, 368, 72, { font: 'sans', size: 13, color: 'ink', lh: 1.5, opacity: 0.86 }));
      if (d.where) objs.push(T(U(d.where), x, 584, 368, 20, { font: 'mono', size: 9, color: 'accent', caps: true, ls: 1.2 }));
    });
    if (also) objs.push(T(U(txt(also[1])), 64, 620, 1152, 34, { font: 'sans', size: 12, color: 'ink', lh: 1.45, opacity: 0.72, italic: true }));
    slides.push(slide(U('Food'), 'food', objs));
  }

  /* festivals */
  {
    const sec = findSec('food');
    // BUGFIX: the old regex stopped at the first </div> (inside the first <li>), so no festival matched.
    // Match up to the end of the festband block instead, then take every <li> item.
    const band = sec.match(/<div class="festband">([\s\S]*?)<\/ul>\s*<\/div>/);
    const fests = band ? all(band[1], /<li><span class="m">([\s\S]*?)<\/span><div><b>([\s\S]*?)<\/b><span class="d">([\s\S]*?)<\/span><\/div><\/li>/g).map((x) => [txt(x[1]), txt(x[2]), txt(x[3])]) : [];
    const objs = sectionHead(U('Festivals'), '07', name, code, U('The year, roughly'));
    fests.slice(0, 6).forEach((f, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const x = 64 + col * 588, y = 224 + row * 132;
      objs.push(T(U(f[0]), x, y, 110, 36, { font: 'mono', size: 10, color: 'accent', caps: true, ls: 1.2 })); // 36px: long month labels ('10th day, 3rd lunar month') wrap to 2 lines
      objs.push(T(U(f[1]), x + 116, y - 6, 460, 30, { font: 'display', size: 22, weight: 600, color: 'ink', lh: 1.1 }));
      objs.push(T(U(f[2]), x + 116, y + 28, 456, 56, { font: 'sans', size: 12.5, color: 'ink', lh: 1.5, opacity: 0.82 }));
      objs.push(SHP(x, y + 104, 560, 1, { fill: 'line' }));
    });
    slides.push(slide(U('Festivals'), 'fest', objs));
  }

  /* destinations */
  {
    const sec = findSec('famous');
    const tiles = all(sec, /<figure class="tile([^"]*)"[^>]*>([\s\S]*?)<\/figure>/g).map((x) => {
      const inner = x[2];
      return {
        cls: x[1],
        img: (inner.match(/<img src="([^"]+)" alt="([^"]*)"/) || []),
        b: txt((inner.match(/<b>([\s\S]*?)<\/b>/) || [, ''])[1]),
        span: txt((inner.match(/<span>([\s\S]*?)<\/span>/) || [, ''])[1]),
        h3: txt((inner.match(/<h3>([\s\S]*?)<\/h3>/) || [, ''])[1]),
        p: txt((inner.match(/<p>([\s\S]*?)<\/p>/) || [, ''])[1]),
        micro: all(inner, /<span class="micro">([\s\S]*?)<\/span>/g).map((z) => txt(z[1]))
      };
    });
    const objs = sectionHead(U('Famous destinations'), '08', name, code, secNote(sec));
    const boxes = [[64, 214, 368, 210], [456, 214, 368, 210], [848, 214, 368, 210], [64, 448, 560, 210], [648, 448, 568, 210]];
    tiles.slice(0, 5).forEach((t, i) => {
      const [x, y, w, h] = boxes[i];
      if (t.img[1]) {
        objs.push(IMG(t.img[1], t.img[2], x, y, w, h, { radius: 8 }));
        objs.push(SHP(x, y + h - 62, w, 62, { fill: 'scrim', radius: 0 }));
        objs.push(T(U(t.b), x + 16, y + h - 50, w - 32, 26, { font: 'display', size: 19, weight: 600, color: '#ffffff', lh: 1.1 }));
        objs.push(T(U(t.span), x + 16, y + h - 24, w - 32, 18, { font: 'mono', size: 9.5, color: '#ffffff', caps: true, ls: 0.8, opacity: 0.85 }));
      } else {
        objs.push(SHP(x, y, w, h, { fill: 'paper2', radius: 8 }));
        objs.push(T(U(t.micro[0] || ''), x + 18, y + 18, w - 36, 18, { font: 'mono', size: 9.5, color: 'accent', caps: true, ls: 1.1 }));
        objs.push(T(U(t.h3), x + 18, y + 44, w - 36, 32, { font: 'display', size: 23, weight: 600, color: 'ink', lh: 1.1 }));
        objs.push(T(U(t.p), x + 18, y + 84, w - 36, 84, { font: 'sans', size: 13, color: 'ink', lh: 1.5, opacity: 0.86 }));
      }
    });
    slides.push(slide(U('Famous destinations'), 'dest', objs));
  }

  /* economy (demo build only: adds one slide per country from the 07 Economy section) */
  if (DEMO) {
    const eSec = sections.find((s0) => secTitle(s0).toLowerCase().indexOf('economy') === 0) || '';
    const eIntro = txt((eSec.match(/<p class="prose econ__intro[^"]*">([\s\S]*?)<\/p>/) || [, ''])[1]);
    const eStats = all(eSec, /<div class="stat"[^>]*>([\s\S]*?)<\/div>/g).map((x) => ({
      k: txt((x[1].match(/<p class="stat__k">([\s\S]*?)<\/p>/) || [, ''])[1]),
      v: txt((x[1].match(/<p class="stat__v">([\s\S]*?)<\/p>/) || [, ''])[1]),
      n: txt((x[1].match(/<p class="stat__n">([\s\S]*?)<\/p>/) || [, ''])[1])
    })).filter((x) => x.k);
    const eNote = (h) => { const m = eSec.match(new RegExp('<h3>' + h + '<\\/h3><p>([\\s\\S]*?)<\\/p>')); return m ? txt(m[1]) : ''; };
    const eSrc = all(eSec, /<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g).map((x) => ({ url: dec(x[1]), label: txt(x[2]) }));
    const shares = eStats.slice(3, 6).map((x) => parseFloat(String(x.v).replace(/[^0-9.\-]/g, '')) || 0);
    const gauge = { gdp: eStats[0], pc: eStats[1], growth: eStats[2] };
    if (eSec) {
      const objs = sectionHead(U('Economy'), '09', name, code, U(secNote(eSec))); /* demo slide sequence: destinations is 08 */
      objs.push(T(U(eIntro), 64, 208, 560, 148, { font: 'sans', size: 14.5, color: 'ink', lh: 1.55 }));
      [gauge.gdp, gauge.pc, gauge.growth].forEach((g2, i) => {
        if (!g2) return;
        const x = 660, y = 208 + i * 96; /* tighter rows leave room for the share bar, legend and Major industries below */
        objs.push(SHP(660, y, 556, 1, { fill: 'line' }));
        objs.push(T(U(g2.k), 660, y + 8, 556, 16, { font: 'mono', size: 9.5, color: 'muted', caps: true, ls: 1.3 }));
        objs.push(T(U(g2.v), 660, y + 28, 300, 42, { font: 'display', size: 32, weight: 600, color: 'accent', lh: 1.05 }));
        objs.push(T(U(g2.n), 960, y + 34, 256, 44, { font: 'sans', size: 11.5, color: 'ink', lh: 1.4, opacity: 0.78 }));
      });
      objs.push(SHP(660, 496, 556, 1, { fill: 'line' }));
      objs.push(T(U('International trade'), 64, 372, 520, 18, { font: 'mono', size: 10, color: 'accent', caps: true, ls: 1.4 }));
      objs.push(T(U(eNote('International trade') || eNote('Trade')), 64, 396, 560, 120, { font: 'sans', size: 13, color: 'ink', lh: 1.5, opacity: 0.88 }));
      objs.push(T(U('Investment and development'), 64, 524, 520, 18, { font: 'mono', size: 10, color: 'accent', caps: true, ls: 1.4 }));
      objs.push(T(U(eNote('Investment and development')), 64, 548, 560, 96, { font: 'sans', size: 13, color: 'ink', lh: 1.5, opacity: 0.88 }));
      const tot = shares.reduce((a, b) => a + b, 0) || 1;
      const bx = 660, by = 506, bw = 556, fills = ['accent2', 'accent', 'ink'];
      objs.push(T(U('Economic structure'), 660, by, 300, 16, { font: 'mono', size: 10, color: 'accent', caps: true, ls: 1.3 }));
      let cx = bx;
      shares.forEach((v2, i) => {
        const w = Math.max(0, bw * v2 / tot);
        if (w > 1) objs.push(SHP(cx, by + 22, w, 18, { fill: fills[i] }));
        cx += w;
      });
      const leg = ['Agriculture', 'Industry', 'Services'];
      leg.forEach((lg, i) => {
        if (shares[i] == null) return;
        objs.push(T(U(lg + ' \u00b7 ' + (eStats[3 + i] ? eStats[3 + i].v : '')), bx + i * 196, by + 48, 190, 16, { font: 'mono', size: 10, color: 'ink', caps: true, ls: 0.6 }));
      });
      objs.push(T(U('Major industries'), 660, 578, 400, 16, { font: 'mono', size: 10, color: 'accent', caps: true, ls: 1.3 }));
      objs.push(T(U(eNote('Major industries')), 660, 596, 556, 44, { font: 'sans', size: 11, color: 'ink', lh: 1.4, opacity: 0.85 }));
      if (eSrc.length) {
        objs.push(T(U('Sources:') + ' ' + eSrc.map((z) => z.label).join(' \u00b7 '), 64, 648, 900, 16, { font: 'mono', size: 9.5, color: 'muted', caps: true, ls: 0.8 }));
        eSrc.slice(0, 2).forEach((z, i) => objs.push({ id: nid(), t: 'link', x: 64, y: 648, w: 900, h: 16, url: z.url, label: z.label }));
      }
      slides.push(slide(U('Economy'), 'economy', objs));
    }
  }

  /* field notes x2 */
  {
    const sec = findSec('field');
    const notes = all(sec, /<div class="note"><h3>([\s\S]*?)<\/h3><p>([\s\S]*?)<\/p><\/div>/g).map((x) => [txt(x[1]), txt(x[2])]);
    for (let part = 0; part < 2; part++) {
      const chunk = notes.slice(part * 3, part * 3 + 3);
      if (!chunk.length) continue;
      const title = part === 0 ? U('Field notes') : U('Wildlife and government');
      const objs = sectionHead(title, DEMO ? '10' : '09', name, code, part === 0 ? U('Economy \u00b7 travel \u00b7 climate') : U('Wildlife \u00b7 government \u00b7 facts'));
      chunk.forEach((nt, i) => {
        const y = 224 + i * 128;
        objs.push(T(U(nt[0]), 64, y, 300, 20, { font: 'mono', size: 10, color: 'accent', caps: true, ls: 1.4 }));
        objs.push(T(U(nt[1]), 64, y + 30, 1080, 76, { font: 'sans', size: 14, color: 'ink', lh: 1.55 }));
        objs.push(SHP(64, y + 108, 1152, 1, { fill: 'line' }));
      });
      slides.push(slide(title, 'notes', objs));
    }
  }

  /* sources */
  {
    const foot = art.match(/<footer class="sources">([\s\S]*?)<\/footer>/);
    const paras = foot ? all(foot[1], /<p>([\s\S]*?)<\/p>/g).map((x) => txt(x[1])) : [];
    const links = foot ? all(foot[1], /<li><a href="([^"]+)"[^>]*>([\s\S]*?)<span class="u">([^<]+)<\/span><\/a>/g).map((x) => ({ url: x[1], label: txt(x[2]), host: txt(x[3]) })) : [];
    const objs = sectionHead(U('Sources and references'), DEMO ? '11' : '10', name, code, U('Verified \u00b7 cross-checked \u00b7 estimated'));
    objs.push(T(U(paras[0] || ''), 64, 210, 548, 118, { font: 'sans', size: 12.5, color: 'ink', lh: 1.5, opacity: 0.88 }));
    objs.push(T(U(paras[1] || 'Photographs: Wikimedia Commons, CC BY, CC BY-SA or CC0.'), 64, 332, 548, 66, { font: 'sans', size: 11, color: 'ink', lh: 1.45, opacity: 0.7 }));
    objs.push(T(U('Image credits'), 64, 410, 300, 16, { font: 'mono', size: 9, color: 'muted', caps: true, ls: 1.2 }));
    const creditLines = [];
    const seen = {};
    slides.forEach((sl) => sl.objects.forEach((o) => {
      if (o.t === 'img' && o.credit && !seen[o.credit]) { seen[o.credit] = 1; creditLines.push(o.src.split('/').pop() + ' \u2014 ' + o.credit); }
    }));
    creditLines.slice(0, 9).forEach((line, i) => {
      objs.push(T(line, 64, 432 + i * 17, 548, 15, { font: 'mono', size: 7.5, color: 'muted', lh: 1.3 }));
    });
    objs.push(T('assets/countries/image-credits.md', 64, 600, 548, 16, { font: 'mono', size: 8.5, color: 'accent' }));
    objs.push(T(U('Reviewed 14 December 2026'), 64, 624, 548, 16, { font: 'mono', size: 9, color: 'muted', caps: true, ls: 1.1 }));
    objs.push(T(U('Session sources'), 668, 210, 300, 18, { font: 'mono', size: 9.5, color: 'muted', caps: true, ls: 1.2 }));
    links.slice(0, 7).forEach((l, i) => {
      const y = 240 + i * 60;
      objs.push(T(U(l.label), 668, y, 500, 26, { font: 'sans', size: 13, color: 'accent', lh: 1.3 }));
      objs.push(T(U(l.host), 668, y + 27, 500, 18, { font: 'mono', size: 10, color: 'muted', ls: 0.2 }));
      objs.push(SHP(668, y + 48, 548, 1, { fill: 'line' }));
    });
    const linkObjs = [];
    links.slice(0, 7).forEach((l, i) => {
      linkObjs.push({ id: 'lnk' + i, t: 'link', x: 668, y: 240 + i * 60, w: 500, h: 44, url: l.url, label: l.label });
    });
    slides.push(slide(U('Sources and references'), 'sources', objs.concat(linkObjs)));
  }

  /* number and footer every slide */
  slides.forEach((s, i) => { s.nid = slug + '-' + (i + 1); footerSlide(s, i, slides.length, name); });

  decks[slug] = {
    slug: slug, name: name, code: code,
    palette: { paper: pal['--paper'], paper2: pal['--paper-2'], ink: pal['--ink'], muted: pal['--muted'], line: pal['--line'], accent: pal['--accent'], accent2: pal['--accent-2'] },
    sources: ATLAS.sources.filter((s) => s.country === slug),
    slides: slides
  };
}

/* ---------- strings used by the studio itself ---------- */
const UI = {
  'Presentation Studio': { vi: 'Xưởng trình bày', fr: 'Studio de présentation', ru: 'Студия презентаций' },
  'Languages and beliefs': { vi: 'Ngôn ngữ và tín ngưỡng', fr: 'Langues et croyances', ru: 'Языки и верования' },
  'Wildlife and government': { vi: 'Động vật hoang dã và chính phủ', fr: 'Faune et gouvernement', ru: 'Дикая природа и власть' },
  'Sources and references': { vi: 'Nguồn và tài liệu tham khảo', fr: 'Sources et références', ru: 'Источники и ссылки' },
  'Language · faith · identity': { vi: 'Ngôn ngữ · tín ngưỡng · bản sắc', fr: 'Langue · foi · identité', ru: 'Язык · вера · идентичность' },
  'Economy · travel · climate': { vi: 'Kinh tế · đi lại · khí hậu', fr: 'Économie · voyage · climat', ru: 'Экономика · транспорт · климат' },
  'Wildlife · government · facts': { vi: 'Động vật · chính phủ · sự thật', fr: 'Faune · gouvernement · faits', ru: 'Природа · власть · факты' },
  'Verified · cross-checked · estimated': { vi: 'Đã xác minh · đối chiếu · ước tính', fr: 'Vérifié · recoupé · estimé', ru: 'Проверено · сверено · оценка' },
  'Identity is carried by language, food and the calendar of festivals.': { vi: 'Bản sắc được mang bởi ngôn ngữ, món ăn và lịch lễ hội.', fr: 'L\u2019identité passe par la langue, la cuisine et le calendrier des fêtes.', ru: 'Идентичность несут язык, кухня и календарь праздников.' },
  'Image credits': { vi: 'Ghi công ảnh', fr: 'Crédits photo', ru: 'Авторы фотографий' },
  'Session sources': { vi: 'Nguồn trong phiên', fr: 'Sources de la séance', ru: 'Источники сессии' },
  'Hot and humid all year at 26\u201329\u00b0C. Rain falls in every month; the northeast monsoon brings the wettest weeks.': {
    vi: 'Nóng ẩm quanh năm, 26\u201329\u00b0C. Mưa rơi mọi tháng; gió mùa đông bắc mang những tuần mưa nhiều nhất.',
    fr: 'Chaud et humide toute l\u2019année, 26\u201329\u00a0°C. Il pleut chaque mois ; la mousson du nord-est apporte les semaines les plus humides.',
    ru: 'Жарко и влажно круглый год, 26–29 °C. Дожди идут каждый месяц; самые влажные недели приносит северо-восточный муссон.'
  },
  'Hot and humid all year, around 27\u201332\u00b0C, with the heaviest rain from November to January.': {
    vi: 'Nóng ẩm quanh năm, khoảng 27\u201332\u00b0C, mưa nhiều nhất từ tháng 11 đến tháng 1.',
    fr: 'Chaud et humide toute l\u2019année, autour de 27\u201332\u00a0°C, avec les pluies les plus fortes de novembre à janvier.',
    ru: 'Жарко и влажно круглый год, около 27–32 °C, сильнейшие дожди с ноября по январь.'
  },
  'Tropical, around 25\u201335\u00b0C. The monsoon runs from May to October; the coolest months are December and January.': {
    vi: 'Nhiệt đới, khoảng 25\u201335\u00b0C. Mùa gió mùa từ tháng 5 đến tháng 10; tháng mát nhất là tháng 12 và tháng 1.',
    fr: 'Tropical, autour de 25\u201335\u00a0°C. La mousson va de mai à octobre ; les mois les plus frais sont décembre et janvier.',
    ru: 'Тропический климат, около 25–35 °C. Муссон длится с мая по октябрь; самые прохладные месяцы — декабрь и январь.'
  },
  'Tropical maritime, 25\u201332\u00b0C. The wet season runs June to November, and typhoons make landfall most years.': {
    vi: 'Nhiệt đới hải dương, 25\u201332\u00b0C. Mùa mưa từ tháng 6 đến tháng 11, và bão thường đổ bộ hầu hết các năm.',
    fr: 'Tropical maritime, 25\u201332\u00a0°C. La saison des pluies va de juin à novembre et les typhons touchent terre presque chaque année.',
    ru: 'Тропический морской климат, 25–32 °C. Сезон дождей длится с июня по ноябрь, тайфуны обрушиваются почти каждый год.'
  },
  'Reviewed 14 December 2026': { vi: 'Rà soát ngày 14 tháng 12 năm 2026', fr: 'Révisé le 14 décembre 2026', ru: 'Проверено 14 декабря 2026 г.' }
};

/* ---------- translations, limited to strings the deck actually uses ---------- */
const titleKeys = new Set(['Food', 'Festivals', 'At a glance', 'Geography and nature', 'People and culture', 'Famous destinations', 'Field notes', 'The year, roughly', 'Sources']);
const wanted = new Set([].concat(Array.from(usedStrings), Array.from(titleKeys)));
for (const slug of Object.keys(decks)) {
  for (const sl of decks[slug].slides) {
    for (const o of sl.objects) {
      if (o.t === 'text' && o.text) wanted.add(o.text);
    }
    if (sl.title) wanted.add(sl.title);
  }
}
const tr = {};
for (const lang of ['vi', 'fr', 'ru']) {
  tr[lang] = {};
  for (const s of wanted) {
    const v = (I18N[lang] || {})[s];
    if (v && v !== s) tr[lang][s] = v;
  }
  for (const key of Object.keys(UI)) {
    if (UI[key][lang]) tr[lang][key] = UI[key][lang];
  }

  /* The atlas dictionary is keyed by text node, because 1.html translates node by
     node. Rebuild whole-sentence translations from the original inline markup so
     a paragraph containing <em> or <b> still translates on a slide. */
  const lookup = (core) => {
    if (!core) return '';
    if (I18N[lang] && I18N[lang][core]) return I18N[lang][core];
    const cap = core.charAt(0).toUpperCase() + core.slice(1);
    return (I18N[lang] && I18N[lang][cap]) || '';
  };
  segments.forEach(({ html, plain }) => {
    if (tr[lang][plain]) return;
    let any = false;
    const acc = html.split(/<[^>]+>/).map((part) => {
      const core = part.trim();
      if (!core) return part;
      const t = lookup(core);
      if (!t) return part;
      any = true;
      return part.replace(core, t);
    }).join('').replace(/\s+/g, ' ').trim();
    if (any && acc !== plain) tr[lang][plain] = acc;
  });

  /* Composed footnote lines: translate each piece, then join. */
  wanted.forEach((key) => {
    if (tr[lang][key] || key.indexOf('\u00b7') < 0) return;
    const parts = key.split(/\s*\u00b7\s*/);
    if (parts.length < 2) return;
    const out = parts.map((p) => lookup(p) || p);
    if (out.join(' \u00b7 ') !== key) tr[lang][key] = out.join(' \u00b7 ');
  });
}

const out = {
  version: DEMO ? 3 : 2, demo: DEMO,
  generated: new Date().toISOString().slice(0, 10),
  sourceDate: ATLAS.accessed,
  order: ATLAS.order,
  names: ATLAS.names,
  codes: ATLAS.codes,
  categories: ATLAS.categories,
  sources: ATLAS.sources,
  i18n: tr,
  decks: decks
};

fs.mkdirSync(path.join(ROOT, 'assets/data'), { recursive: true });
const outFile = DEMO ? 'assets/data/presentation-demo.js' : 'assets/data/presentation.js';
const js = '/* Generated by tools/build-presentation.js' + (DEMO ? ' --demo' : '') + ' from 1.html. Do not edit by hand. */\nwindow.PRESENTATION_DATA = ' + JSON.stringify(out) + ';\n';
fs.writeFileSync(path.join(ROOT, outFile), js);
let count = 0, objs = 0;
for (const k in decks) { count += decks[k].slides.length; decks[k].slides.forEach((s) => objs += s.objects.length); }
console.log('wrote ' + outFile, (js.length / 1024).toFixed(0) + ' KB');
console.log('countries', Object.keys(decks).length, 'slides', count, 'objects', objs, 'translations', Object.keys(tr.vi).length);
