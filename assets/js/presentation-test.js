/* SEA/ATLAS Presentation Studio — core viewer, navigation, presentation mode.
   Slide data comes from assets/data/presentation.js (generated from 1.html). */
(function () {
  'use strict';

  window.addEventListener('error', function (e) {
    document.documentElement.setAttribute('data-js-error', (e.message || 'error') + ' @' + (e.lineno || 0));
  });
  var D = window.PRESENTATION_DATA;
  if (!D) { document.body.innerHTML = '<p style="padding:2rem;font-family:sans-serif">Presentation data did not load.</p>'; return; }

  var LANGS = ['vi', 'en', 'fr', 'ru'];
  var STORE = 'sea-atlas-deck-test:v3:';
  var THEME_STORE = 'sea-atlas-deck-test-theme:v1';
  var LANG_KEY = 'sea-atlas-lang';
  var W = 1280, H = 720;

  var S = {
    slug: 'indonesia', lang: 'en', index: 0, mode: 'preview',
    deck: null, defaults: null, theme: null, selected: null,
    scale: 1, dirty: false, present: false, islandOpen: false, lastSlide: 'indonesia'
  };

  var el = {};
  var hooks = { afterRender: [], afterDeck: [] };
  var undoStack = [], redoStack = [];
  var saveTimer = null, idleTimer = null, islandTimer = null;
  var ISLAND_ZONE = 48; // px from the top edge that reveals the dynamic island
  var toastTimer = null;

  /* ---------- language ---------- */
  function tr(key) {
    if (!key) return '';
    var d = D.i18n[S.lang];
    if (d && d[key]) return d[key];
    return key;
  }
  function uiText(key) {
    var map = window.SEA_UI || {};
    var d = map[S.lang] || {};
    return d[key] || (map.en && map.en[key]) || key;
  }

  function readLang() {
    var v = 'en';
    try { v = localStorage.getItem(LANG_KEY) || 'en'; } catch (e) {}
    if (LANGS.indexOf(v) < 0) v = 'en';
    return v;
  }

  function setLang(code, opts) {
    S.lang = LANGS.indexOf(code) >= 0 ? code : 'en';
    try { localStorage.setItem(LANG_KEY, S.lang); } catch (e) {}
    document.documentElement.lang = S.lang;
    Array.prototype.forEach.call(document.querySelectorAll('.langs button'), function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === S.lang));
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-ui]'), function (n) {
      n.textContent = uiText(n.getAttribute('data-ui'));
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-ui-aria]'), function (n) {
      n.setAttribute('aria-label', uiText(n.getAttribute('data-ui-aria')));
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-ui-title]'), function (n) {
      n.setAttribute('title', uiText(n.getAttribute('data-ui-title')));
    });
    document.title = uiText('Presentation Studio') + ' \u2014 SEA/ATLAS';
    if (el.deckTitle) el.deckTitle.textContent = deckTitle();
    if (el.save) setSave(/is-saving/.test(el.save.className) ? 'saving' : /is-error/.test(el.save.className) ? 'error' : 'saved');
    renderFilmstrip(); render();
    if (S.present) renderIslandCards();
  }

  /* ---------- palette / theme ---------- */
  function pal() {
    var p = S.deck && S.deck.palette ? S.deck.palette : D.decks[S.slug].palette;
    var out = {
      paper: p.paper, paper2: p.paper2, ink: p.ink, muted: p.muted,
      line: p.line, accent: p.accent, accent2: p.accent2 || p.accent
    };
    if (S.theme) {
      if (S.theme.accent) out.accent = S.theme.accent;
      if (S.theme.bg) out.paper = S.theme.bg;
    }
    return out;
  }
  function color(name) {
    if (!name) return 'currentColor';
    if (name.charAt(0) === '#') return name;
    var p = pal();
    return p[name] || name;
  }
  function fontStack(role) {
    if (S.theme && S.theme.font && role !== 'mono') {
      if (S.theme.font === 'lexend') return 'Lexend, Archivo, "Be Vietnam Pro", system-ui, sans-serif';
      if (S.theme.font === 'lora') return 'Lora, Georgia, serif';
      if (S.theme.font === 'fraunces') return 'Fraunces, Lora, Georgia, serif';
      if (S.theme.font === 'archivo') return 'Archivo, "Be Vietnam Pro", system-ui, sans-serif';
      if (S.theme.font === 'system') return 'system-ui, -apple-system, "Segoe UI", sans-serif';
    }
    if (role === 'display') return 'Fraunces, Lora, Georgia, serif';
    if (role === 'mono') return 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';
    if (role === 'lexend') return 'Lexend, Archivo, "Be Vietnam Pro", system-ui, sans-serif';
    if (role === 'lora') return 'Lora, Georgia, serif';
    if (role === 'archivo') return 'Archivo, "Be Vietnam Pro", system-ui, sans-serif';
    if (role === 'system') return 'system-ui, -apple-system, "Segoe UI", sans-serif';
    if (role === 'fraunces') return 'Fraunces, Lora, Georgia, serif';
    return 'Archivo, "Be Vietnam Pro", "PT Sans", system-ui, sans-serif';
  }

  /* ---------- deck title ---------- */
  function deckTitle() {
    return uiText('Deck title') + ' \u00b7 ' + slideCount() + ' ' + uiText('Slides');
  }

  /* ---------- storage ---------- */
  function loadDeck(slug, opts) {
    var base = JSON.parse(JSON.stringify(D.decks[slug]));
    S.deck = base;
    S.defaults = JSON.parse(JSON.stringify(D.decks[slug]));
    S.theme = null;
    S.selected = null;
    S.index = 0;
    undoStack = []; redoStack = [];
    restoreTheme();
    try {
      var raw = localStorage.getItem(STORE + slug);
      if (raw) {
        var saved = JSON.parse(raw);
        if (saved && (saved.v === 3 || saved.v === 2) && Array.isArray(saved.slides) && saved.slides.length) {
          base.slides = saved.slides;
          base.palette = Object.assign(base.palette, saved.palette || {});
          if (saved.theme) S.theme = mergeTheme(saved.theme);
        }
      }
    } catch (e) {
      toast(uiText('Stored edits could not be read. Defaults are shown.'));
    }
    el.country.textContent = D.names[slug] || slug;
    el.deckTitle.textContent = deckTitle();
    document.body.setAttribute('data-country', slug);
    applyThemeVars();
    renderFilmstrip();
    render();
    updateRail(slug);
    if (window.SeaDeck && SeaDeck.slideManager) SeaDeck.slideManager.refresh();
  }

  function mergeTheme(t) {
    t = t || {};
    return { font: t.font || '', accent: t.accent || '', bg: t.bg || '' };
  }
  function restoreTheme() {
    try {
      var raw = localStorage.getItem(THEME_STORE);
      if (raw) {
        var t = JSON.parse(raw);
        // A theme saved for all decks applies unless the deck carries its own.
        if (t && t.v === 1 && (!t.slug || t.slug === S.slug)) S.theme = mergeTheme(t.theme);
      }
    } catch (e) {}
  }
  function applyThemeVars() {
    var p = pal();
    if (el.workspace) {
      el.workspace.style.setProperty('--deck-paper', p.paper);
    }
    if (el.present) el.present.style.setProperty('--deck-paper', p.paper);
  }

  function serialize() {
    return { v: 3, slides: S.deck.slides, palette: S.deck.palette, theme: S.theme };
  }
  function saveSoon() {
    S.dirty = true;
    setSave('saving');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 650);
  }
  function saveNow() {
    clearTimeout(saveTimer);
    try {
      localStorage.setItem(STORE + S.slug, JSON.stringify(serialize()));
      if (S.theme && (S.theme.font || S.theme.accent || S.theme.bg)) {
        localStorage.setItem(THEME_STORE, JSON.stringify({ v: 1, theme: S.theme }));
      } else {
        localStorage.removeItem(THEME_STORE);
      }
      setSave('saved');
    } catch (e) {
      setSave('error');
    }
  }
  function setSave(state) {
    if (!el.save) return;
    el.save.className = 'save-state is-' + state;
    el.save.textContent = uiText(state === 'saving' ? 'Saving' : state === 'error' ? 'Not saved' : 'Saved');
  }

  function snapshot() {
    undoStack.push(JSON.stringify(S.deck.slides));
    if (undoStack.length > 80) undoStack.shift();
    redoStack.length = 0;
    updateUndoButtons();
  }
  function undo() {
    if (!undoStack.length) return;
    redoStack.push(JSON.stringify(S.deck.slides));
    S.deck.slides = JSON.parse(undoStack.pop());
    S.index = Math.min(S.index, S.deck.slides.length - 1);
    afterEdit();
    updateUndoButtons();
  }
  function redo() {
    if (!redoStack.length) return;
    undoStack.push(JSON.stringify(S.deck.slides));
    S.deck.slides = JSON.parse(redoStack.pop());
    S.index = Math.min(S.index, S.deck.slides.length - 1);
    afterEdit();
    updateUndoButtons();
  }
  function updateUndoButtons() {
    if (el.undo) el.undo.disabled = !undoStack.length;
    if (el.redo) el.redo.disabled = !redoStack.length;
  }
  function afterEdit() {
    renderFilmstrip();
    render();
    saveSoon();
    if (window.SeaDeck && SeaDeck.slideManager) SeaDeck.slideManager.refresh();
    if (window.SeaDeck && SeaDeck.editor) SeaDeck.editor.syncToolbar();
  }

  /* ---------- slide helpers ---------- */
  function slide() { return S.deck.slides[S.index]; }
  function slideCount() { return S.deck.slides.length; }

  function objectEl(o, slideIdx) {
    var node;
    if (o.t === 'img') {
      node = document.createElement('div');
      node.className = 'obj obj--img';
      var img = document.createElement('img');
      img.src = o.src; img.alt = o.alt || '';
      img.loading = (S.index < 2) ? 'eager' : 'lazy';
      img.decoding = 'async';
      if (o.fit) img.style.objectFit = o.fit;
      if (o.pos) img.style.objectPosition = o.pos;
      img.addEventListener('error', function () {
        img.style.display = 'none';
        var fb = document.createElement('div');
        fb.className = 'obj--fallback';
        fb.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:10px;font:10px var(--mono);text-transform:uppercase;letter-spacing:.1em;color:' + color('muted') + ';background:' + color('paper2');
        fb.textContent = o.alt || uiText('Image unavailable');
        node.appendChild(fb);
      });
      node.appendChild(img);
    } else if (o.t === 'shape') {
      node = document.createElement('div');
      node.className = 'obj obj--shape';
      var fill = o.fill;
      if (fill === 'line') node.style.background = pal().line;
      else if (fill === 'scrim') node.style.background = 'linear-gradient(180deg,rgba(0,0,0,0) 0%,rgba(0,0,0,.62) 100%)';
      else node.style.background = color(fill);
      node.style.borderRadius = (o.radius || 0) + 'px';
      node.style.opacity = o.opacity == null ? 1 : o.opacity;
    } else if (o.t === 'link') {
      node = document.createElement('a');
      node.className = 'obj obj--link';
      node.href = o.url; node.target = '_blank'; node.rel = 'noopener noreferrer';
      node.setAttribute('aria-label', o.label || o.url);
      node.textContent = o.label || o.url;
      if (S.mode === 'edit') node.style.pointerEvents = 'none';
    } else {
      node = document.createElement('div');
      node.className = 'obj obj--text';
      var t = o.text == null ? '' : String(o.text);
      if (!o.edited) t = tr(t);
      node.textContent = t;
      node.style.fontFamily = fontStack(o.font);
      node.style.fontSize = (o.size || 16) + 'px';
      node.style.fontWeight = o.weight || 400;
      node.style.fontStyle = o.italic ? 'italic' : 'normal';
      node.style.textDecoration = o.underline ? 'underline' : 'none';
      node.style.color = color(o.color);
      node.style.textAlign = o.align || 'left';
      node.style.lineHeight = o.lh || 1.45;
      node.style.letterSpacing = (o.ls || 0) + 'px';
      node.style.textTransform = o.caps ? 'uppercase' : 'none';
      node.style.opacity = o.opacity == null ? 1 : o.opacity;
    }
    node.style.left = o.x + 'px';
    node.style.top = o.y + 'px';
    node.style.width = o.w + 'px';
    node.style.height = o.h + 'px';
    node.setAttribute('data-oid', o.id);
    return node;
  }

  function renderCanvas(target, sl, opts) {
    opts = opts || {};
    target.innerHTML = '';
    target.style.background = pal().paper;
    if (sl.bg) {
      var bg = document.createElement('div');
      bg.className = 'slide-bg';
      bg.style.background = color(sl.bg);
      if (/^url\(/i.test(sl.bg)) bg.style.backgroundImage = sl.bg;
      if (sl.bgOpacity != null) bg.style.opacity = sl.bgOpacity;
      if (sl.bgContrast != null) bg.style.filter = 'contrast(' + sl.bgContrast + ')';
      target.appendChild(bg);
    }
    target.style.color = pal().ink;
    target.style.setProperty('--deck-paper2', pal().paper2);
    target.style.setProperty('--deck-muted', pal().muted);
    target.style.setProperty('--deck-accent', pal().accent);
    target.style.setProperty('--deck-ink', pal().ink);
    var frag = document.createDocumentFragment();
    (sl.objects || []).forEach(function (o) {
      var n = objectEl(o, opts.index);
      if (!opts.interactive) n.classList.add('is-static');
      frag.appendChild(n);
    });
    target.appendChild(frag);
    if (opts.fit !== false) fitTexts(target);
  }

  /* Long translated lines must not be clipped: step the size down until the
     text fits its box. The stored size stays unchanged so editing is exact. */
  function fitTexts(root) {
    var nodes = root.querySelectorAll('.obj--text');
    Array.prototype.forEach.call(nodes, function (n) {
      var size = parseFloat(n.style.fontSize) || 16;
      var min = Math.max(9, size * 0.62);
      var guard = 0;
      while (n.scrollHeight > n.clientHeight + 1 && size > min && guard < 40) {
        size -= 1;
        n.style.fontSize = size + 'px';
        guard++;
      }
    });
  }

  /* ---------- stage sizing ---------- */
  function fitStage() {
    if (!el.stage || !el.canvas) return;
    var pad = 24;
    var w = el.stage.clientWidth - pad * 2;
    var h = el.stage.clientHeight - pad * 2;
    var s = Math.max(0.15, Math.min(w / W, h / H));
    S.scale = s;
    el.canvas.style.transform = 'translate(-50%,-50%) scale(' + s + ')';
    if (window.SeaDeck && SeaDeck.editor) SeaDeck.editor.placeSelector();
  }

  function fitPresent() {
    if (!el.presentCanvas) return;
    var s = Math.min(window.innerWidth / W, (window.innerHeight - 24) / H);
    el.presentScale = s;
    el.presentCanvas.style.transform = 'translate(-50%,-50%) scale(' + s + ')';
  }

  /* ---------- render ---------- */
  function render(animate) {
    if (!S.deck) return;
    if (S.index >= slideCount()) S.index = slideCount() - 1;
    if (S.index < 0) S.index = 0;
    var sl = slide();
    renderCanvas(el.canvas, sl);
    el.counter.textContent = (S.index + 1) + ' / ' + slideCount();
    if (el.deckTitle) el.deckTitle.textContent = deckTitle();
    el.slideName.textContent = sl.renamed ? sl.renamed : tr(sl.title);
    if (S.present) {
      renderCanvas(el.presentCanvas, sl);
      renderIsland();
    }
    fitStage();
    if (window.SeaDeck && SeaDeck.editor) SeaDeck.editor.afterRender();
    updateThumbActive();
    if (animate) animateSlide(sl);
  }

  function animateSlide(sl) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var target = S.present ? el.presentCanvas : el.canvas;
    if (!target) return;
    var s = S.present ? (el.presentScale || S.scale) : S.scale;
    var base = 'translate(-50%,-50%) scale(' + s + ')';
    var from = sl.transition === 'slide'
      ? 'translate(calc(-50% + 46px),-50%) scale(' + s + ')'
      : 'translate(-50%,-50%) scale(' + (s * 0.985) + ')';
    try {
      target.animate(
        [{ opacity: 0, transform: from }, { opacity: 1, transform: base }],
        { duration: sl.transition === 'slide' ? 300 : 220, easing: 'cubic-bezier(.23,1,.32,1)' }
      );
    } catch (e) {}
  }

  function scrollThumb() {
    var active = el.thumbs.querySelector('.thumb.is-active');
    if (active) active.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    var card = document.querySelector('.island-card.is-active');
    if (S.islandOpen && card) card.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }

  function go(index, opts) {
    if (!S.deck) return;
    var i = Math.max(0, Math.min(slideCount() - 1, index));
    if (i === S.index && !(opts && opts.force)) { scrollThumb(); return; }
    S.index = i;
    S.selected = null;
    render(true);
    scrollThumb();
    if (!(opts && opts.silent)) {
      try {
        var u = new URL(location.href);
        u.searchParams.set('country', S.slug);
        u.searchParams.set('slide', String(i + 1));
        history.replaceState(null, '', u.pathname + (u.searchParams.toString() ? '?' + u.searchParams.toString() : ''));
      } catch (e) {}
    }
  }
  function next() { if (S.index < slideCount() - 1) go(S.index + 1); }
  function prev() { if (S.index > 0) go(S.index - 1); }

  /* ---------- filmstrip ---------- */
  function renderFilmstrip() {
    if (!el.thumbs) return;
    el.thumbs.innerHTML = '';
    var frag = document.createDocumentFragment();
    S.deck.slides.forEach(function (sl, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'thumb' + (i === S.index ? ' is-active' : '');
      b.setAttribute('data-index', String(i));
      b.setAttribute('aria-label', (i + 1) + ' ' + (sl.renamed || tr(sl.title)));
      b.draggable = S.mode === 'edit';
      var box = document.createElement('div');
      box.className = 'thumb__box';
      var mini = document.createElement('div');
      mini.className = 'thumb__canvas canvas';
      mini.style.transform = 'scale(' + (188 / W) + ')';
      renderCanvas(mini, sl, { interactive: false, fit: false });
      box.appendChild(mini);
      var meta = document.createElement('div');
      meta.className = 'thumb__meta';
      var num = document.createElement('span');
      num.className = 'thumb__num';
      num.textContent = String(i + 1).padStart(2, '0');
      var title = document.createElement('span');
      title.className = 'thumb__title';
      title.textContent = sl.renamed || tr(sl.title);
      meta.appendChild(num); meta.appendChild(title);
      b.appendChild(box); b.appendChild(meta);
      b.addEventListener('click', function () { go(i); });
      frag.appendChild(b);
    });
    el.thumbs.appendChild(frag);
    el.slideTotal.textContent = String(slideCount());
    sizeThumbs();
  }

  function sizeThumbs() {
    var boxes = el.thumbs.querySelectorAll('.thumb__box');
    Array.prototype.forEach.call(boxes, function (box) {
      var mini = box.querySelector('.thumb__canvas');
      if (mini) mini.style.transform = 'scale(' + (box.clientWidth / W) + ')';
    });
  }

  function updateThumbActive() {
    Array.prototype.forEach.call(el.thumbs.querySelectorAll('.thumb'), function (b) {
      b.classList.toggle('is-active', Number(b.getAttribute('data-index')) === S.index);
    });
    Array.prototype.forEach.call(document.querySelectorAll('.island-card'), function (b) {
      b.classList.toggle('is-active', Number(b.getAttribute('data-index')) === S.index);
    });
  }

  /* ---------- rail ---------- */
  function buildRail() {
    el.railList.innerHTML = '';
    D.order.forEach(function (slug, i) {
      var a = document.createElement('a');
      a.className = 'rail__item' + (slug === S.slug ? ' is-active' : '');
      a.href = '5.html?country=' + slug;
      a.setAttribute('data-slug', slug);
      a.innerHTML = '<span class="rail__idx">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<span class="rail__flag" aria-hidden="true"><svg viewBox="0 0 30 20" focusable="false"><use href="#flag-' + ({'indonesia':'id','singapore':'sg','malaysia':'my','brunei':'bn','cambodia':'kh','laos':'la','myanmar':'mm','philippines':'ph','timor-leste':'tl','vietnam':'vn','thailand':'th','england':'eng','france':'fr','russia':'ru'}[slug] || slug) + '"/></svg></span>' +
        '<span class="rail__name">' + D.names[slug] + '</span>' +
        '<span class="rail__code">' + (D.decks[slug] ? D.decks[slug].slides.length : '') + '</span>';
      el.railList.appendChild(a);
    });
  }
  function updateRail(slug) {
    Array.prototype.forEach.call(document.querySelectorAll('.rail__item[data-slug]'), function (a) {
      a.classList.toggle('is-active', a.getAttribute('data-slug') === slug);
    });
  }
  function setRail(open) {
    el.rail.classList.toggle('is-open', open);
    el.scrim.classList.toggle('is-open', open);
    el.burger.setAttribute('aria-expanded', String(open));
    if (open) {
      var active = el.rail.querySelector('.rail__item.is-active');
      if (active) active.scrollIntoView({ block: 'nearest' });
    }
  }

  function presentHint() {
    return window.innerHeight > window.innerWidth
      ? uiText('Rotate the device for a larger slide') + ' · Esc'
      : uiText('Arrow keys change slide · Esc exits');
  }

  /* ---------- present ---------- */
  function enterPresent() {
    if (S.mode === 'edit') setMode('preview');
    S.present = true;
    el.present.hidden = false;
    document.body.classList.add('is-presenting');
    renderCanvas(el.presentCanvas, slide());
    fitPresent();
    hideIsland(true);
    // Real fullscreen when the browser allows it (called from click/keydown).
    try {
      var root = document.documentElement;
      if (!document.fullscreenElement && root.requestFullscreen) {
        var req = root.requestFullscreen({ navigationUI: 'hide' });
        if (req && req.catch) req.catch(function () {
          return root.requestFullscreen().catch(function () {});
        });
      }
    } catch (e) {}
    if (el.hint) {
      el.hint.textContent = presentHint();
      el.hint.style.opacity = '1';
      setTimeout(function () { el.hint.style.opacity = '0'; }, 2600);
    }
    render();
  }
  function exitPresent() {
    S.present = false;
    el.present.hidden = true;
    document.body.classList.remove('is-presenting');
    closeIslandPanel();
    try { if (document.fullscreenElement) document.exitFullscreen().catch(function () {}); } catch (e) {}
    render();
  }
  // If the user leaves fullscreen with Esc/F11, sync the present state.
  document.addEventListener('fullscreenchange', function () {
    if (S.present && !document.fullscreenElement) {
      S.present = false;
      el.present.hidden = true;
      document.body.classList.remove('is-presenting');
      closeIslandPanel();
      render();
    }
  });
  function showIsland() {
    if (!S.present) return;
    el.island.classList.add('is-in');
    clearTimeout(islandTimer);
    islandTimer = setTimeout(function () {
      if (!S.islandOpen) hideIsland();
    }, 3200);
  }
  function hideIsland(force) {
    if (S.islandOpen && !force) return;
    el.island.classList.remove('is-in');
  }
  function renderIsland() {
    var sl = slide();
    el.islandNum.textContent = (S.index + 1) + ' / ' + slideCount();
    el.islandTitle.textContent = sl.renamed || tr(sl.title);
    el.islandBar.style.width = ((S.index + 1) / slideCount() * 100) + '%';
    if (S.islandOpen) renderIslandCards();
  }
  function renderIslandCards() {
    if (!el.islandStrip) return;
    el.islandStrip.innerHTML = '';
    var frag = document.createDocumentFragment();
    S.deck.slides.forEach(function (sl, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'island-card' + (i === S.index ? ' is-active' : '');
      b.setAttribute('data-index', String(i));
      var box = document.createElement('div');
      box.className = 'island-card__box';
      var mini = document.createElement('div');
      mini.className = 'thumb__canvas canvas';
      renderCanvas(mini, sl);
      box.appendChild(mini);
      var meta = document.createElement('div');
      meta.className = 'island-card__meta';
      meta.innerHTML = '<b>' + String(i + 1).padStart(2, '0') + '</b><span>' + escapeHtml(sl.renamed || tr(sl.title)) + '</span>';
      b.appendChild(box); b.appendChild(meta);
      b.addEventListener('click', function () { go(i, { silent: true }); closeIslandPanel(); });
      frag.appendChild(b);
    });
    el.islandStrip.appendChild(frag);
    var active = el.islandStrip.querySelector('.island-card.is-active');
    if (active) setTimeout(function () { active.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }, 20);
  }
  function openIslandPanel() {
    S.islandOpen = true;
    el.islandPanel.hidden = false;
    renderIslandCards();
    requestAnimationFrame(function () { el.islandPanel.classList.add('is-in'); });
    showIsland();
  }
  function closeIslandPanel() {
    S.islandOpen = false;
    el.islandPanel.classList.remove('is-in');
    setTimeout(function () { if (!S.islandOpen) el.islandPanel.hidden = true; }, 220);
  }
  function toggleIslandPanel() { S.islandOpen ? closeIslandPanel() : openIslandPanel(); }

  /* ---------- mode ---------- */
  function setMode(m) {
    if (m === 'present') { enterPresent(); return; }
    S.mode = m === 'edit' ? 'edit' : 'preview';
    document.body.classList.toggle('mode-edit', S.mode === 'edit');
    if (el.editbar) el.editbar.hidden = S.mode !== 'edit';
    if (el.btnEdit) el.btnEdit.setAttribute('aria-pressed', String(S.mode === 'edit'));
    if (el.btnEdit) el.btnEdit.querySelector('[data-ui]').textContent = S.mode === 'edit' ? uiText('Preview') : uiText('Edit');
    S.selected = null;
    renderFilmstrip();
    render();
    if (window.SeaDeck && SeaDeck.editor) SeaDeck.editor.onMode();
    fitStage();
  }

  /* ---------- slide manager (shared with editor) ---------- */
  var slideManager = {
    add: function (layout) {
      snapshot();
      var sl = blankSlide(layout || 'title');
      S.deck.slides.splice(S.index + 1, 0, sl);
      S.index = S.index + 1;
      afterEdit();
      if (window.SeaDeck && SeaDeck.editor) SeaDeck.editor.select(null);
    },
    duplicate: function () {
      snapshot();
      var copy = JSON.parse(JSON.stringify(slide()));
      copy.nid = copy.nid + '-copy-' + Date.now();
      copy.objects.forEach(function (o) { o.id = 'o' + Math.random().toString(36).slice(2, 9); });
      copy.renamed = (copy.renamed || tr(copy.title)) + ' *';
      S.deck.slides.splice(S.index + 1, 0, copy);
      S.index++;
      afterEdit();
    },
    remove: function (index) {
      index = index == null ? S.index : index;
      if (slideCount() <= 1) { toast(uiText('A deck needs at least one slide.')); return; }
      var sl = S.deck.slides[index];
      if (sl.layout === 'sources' && !window.confirm(uiText('This is the sources slide. Delete it anyway?'))) return;
      if (!window.confirm(uiText('Delete this slide?'))) return;
      snapshot();
      S.deck.slides.splice(index, 1);
      S.index = Math.min(index, slideCount() - 1);
      S.selected = null;
      afterEdit();
    },
    reorder: function (from, to) {
      if (from === to || from < 0 || to < 0 || from >= slideCount() || to >= slideCount()) return;
      snapshot();
      var moved = S.deck.slides.splice(from, 1)[0];
      S.deck.slides.splice(to, 0, moved);
      S.index = to;
      afterEdit();
    },
    rename: function (name) {
      if (name == null) return;
      snapshot();
      var sl = slide();
      if (!name.trim()) delete sl.renamed; else sl.renamed = name.trim();
      afterEdit();
    },
    setTransition: function (value) {
      snapshot();
      slide().transition = value;
      afterEdit();
    },
    reset: function () {
      if (!window.confirm(uiText('Restore this slide to its default layout?'))) return;
      var def = S.defaults.slides[S.index];
      if (!def) { toast(uiText('No default layout for this slide.')); return; }
      snapshot();
      S.deck.slides[S.index] = JSON.parse(JSON.stringify(def));
      S.selected = null;
      afterEdit();
    },
    move: function (dir) {
      var to = S.index + dir;
      if (to < 0 || to >= slideCount()) return;
      slideManager.reorder(S.index, to);
    },
    refresh: function () {
      if (el.slideName) el.slideName.textContent = slide() ? (slide().renamed || tr(slide().title)) : '';
    },
    blank: blankSlide
  };

  function blankSlide(kind) {
    var name = D.names[S.slug];
    var base = { nid: 'custom-' + Date.now(), title: 'New slide', layout: 'custom', transition: 'fade', bg: null, objects: [] };
    var a = pal();
    function t(text, x, y, w, h, size, role, colorName) {
      return {
        id: 'o' + Math.random().toString(36).slice(2, 9), t: 'text', x: x, y: y, w: w, h: h, text: text,
        font: role || 'sans', size: size || 16, weight: role === 'display' ? 600 : 400, italic: false, underline: false,
        color: colorName || 'ink', align: 'left', lh: 1.45, ls: 0, caps: false, opacity: 1
      };
    }
    base.objects.push(t(uiText('Add a title'), 64, 64, 900, 64, 40, 'display'));
    base.objects.push({
      id: 'o' + Math.random().toString(36).slice(2, 9), t: 'shape', x: 64, y: 140, w: 56, h: 3, fill: 'accent', radius: 0, opacity: 1
    });
    if (kind === 'section') {
      base.title = 'Section';
      base.objects.push(t(uiText('Section subtitle'), 64, 170, 700, 30, 16, 'mono', 'accent'));
    } else if (kind === 'image') {
      base.title = 'Image';
      base.objects.push(t(uiText('Add your text here.'), 64, 180, 560, 300, 16));
      base.objects.push({
        id: 'o' + Math.random().toString(36).slice(2, 9), t: 'img', x: 680, y: 170, w: 536, h: 380,
        src: 'assets/countries/' + S.slug + '/hero.webp', alt: name, fit: 'cover', radius: 6, credit: ''
      });
    } else if (kind === 'text') {
      base.objects.push(t(uiText('Write your slide text here.'), 64, 190, 1080, 380, 18));
    } else {
      base.title = 'Title';
      base.objects.push(t(uiText('Add a subtitle or a line of context.'), 64, 170, 700, 30, 18, 'sans', 'muted'));
    }
    return base;
  }

  /* ---------- utils ---------- */
  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; });
  }
  function toast(msg) {
    if (!el.toast) return;
    el.toast.textContent = msg;
    el.toast.classList.add('is-in');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.toast.classList.remove('is-in'); }, 2600);
  }

  /* ---------- keyboard ---------- */
  function isTyping(e) {
    var n = e.target;
    return n && (n.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(n.nodeName));
  }
  document.addEventListener('keydown', function (e) {
    if (isTyping(e)) {
      if (e.key === 'Escape' && e.target.isContentEditable) e.target.blur();
      return;
    }
    var mod = e.ctrlKey || e.metaKey;
    if (S.present) {
      if (e.key === 'Escape') {
        if (S.islandOpen) { closeIslandPanel(); }
        else { exitPresent(); }
        e.preventDefault();
      } else if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { next(); e.preventDefault(); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { prev(); e.preventDefault(); }
      else if (e.key === 'Home') { go(0); e.preventDefault(); }
      else if (e.key === 'End') { go(slideCount() - 1); e.preventDefault(); }
      else if (e.key === 'i' || e.key === 'I') { toggleIslandPanel(); e.preventDefault(); }
      return;
    }
    if (S.mode === 'edit' && window.SeaDeck && SeaDeck.editor) {
      if (SeaDeck.editor.keydown(e)) return;
    }
    if (mod && (e.key === 'z' || e.key === 'Z')) { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
    if (mod && (e.key === 'y' || e.key === 'Y')) { e.preventDefault(); redo(); return; }
    if (mod && (e.key === 's' || e.key === 'S')) { e.preventDefault(); saveNow(); toast(uiText('Saved')); return; }
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { next(); e.preventDefault(); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { prev(); e.preventDefault(); }
    else if (e.key === 'Home') { go(0); e.preventDefault(); }
    else if (e.key === 'End') { go(slideCount() - 1); e.preventDefault(); }
    else if ((e.key === 'p' || e.key === 'P') && !mod) { enterPresent(); }
    else if ((e.key === 'e' || e.key === 'E') && !mod) { setMode(S.mode === 'edit' ? 'preview' : 'edit'); }
    else if (e.key === 'Escape') {
      if (el.rail.classList.contains('is-open')) setRail(false);
      else if (document.body.classList.contains('menu-open')) closeMenus();
    }
  });

  /* ---------- menus ---------- */
  function closeMenus() {
    Array.prototype.forEach.call(document.querySelectorAll('.menu__pop'), function (p) { p.hidden = true; });
    document.body.classList.remove('menu-open');
  }
  function wireMenu(btn, pop) {
    if (!btn || !pop) return;
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var willOpen = pop.hidden;
      closeMenus();
      pop.hidden = !willOpen;
      document.body.classList.toggle('menu-open', willOpen);
    });
    pop.addEventListener('click', function (e) { e.stopPropagation(); });
  }

  /* ---------- init ---------- */
  function cacheEls() {
    el.rail = document.getElementById('rail');
    el.railList = document.getElementById('rail-list');
    el.scrim = document.getElementById('rail-scrim');
    el.burger = document.getElementById('menu-toggle');
    el.thumbs = document.getElementById('thumbs');
    el.slideTotal = document.getElementById('slide-total');
    el.slideName = document.getElementById('slide-name');
    el.counter = document.getElementById('counter');
    el.stage = document.getElementById('stage');
    el.canvas = document.getElementById('canvas');
    el.workspace = document.querySelector('.workspace');
    el.present = document.getElementById('present');
    el.presentCanvas = document.getElementById('present-canvas');
    el.island = document.getElementById('island');
    el.islandNum = document.getElementById('island-num');
    el.islandTitle = document.getElementById('island-title');
    el.islandBar = document.getElementById('island-bar');
    el.islandPanel = document.getElementById('island-panel');
    el.islandStrip = document.getElementById('island-strip');
    el.hint = document.getElementById('present-hint');
    window.addEventListener('resize', function () {
      if (S.present && el.hint) el.hint.textContent = presentHint();
    });
    el.toast = document.getElementById('toast');
    el.editbar = document.getElementById('editbar');
    el.btnEdit = document.getElementById('btn-edit');
    el.btnPresent = document.getElementById('btn-present');
    el.save = document.getElementById('save-state');
    el.country = document.getElementById('deck-country');
    el.deckTitle = document.getElementById('deck-title');
    el.undo = document.getElementById('eb-undo');
    el.redo = document.getElementById('eb-redo');
  }

  function init() {
    cacheEls();
    S.lang = readLang();
    var params = new URLSearchParams(location.search);
    var slug = params.get('country') || (location.hash ? location.hash.slice(1) : '');
    if (!D.decks[slug]) slug = 'indonesia';
    S.slug = slug;
    buildRail();
    loadDeck(slug);
    setLang(S.lang);
    var slideParam = parseInt(params.get('slide'), 10);
    if (slideParam > 1) S.index = Math.min(slideParam - 1, slideCount() - 1);
    render();

    el.burger.addEventListener('click', function () { setRail(!el.rail.classList.contains('is-open')); });
    el.scrim.addEventListener('click', function () { setRail(false); });
    document.getElementById('rail-close').addEventListener('click', function () { setRail(false); });
    Array.prototype.forEach.call(document.querySelectorAll('.langs button'), function (b) {
      b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); });
    });
    el.btnEdit.addEventListener('click', function () { setMode(S.mode === 'edit' ? 'preview' : 'edit'); });
    el.btnPresent.addEventListener('click', function () { enterPresent(); });
    document.getElementById('prev').addEventListener('click', prev);
    document.getElementById('next').addEventListener('click', next);
    document.getElementById('present-prev').addEventListener('click', prev);
    document.getElementById('present-next').addEventListener('click', next);
    document.getElementById('present-exit').addEventListener('click', exitPresent);

    el.island.addEventListener('click', function (e) { e.stopPropagation(); toggleIslandPanel(); });
    document.addEventListener('mousemove', function (e) {
      if (!S.present) return;
      if (e.clientY <= ISLAND_ZONE) showIsland();
      else if (!S.islandOpen && !el.island.matches(':hover')) hideIsland(true);
    });
    document.addEventListener('click', function () {
      if (S.present && !S.islandOpen) hideIsland();
      closeMenus();
    });
    el.present.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) return;
      el.touchX = e.touches[0].clientX; el.touchY = e.touches[0].clientY;
      if (e.touches[0].clientY < 70) showIsland();
    }, { passive: true });
    el.present.addEventListener('touchend', function (e) {
      if (el.touchX == null) return;
      var dx = e.changedTouches[0].clientX - el.touchX;
      var dy = e.changedTouches[0].clientY - el.touchY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) { dx < 0 ? next() : prev(); }
      el.touchX = null;
    }, { passive: true });

    window.addEventListener('resize', function () {
      fitStage(); fitPresent(); sizeThumbs();
      if (window.SeaDeck && SeaDeck.editor) SeaDeck.editor.placeSelector();
    });
    window.addEventListener('beforeunload', function () {
      if (S.dirty) saveNow();
    });
    document.getElementById('filmstrip').addEventListener('click', function (e) {
      if (window.innerWidth > 760) return;
      if (e.target.closest('.filmstrip__head')) this.classList.toggle('is-open');
    });

    var menuBtn = document.getElementById('menu-export');
    var menuPop = document.getElementById('menu-export-pop');
    wireMenu(menuBtn, menuPop);

    if (window.SeaDeck) {
      SeaDeck.state = S;
      SeaDeck.data = D;
      SeaDeck.el = el;
      SeaDeck.tr = tr;
      SeaDeck.ui = uiText;
      SeaDeck.go = go;
      SeaDeck.next = next;
      SeaDeck.prev = prev;
      SeaDeck.render = render;
      SeaDeck.renderCanvas = renderCanvas;
      SeaDeck.renderFilmstrip = renderFilmstrip;
      SeaDeck.setMode = setMode;
      SeaDeck.setLang = setLang;
      SeaDeck.enterPresent = enterPresent;
      SeaDeck.exitPresent = exitPresent;
      SeaDeck.loadDeck = loadDeck;
      SeaDeck.palette = pal;
      SeaDeck.color = color;
      SeaDeck.fontStack = fontStack;
      SeaDeck.slide = slide;
      SeaDeck.slideCount = slideCount;
      SeaDeck.snapshot = snapshot;
      SeaDeck.undo = undo;
      SeaDeck.redo = redo;
      SeaDeck.afterEdit = afterEdit;
      SeaDeck.saveNow = saveNow;
      SeaDeck.saveSoon = saveSoon;
      SeaDeck.setSave = setSave;
      SeaDeck.toast = toast;
      SeaDeck.slideManager = slideManager;
      SeaDeck.blankSlide = blankSlide;
      SeaDeck.hooks = hooks;
      SeaDeck.fitStage = fitStage;
      SeaDeck.fitPresent = fitPresent;
      SeaDeck.scale = function () { return S.scale; };
      SeaDeck.escapeHtml = escapeHtml;
      SeaDeck.storageKey = function () { return STORE + S.slug; };
      SeaDeck.defaultSlide = function (i) { return S.defaults.slides[i]; };
      SeaDeck.refreshThumb = function () { renderFilmstrip(); };
    }

    if (window.SeaDeck && SeaDeck.editor) SeaDeck.editor.init();
    if (window.SeaDeck && SeaDeck.exporter) SeaDeck.exporter.init();
    updateUndoButtons();
    fitStage();
    setTimeout(function () { fitStage(); sizeThumbs(); }, 60);
  }

  window.SeaDeck = window.SeaDeck || {};
  document.addEventListener('DOMContentLoaded', init);
})();
