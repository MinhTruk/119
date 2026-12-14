/* SEA/ATLAS Presentation Studio — PDF and Markdown prompt export. */
(function () {
  'use strict';
  var X = {};
  var S, D, el, tr, ui;

  function init() {
    S = SeaDeck.state; D = SeaDeck.data; el = SeaDeck.el; tr = SeaDeck.tr; ui = SeaDeck.ui;
    var ids = ['export-pdf', 'export-pdf-all', 'export-md', 'reset-deck'];
    ids.forEach(function (id) {
      var n = document.getElementById(id);
      if (!n) return;
      n.addEventListener('click', function () {
        closeMenus();
        if (id === 'export-pdf') printPDF('deck');
        else if (id === 'export-pdf-all') printPDF('all');
        else if (id === 'export-md') downloadMarkdown();
        else if (id === 'reset-deck') resetDeck();
      });
    });
  }

  function closeMenus() {
    Array.prototype.forEach.call(document.querySelectorAll('.menu__pop'), function (p) { p.hidden = true; });
    document.body.classList.remove('menu-open');
  }

  function storedFor(slug) {
    var deck = JSON.parse(JSON.stringify(D.decks[slug]));
    var theme = null;
    try {
      var raw = localStorage.getItem('sea-atlas-deck-demo:v3:' + slug);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && (s.v === 3 || s.v === 2) && Array.isArray(s.slides) && s.slides.length) {
          deck.slides = s.slides;
          deck.palette = Object.assign(deck.palette, s.palette || {});
          if (s.theme) theme = s.theme;
        }
      }
    } catch (e) {}
    return { deck: deck, theme: theme };
  }

  /* ---------- PDF (print CSS, one slide per page) ---------- */
  function printPDF(scope) {
    var root = document.getElementById('print-root');
    root.innerHTML = '';
    var decks = scope === 'all' ? D.order.map(function (slug) { return { slug: slug, bundled: storedFor(slug) }; })
      : [{ slug: S.slug, bundled: { deck: S.deck, theme: S.theme } }];
    var originalPalette = S.deck.palette, originalTheme = S.theme;
    var count = 0;
    decks.forEach(function (entry) {
      var deck = entry.bundled.deck;
      S.theme = entry.bundled.theme;
      S.deck.palette = deck.palette;
      deck.slides.forEach(function (sl) {
        var wrapper = document.createElement('div');
        wrapper.className = 'print-slide';
        var canvas = document.createElement('div');
        canvas.className = 'canvas';
        SeaDeck.renderCanvas(canvas, sl);
        wrapper.appendChild(canvas);
        root.appendChild(wrapper);
        count++;
      });
    });
    S.deck.palette = originalPalette;
    S.theme = originalTheme;

    if (!count) { SeaDeck.toast(ui('Nothing to export.')); return; }
    SeaDeck.toast(ui('Choose "Save as PDF" in the print dialog.'));
    var images = Array.prototype.slice.call(root.querySelectorAll('img'));
    var waits = images.map(function (img) {
      if (img.complete) return Promise.resolve();
      return new Promise(function (res) { img.onload = img.onerror = res; });
    });
    Promise.race([Promise.all(waits), new Promise(function (r) { setTimeout(r, 1200); })]).then(function () {
      setTimeout(function () { window.print(); }, 120);
    });
    window.addEventListener('afterprint', function cleanup() {
      window.removeEventListener('afterprint', cleanup);
      root.innerHTML = '';
    });
  }

  /* ---------- Markdown prompt ---------- */
  function displayText(o) { return o.edited ? o.text : tr(o.text); }

  function deckMarkdown(slug, deck, theme) {
    var name = D.names[slug] || slug;
    var p = Object.assign({}, deck.palette);
    if (theme && theme.accent) p.accent = theme.accent;
    if (theme && theme.bg) p.paper = theme.bg;
    var lines = [];
    lines.push('# Presentation Reproduction Prompt');
    lines.push('');
    lines.push('Rebuild this presentation exactly. Every object below has a position and a size in a 1280 × 720 stage. Place each object at the given coordinates and keep the layering order.');
    lines.push('');
    lines.push('## Global Settings');
    lines.push('- Presentation title: ' + name + ' — Presentation');
    lines.push('- Country: ' + name);
    lines.push('- Number of slides: ' + deck.slides.length);
    lines.push('- Language of this export: ' + S.lang);
    lines.push('- Slide ratio: 16:9 (1280 × 720 px)');
    lines.push('- Background: ' + (theme && theme.bg ? theme.bg : p.paper));
    lines.push('- Font: ' + (theme && theme.font ? theme.font : 'Fraunces for display, Archivo for body, monospace for labels'));
    lines.push('- Main colors: paper ' + p.paper + ', paper-2 ' + p.paper2 + ', ink ' + p.ink + ', muted ' + p.muted + ', accent ' + p.accent + ', accent-2 ' + (p.accent2 || p.accent));
    lines.push('- Theme override: ' + (theme && (theme.font || theme.accent || theme.bg) ? JSON.stringify(theme) : 'none'));
    lines.push('- Transition default: fade (each slide lists its own)');
    lines.push('- Layout rule: objects are absolutely positioned in percent-free pixels on a 1280 × 720 canvas; text is rendered with the colors named above.');
    lines.push('');
    deck.slides.forEach(function (sl, i) {
      lines.push('## Slide ' + (i + 1) + ' – ' + (sl.renamed || tr(sl.title)));
      lines.push('');
      lines.push('### Content');
      var texts = sl.objects.filter(function (o) { return o.t === 'text'; });
      texts.forEach(function (o) { lines.push('- ' + displayText(o)); });
      if (!texts.length) lines.push('- (no text objects)');
      lines.push('');
      lines.push('### Layout');
      lines.push('- Slide size: 1280 × 720; transition: ' + (sl.transition || 'fade'));
      lines.push('- Object list, in z-order:');
      sl.objects.forEach(function (o) {
        if (o.t === 'img') {
          lines.push('  - image at x ' + o.x + ', y ' + o.y + ', ' + o.w + ' × ' + o.h + ' px, fit ' + (o.fit || 'cover') + ', radius ' + (o.radius || 0) + ' px');
        } else if (o.t === 'shape') {
          lines.push('  - shape at x ' + o.x + ', y ' + o.y + ', ' + o.w + ' × ' + o.h + ' px, fill ' + o.fill + ', radius ' + (o.radius || 0) + ' px');
        } else if (o.t === 'link') {
          lines.push('  - link at x ' + o.x + ', y ' + o.y + ' covering ' + o.w + ' × ' + o.h + ' px, to ' + o.url);
        } else {
          lines.push('  - text box at x ' + o.x + ', y ' + o.y + ', ' + o.w + ' × ' + o.h + ' px, align ' + (o.align || 'left'));
        }
      });
      var first = texts[0];
      lines.push('');
      lines.push('### Typography');
      lines.push('- Font family: ' + (theme && theme.font && theme.font !== '' ? theme.font : 'role ' + (first ? first.font : 'sans')) + ' — display ' + p.accent + ' accents, body ' + p.ink);
      texts.slice(0, 12).forEach(function (o) {
        lines.push('- "' + displayText(o).slice(0, 90) + '" — ' + o.size + ' px, weight ' + o.weight + (o.italic ? ', italic' : '') + (o.underline ? ', underline' : '') + ', line height ' + o.lh + ', color ' + nameColor(o.color, p) + ', ' + (o.align || 'left') + ' aligned');
      });
      lines.push('');
      lines.push('### Background');
      lines.push('- Type: ' + (sl.bg ? 'solid colour' : 'deck background'));
      lines.push('- Value: ' + (sl.bg ? sl.bg : p.paper));
      lines.push('');
      lines.push('### Images');
      var imgs = sl.objects.filter(function (o) { return o.t === 'img'; });
      if (!imgs.length) lines.push('- No images on this slide.');
      imgs.forEach(function (o) {
        lines.push('- ' + o.src);
        lines.push('  - alt: ' + (o.alt || '(none)'));
        lines.push('  - size: ' + o.w + ' × ' + o.h + ' px at x ' + o.x + ', y ' + o.y);
        lines.push('  - crop: object-fit ' + (o.fit || 'cover') + ', position ' + (o.pos || 'center'));
        lines.push('  - credit: ' + (o.credit || 'Wikimedia Commons, see image-credits.md'));
      });
      lines.push('');
      lines.push('### User modifications');
      var def = D.decks[slug].slides.filter(function (d) { return d.nid === sl.nid; })[0];
      if (!def) {
        lines.push('- This slide was added by the user. Recreate it as described above.');
      } else if (JSON.stringify(def) === JSON.stringify(sl)) {
        lines.push('- None. This slide matches the atlas default.');
      } else {
        var diffs = [];
        if ((def.title || '') !== (sl.title || '')) diffs.push('title changed to "' + sl.title + '"');
        if (sl.renamed) diffs.push('slide renamed to "' + sl.renamed + '"');
        if ((def.transition || 'fade') !== (sl.transition || 'fade')) diffs.push('transition changed to ' + sl.transition);
        if (JSON.stringify(def.bg) !== JSON.stringify(sl.bg)) diffs.push('background changed to ' + (sl.bg || 'default'));
        var defById = {};
        def.objects.forEach(function (o) { defById[o.id] = o; });
        sl.objects.forEach(function (o) {
          var base = defById[o.id];
          if (!base) { diffs.push('object added (' + o.t + ' at ' + o.x + ',' + o.y + ')'); return; }
          ['x', 'y', 'w', 'h'].forEach(function (k) { if (base[k] !== o[k]) diffs.push(o.t + ' ' + k + ' ' + base[k] + ' → ' + o[k]); });
          if (base.t === 'text') {
            if (displayText(base) !== displayText(o)) diffs.push('text changed to "' + displayText(o).slice(0, 80) + '"');
            ['size', 'weight', 'align', 'color', 'lh', 'italic', 'underline', 'font'].forEach(function (k) {
              if (JSON.stringify(base[k]) !== JSON.stringify(o[k])) diffs.push('text ' + k + ' ' + JSON.stringify(base[k]) + ' → ' + JSON.stringify(o[k]));
            });
          }
          if (base.t === 'img' && base.src !== o.src) diffs.push('image replaced with ' + o.src);
          if (base.t === 'img' && base.fit !== o.fit) diffs.push('image fit changed to ' + o.fit);
        });
        var defIds = def.objects.map(function (o) { return o.id; });
        sl.objects.forEach(function (o) { defIds = defIds.filter(function (id) { return id !== o.id; }); });
        if (defIds.length) diffs.push(defIds.length + ' default object(s) removed');
        diffs.forEach(function (d) { lines.push('- ' + d); });
        if (!diffs.length) lines.push('- No visible changes.');
      }
      lines.push('');
    });
    lines.push('## Special requirements');
    lines.push('- Keep the typography scale and the 8 px spacing grid.');
    lines.push('- Do not add decorations that are not listed.');
    lines.push('- Keep the sources slide with clickable links.');
    lines.push('- All images are CC0, CC BY or CC BY-SA; keep the credit lines.');
    lines.push('');
    return lines.join('\n');
  }

  function nameColor(c, p) {
    if (!c) return p.ink;
    if (c.charAt(0) === '#') return c;
    return p[c] || c;
  }

  function downloadMarkdown() {
    var md = deckMarkdown(S.slug, S.deck, S.theme);
    var blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'sea-atlas-' + S.slug + '-prompt.md';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    SeaDeck.toast(ui('Markdown prompt downloaded.'));
  }

  function resetDeck() {
    if (!window.confirm(ui('Delete all edits for this deck and restore the original slides?'))) return;
    try {
      localStorage.removeItem('sea-atlas-deck-demo:v3:' + S.slug);
      localStorage.removeItem('sea-atlas-deck-demo-theme:v1');
    } catch (e) {}
    SeaDeck.loadDeck(S.slug);
    SeaDeck.setSave('saved');
    SeaDeck.toast(ui('Deck reset to the atlas defaults.'));
  }

  X.init = init;
  X.printPDF = printPDF;
  X.markdown = function () { return deckMarkdown(S.slug, S.deck, S.theme); };
  X.downloadMarkdown = downloadMarkdown;
  window.SeaDeck = window.SeaDeck || {};
  window.SeaDeck.exporter = X;
})();
