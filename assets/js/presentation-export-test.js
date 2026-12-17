/* SEA/ATLAS Presentation Studio — PDF and Markdown prompt export. */
(function () {
  'use strict';
  var X = {};
  var S, D, el, tr, ui;

  function init() {
    S = SeaDeck.state; D = SeaDeck.data; el = SeaDeck.el; tr = SeaDeck.tr; ui = SeaDeck.ui;
    var ids = ['export-pdf', 'export-pdf-all', 'export-md', 'export-txt', 'export-docx', 'reset-deck'];
    ids.forEach(function (id) {
      var n = document.getElementById(id);
      if (!n) return;
      n.addEventListener('click', function () {
        closeMenus();
        if (id === 'export-pdf') printPDF('deck');
        else if (id === 'export-pdf-all') printPDF('all');
        else if (id === 'export-md') downloadMarkdown();
        else if (id === 'export-txt') downloadScript('txt');
        else if (id === 'export-docx') downloadScript('docx');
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
      var raw = localStorage.getItem('sea-atlas-deck-test:v3:' + slug);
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

  /* ---------- A2 speaking script: one page per slide, editable text ---------- */
  var SCRIPT_GERUNDS = [
    'Travelling to a new country helps us learn about a different culture.',
    'Visiting the capital is a good first step for visitors.',
    'Learning about history makes a trip more interesting.',
    'Many people enjoy celebrating local festivals with their family.',
    'Eating local food is a simple way to understand a country.',
    'Speaking with local people helps us practise a new language.',
    'Walking in nature is comfortable and peaceful.',
    'Cooking with fresh vegetables is popular in many homes.'
  ];
  var SCRIPT_VOCAB = ['ASEAN member country', 'official language', 'regional cooperation', 'mainland', 'population', 'ethnic group', 'capital city', 'currency', 'national festival', 'local food'];
  var SCRIPT_ELISION = ['different', 'interesting', 'comfortable', 'vegetable', 'family'];

  function cleanForScript(t) {
    return String(t || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function scriptPages(slug, deck) {
    var name = D.names[slug] || slug;
    var intro;
    if (slug === 'vietnam') intro = 'Hello. Our group will talk about Viet Nam. Viet Nam is an ASEAN member country in Southeast Asia. Our capital city is Ha Noi. The currency is the dong, and the official language is Vietnamese. The population is about 101 million people.';
    else if (slug === 'indonesia') intro = 'Hello. Our group will talk about Indonesia. Indonesia is an ASEAN member country. Our capital city is Jakarta, and the official language is Indonesian. The currency is the rupiah. Talking about the population is interesting because it is very large.';
    else intro = 'Hello. Our group will talk about ' + name + '. ' + name + ' is an ASEAN member country. Our topic is colours of ASEAN: people, food, festivals and places. Regional cooperation helps ASEAN member countries work together.';
    var pages = [];
    (deck.slides || []).forEach(function (sl, i) {
      var title = sl.renamed || (sl.title ? tr(sl.title) : 'Slide');
      var texts = (sl.objects || []).filter(function (o) { return o.t === 'text'; }).map(function (o) { return cleanForScript(displayText(o)); }).filter(function (t) { return t && t.length > 18; });
      var body = '';
      if (i === 0) body = intro;
      else if (texts.length) body = 'On this slide, ' + title.toLowerCase() + ' is the topic. ' + texts.slice(0, 2).join(' ') + ' Visiting local places and talking with people can teach us more.';
      else body = 'On this slide, ' + title.toLowerCase() + ' is the topic. Look at the pictures and think about daily life here.';
      var gerund = SCRIPT_GERUNDS[i % SCRIPT_GERUNDS.length];
      var vocab = [SCRIPT_VOCAB[i % SCRIPT_VOCAB.length], SCRIPT_VOCAB[(i + 1) % SCRIPT_VOCAB.length]].join(' and ');
      pages.push({ title: title, body: body, gerund: gerund, vocab: vocab, index: i + 1 });
    });
    return pages;
  }

  function scriptText(slug, deck) {
    var name = D.names[slug] || slug;
    var lines = [];
    lines.push(name.toUpperCase() + ' - speaking script (easy English, about A2)');
    lines.push('');
    lines.push('How to use: one page = one slide. Read the part under Say aloud. The gerund sentence is bold in DOCX.');
    lines.push('ASEAN words to use: ' + SCRIPT_VOCAB.join(', ') + '.');
    lines.push('Say these words carefully: ' + SCRIPT_ELISION.join(', ') + '.');
    lines.push('');
    scriptPages(slug, deck).forEach(function (p) {
      lines.push('--- Slide ' + p.index + ': ' + p.title + ' ---');
      lines.push('Say aloud: ' + p.body);
      lines.push('Gerund example: ' + p.gerund);
      lines.push('ASEAN words on this page: ' + p.vocab);
      lines.push('');
    });
    lines.push('Sources: see the Sources slide in the presentation.');
    return lines.join('\n');
  }

  function xmlEsc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function scriptDocx(slug, deck) {
    var name = D.names[slug] || slug;
    var FONT = '<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>';
    function para(text, bold, size) {
      var rPr = '<w:rPr>' + FONT + (bold ? '<w:b/><w:bCs/>' : '') + (size ? '<w:sz w:val="' + size + '"/><w:szCs w:val="' + size + '"/>' : '') + '</w:rPr>';
      var run = '<w:r>' + rPr + '<w:t xml:space="preserve">' + xmlEsc(text) + '</w:t></w:r>';
      return '<w:p>' + run + '</w:p>';
    }
    function titlePara(text) { return para(text, true, 36); }
    var body = [];
    body.push(titlePara(name + ' - speaking script (easy English, about A2)'));
    body.push(para('How to use: one page = one slide. Read the part under Say aloud. The gerund sentence is bold.'));
    body.push(para('ASEAN words to use: ' + SCRIPT_VOCAB.join(', ') + '.'));
    body.push(para('Say these words carefully: ' + SCRIPT_ELISION.join(', ') + '.'));
    body.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');
    scriptPages(slug, deck).forEach(function (p, idx) {
      body.push(para('Slide ' + p.index + ': ' + p.title, true));
      body.push(para('Say aloud: ' + p.body));
      body.push(para('Gerund sentence: ' + p.gerund, true));
      body.push(para('ASEAN words: ' + p.vocab));
      if (idx < deck.slides.length - 1) body.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');
    });
    var stylesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
      '<w:docDefaults><w:rPrDefault><w:rPr>' + FONT + '<w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr></w:rPrDefault>' +
      '<w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>' +
      '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>' +
      '</w:styles>';
    var documentXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + body.join('') +
      '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>';
    var contentTypes = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
      '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>' +
      '</Types>';
    var rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
      '</Relationships>';
    var wordRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
      '</Relationships>';
    return zipStore([
      { name: '[Content_Types].xml', data: contentTypes },
      { name: '_rels/.rels', data: rels },
      { name: 'word/document.xml', data: documentXml },
      { name: 'word/styles.xml', data: stylesXml },
      { name: 'word/_rels/document.xml.rels', data: wordRels }
    ]);
  }

  var CRC_TABLE = null;
  function crc32(bytes) {
    if (!CRC_TABLE) {
      CRC_TABLE = [];
      for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC_TABLE[n] = c >>> 0; }
    }
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++) crc = CRC_TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }
  function zipStore(files) {
    var enc = new TextEncoder();
    var chunks = [], central = [], offset = 0;
    files.forEach(function (f) {
      var nameBytes = enc.encode(f.name), data = enc.encode(f.data);
      var crc = crc32(data);
      var local = new DataView(new ArrayBuffer(30));
      local.setUint32(0, 0x04034b50, true); local.setUint16(4, 20, true); local.setUint16(8, 0, true);
      local.setUint32(14, crc, true); local.setUint32(18, data.length, true); local.setUint32(22, data.length, true);
      local.setUint16(26, nameBytes.length, true); local.setUint16(28, 0, true);
      chunks.push(new Uint8Array(local.buffer), nameBytes, data);
      var cen = new DataView(new ArrayBuffer(46));
      cen.setUint32(0, 0x02014b50, true); cen.setUint16(4, 20, true); cen.setUint16(42, 20, true);
      cen.setUint32(16, crc, true); cen.setUint32(20, data.length, true); cen.setUint32(24, data.length, true);
      cen.setUint16(28, nameBytes.length, true);
      cen.setUint32(42, offset, true);
      central.push(new Uint8Array(cen.buffer), nameBytes);
      offset += 30 + nameBytes.length + data.length;
    });
    var cenSize = central.reduce(function (a, c) { return a + c.length; }, 0);
    var end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
    end.setUint32(12, cenSize, true); end.setUint16(16, offset, true);
    chunks.push.apply(chunks, central); chunks.push(new Uint8Array(end.buffer));
    return new Blob(chunks, { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }

  function downloadScript(kind) {
    var blob, fileName;
    if (kind === 'docx') { blob = scriptDocx(S.slug, S.deck); fileName = 'sea-atlas-' + S.slug + '-script.docx'; }
    else { blob = new Blob([scriptText(S.slug, S.deck)], { type: 'text/plain;charset=utf-8' }); fileName = 'sea-atlas-' + S.slug + '-script.txt'; }
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = fileName;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    SeaDeck.toast(ui('Script downloaded.'));
  }

  function resetDeck() {
    if (!window.confirm(ui('Delete all edits for this deck and restore the original slides?'))) return;
    try {
      localStorage.removeItem('sea-atlas-deck-test:v3:' + S.slug);
      localStorage.removeItem('sea-atlas-deck-test-theme:v1');
    } catch (e) {}
    SeaDeck.loadDeck(S.slug);
    SeaDeck.setSave('saved');
    SeaDeck.toast(ui('Deck reset to the atlas defaults.'));
  }

  X.init = init;
  X.printPDF = printPDF;
  X.markdown = function () { return deckMarkdown(S.slug, S.deck, S.theme); };
  X.downloadMarkdown = downloadMarkdown;
  X.scriptPages = scriptPages;
  X.scriptText = scriptText;
  X.scriptDocx = scriptDocx;
  window.SeaDeck = window.SeaDeck || {};
  window.SeaDeck.exporter = X;
})();
