/* SEA/ATLAS Presentation Studio — edit mode: objects, toolbar, slides, undo, local save. */
(function () {
  'use strict';
  var E = {};
  var S, D, el, tr, ui;
  var clip = null;
  var dragFrom = null;
  var pointers = null;
  var pendingSnap = false;

  function init() {
    S = SeaDeck.state; D = SeaDeck.data; el = SeaDeck.el; tr = SeaDeck.tr; ui = SeaDeck.ui;

    bind('eb-undo', SeaDeck.undo);
    bind('eb-redo', SeaDeck.redo);
    bind('eb-text', addText);
    document.getElementById('eb-image').addEventListener('click', function () { fileInput().click(); });
    document.getElementById('eb-image-url').addEventListener('click', addImageUrl);
    bind('eb-shape', function () { addShape('rect'); });
    bind('eb-line', function () { addShape('line'); });
    bind('eb-front', function () { arrange(1); });
    bind('eb-back', function () { arrange(-1); });
    bind('eb-dup', duplicateObject);
    bind('eb-del', deleteObject);
    bind('eb-bold', function () { toggleStyle('weight'); });
    bind('eb-italic', function () { toggleStyle('italic'); });
    bind('eb-underline', function () { toggleStyle('underline'); });
    bind('eb-align-left', function () { setAlign('left'); });
    bind('eb-align-center', function () { setAlign('center'); });
    bind('eb-align-right', function () { setAlign('right'); });
    bind('eb-reset', function () { SeaDeck.slideManager.reset(); });
    document.getElementById('eb-add').addEventListener('click', function (e) { e.stopPropagation(); addSlideMenu(); });
    bind('eb-dupslide', function () { SeaDeck.slideManager.duplicate(); });
    bind('eb-delslide', function () { SeaDeck.slideManager.remove(); });
    bind('eb-rename', renameSlide);

    on('eb-font', 'change', function (e) { setTextProp('font', e.target.value || 'sans'); });
    on('eb-size', 'change', function (e) { setTextProp('size', clamp(parseInt(e.target.value, 10) || 16, 6, 160)); });
    on('eb-lh', 'change', function (e) { setTextProp('lh', clamp(parseFloat(e.target.value) || 1.45, 0.8, 3)); });
    on('eb-color', 'input', function (e) { setTextProp('color', e.target.value); });
    on('eb-transition', 'change', function (e) { SeaDeck.slideManager.setTransition(e.target.value); });
    on('eb-bg', 'input', function (e) { setBackground(e.target.value, false); });
    bind('eb-bg-all', function () {
      var v = document.getElementById('eb-bg').value;
      SeaDeck.snapshot();
      S.deck.slides.forEach(function (s) { s.bg = v; s.bgOpacity = slide().bgOpacity; s.bgContrast = slide().bgContrast; });
      SeaDeck.afterEdit();
    });
    bind('eb-bg-image', function () {
      var url = window.prompt(ui('Background image URL'), 'assets/countries/' + S.slug + '/hero.webp');
      if (!url) return;
      SeaDeck.snapshot();
      slide().bg = 'url("' + url + '")';
      slide().bgOpacity = 1;
      slide().bgContrast = 1;
      SeaDeck.afterEdit();
    });
    on('eb-bg-grad', 'change', function (e) {
      var p = SeaDeck.palette();
      var v = e.target.value;
      var bg = v === 'accent' ? 'linear-gradient(135deg,' + p.accent + ' 0%,' + p.paper + ' 62%,' + p.paper2 + ' 100%)'
        : v === 'paper' ? 'linear-gradient(160deg,' + p.paper + ' 0%,' + p.paper2 + ' 100%)'
          : v === 'ink' ? 'linear-gradient(160deg,' + p.ink + ' 0%,#2b2621 100%)'
            : null;
      SeaDeck.snapshot();
      slide().bg = bg;
      SeaDeck.afterEdit();
    });
    on('eb-bg-opacity', 'change', function (e) {
      SeaDeck.snapshot();
      slide().bgOpacity = Number(e.target.value) / 100;
      SeaDeck.afterEdit();
    });
    on('eb-bg-contrast', 'change', function (e) {
      SeaDeck.snapshot();
      slide().bgContrast = Number(e.target.value) / 100;
      SeaDeck.afterEdit();
    });
    on('eb-fit', 'change', function (e) { if (selectedImage()) { SeaDeck.snapshot(); selectedImage().fit = e.target.value; SeaDeck.afterEdit(); } });
    on('eb-pos', 'change', function (e) { if (selectedImage()) { SeaDeck.snapshot(); selectedImage().pos = e.target.value; SeaDeck.afterEdit(); } });
    on('eb-theme-font', 'change', function (e) {
      SeaDeck.snapshot();
      S.theme = Object.assign({ font: '', accent: '', bg: '' }, S.theme || {});
      S.theme.font = e.target.value;
      SeaDeck.afterEdit();
      SeaDeck.toast(ui('Theme font applied to this deck.'));
    });
    on('eb-accent', 'input', function (e) {
      S.theme = Object.assign({ font: '', accent: '', bg: '' }, S.theme || {});
      S.theme.accent = e.target.value;
      SeaDeck.renderFilmstrip(); SeaDeck.render(); SeaDeck.saveSoon();
    });
    bind('eb-theme-reset', function () {
      SeaDeck.snapshot();
      S.theme = null;
      SeaDeck.afterEdit();
      SeaDeck.toast(ui('Theme reset to the atlas default.'));
    });

    /* slide rename via prompt: no inline UI needed */
    bind('eb-present', SeaDeck.enterPresent);

    el.canvas.addEventListener('pointerdown', onCanvasDown);
    el.canvas.addEventListener('dblclick', onCanvasDblClick);
    el.stage.addEventListener('pointerdown', function (e) {
      if (S.mode !== 'edit') return;
      if (e.target === el.stage || e.target === el.canvas) select(null);
    });

    Array.prototype.forEach.call(document.querySelectorAll('.selector__h'), function (h) {
      h.addEventListener('pointerdown', startResize);
    });

    /* filmstrip drag and drop */
    var thumbs = el.thumbs;
    thumbs.addEventListener('dragstart', function (e) {
      var t = e.target.closest('.thumb');
      if (!t || S.mode !== 'edit') { e.preventDefault(); return; }
      dragFrom = Number(t.getAttribute('data-index'));
      e.dataTransfer.effectAllowed = 'move';
      try { e.dataTransfer.setData('text/plain', String(dragFrom)); } catch (err) {}
      t.classList.add('is-dragging');
    });
    thumbs.addEventListener('dragover', function (e) {
      if (dragFrom == null) return;
      e.preventDefault();
      Array.prototype.forEach.call(thumbs.querySelectorAll('.thumb'), function (t) { t.classList.remove('is-drop'); });
      var t = e.target.closest('.thumb');
      if (t) t.classList.add('is-drop');
    });
    thumbs.addEventListener('drop', function (e) {
      if (dragFrom == null) return;
      e.preventDefault();
      var t = e.target.closest('.thumb');
      if (t) SeaDeck.slideManager.reorder(dragFrom, Number(t.getAttribute('data-index')));
      dragFrom = null;
    });
    thumbs.addEventListener('dragend', function () {
      dragFrom = null;
      Array.prototype.forEach.call(thumbs.querySelectorAll('.thumb'), function (t) { t.classList.remove('is-drop', 'is-dragging'); });
    });

    document.getElementById('slide-title-input').addEventListener('change', function (e) {
      SeaDeck.slideManager.rename(e.target.value);
    });

    document.addEventListener('click', function (e) {
      if (!e.target.closest('#menu-add')) closeAddMenu();
    });
  }

  /* ---------- tiny dom helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function bind(id, fn) { var n = $(id); if (n) n.addEventListener('click', fn); }
  function on(id, ev, fn) { var n = $(id); if (n) n.addEventListener(ev, fn); }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  /* ---------- selection ---------- */
  function slide() { return SeaDeck.slide(); }
  function objects() { return slide().objects || []; }
  function selected() {
    if (!S.selected) return null;
    for (var i = 0; i < objects().length; i++) if (objects()[i].id === S.selected) return objects()[i];
    return null;
  }
  function selectedImage() { var o = selected(); return o && o.t === 'img' ? o : null; }

  function select(id) {
    S.selected = id;
    Array.prototype.forEach.call(el.canvas.querySelectorAll('.obj'), function (n) {
      n.classList.toggle('is-selected', n.getAttribute('data-oid') === id);
    });
    placeSelector();
    syncToolbar();
  }

  function placeSelector() {
    if (!S) return;
    var sel = document.getElementById('selector');
    if (!sel) return;
    var o = selected();
    if (!o || S.mode !== 'edit' || S.present) { sel.hidden = true; return; }
    var node = el.canvas.querySelector('[data-oid="' + cssEscape(o.id) + '"]');
    if (!node) { sel.hidden = true; return; }
    var sr = el.stage.getBoundingClientRect();
    var r = node.getBoundingClientRect();
    sel.hidden = false;
    var box = sel.querySelector('.selector__box');
    box.style.left = (r.left - sr.left) + 'px';
    box.style.top = (r.top - sr.top) + 'px';
    box.style.width = r.width + 'px';
    box.style.height = r.height + 'px';
    Array.prototype.forEach.call(sel.querySelectorAll('.selector__h'), function (h) {
      var dir = h.getAttribute('data-dir');
      h.style.left = (r.left - sr.left + (dir === 'ne' || dir === 'se' ? r.width : 0)) + 'px';
      h.style.top = (r.top - sr.top + (dir === 'sw' || dir === 'se' ? r.height : 0)) + 'px';
    });
  }

  function cssEscape(s) { return String(s).replace(/"/g, '\\"'); }

  /* ---------- toolbar sync ---------- */
  function syncToolbar() {
    if (!S) return;
    var o = selected();
    var text = o && o.t === 'text' ? o : null;
    var img = o && o.t === 'img' ? o : null;
    $('eb-font').value = text ? (text.font || 'sans') : '';
    $('eb-size').value = text ? text.size : '';
    $('eb-color').value = text && text.color && text.color.charAt(0) === '#' ? text.color : '#191714';
    $('eb-lh').value = text ? text.lh : '';
    $('eb-fit').value = img ? (img.fit || 'cover') : 'cover';
    $('eb-pos').value = img ? (img.pos || 'center') : 'center';
    $('eb-bold').setAttribute('aria-pressed', String(!!(text && text.weight >= 700)));
    $('eb-italic').setAttribute('aria-pressed', String(!!(text && text.italic)));
    $('eb-underline').setAttribute('aria-pressed', String(!!(text && text.underline)));
    ['left', 'center', 'right'].forEach(function (a) {
      $('eb-align-' + a).setAttribute('aria-pressed', String(!!(text && (text.align || 'left') === a)));
    });
    $('eb-del').disabled = !o;
    $('eb-dup').disabled = !o;
    $('eb-front').disabled = !o;
    $('eb-back').disabled = !o;
    var noSel = !o;
    ['eb-font', 'eb-size', 'eb-color', 'eb-lh', 'eb-bold', 'eb-italic', 'eb-underline', 'eb-align-left', 'eb-align-center', 'eb-align-right'].forEach(function (id) {
      $(id).disabled = false;
      $(id).style.opacity = noSel ? '.72' : '1';
    });
    document.getElementById('slide-title-input').value = slide().renamed || tr(slide().title);
    $('eb-transition').value = slide().transition || 'fade';
    var bgVal = slide().bg || '';
    $('eb-bg').value = toHex(bgVal.charAt(0) === '#' ? bgVal : SeaDeck.color('paper'));
    $('eb-bg-opacity').value = String(Math.round((slide().bgOpacity == null ? 1 : slide().bgOpacity) * 100));
    $('eb-bg-contrast').value = String(Math.round((slide().bgContrast == null ? 1 : slide().bgContrast) * 100));
    $('eb-bg-grad').value = /gradient/i.test(bgVal) ? (/ink|#2b/i.test(bgVal) ? 'ink' : /accent/i.test(bgVal) ? 'accent' : 'paper') : 'none';
    if (S.theme) {
      $('eb-theme-font').value = S.theme.font || '';
      if (S.theme.accent) $('eb-accent').value = S.theme.accent;
    }
  }

  function toHex(c) {
    if (!c) return '#f4ede2';
    if (c.charAt(0) === '#') return c.length === 4 ? '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : c;
    return '#f4ede2';
  }

  /* ---------- text editing ---------- */
  function setTextProp(prop, value) {
    var o = selected();
    SeaDeck.snapshot();
    var targets = (o && o.t === 'text') ? [o] : objects().filter(function (x) { return x.t === 'text'; });
    targets.forEach(function (t) {
      if (prop === 'size' || prop === 'lh') t[prop] = value;
      else t[prop] = value;
      if (prop === 'font' && t.edited) t.font = value;
    });
    SeaDeck.afterEdit();
    syncToolbar();
  }

  function toggleStyle(prop) {
    var o = selected();
    SeaDeck.snapshot();
    var targets = (o && o.t === 'text') ? [o] : objects().filter(function (x) { return x.t === 'text'; });
    targets.forEach(function (t) {
      if (prop === 'weight') t.weight = t.weight >= 700 ? 400 : 700;
      else t[prop] = !t[prop];
    });
    SeaDeck.afterEdit();
    syncToolbar();
  }

  function setAlign(a) {
    var o = selected();
    SeaDeck.snapshot();
    var targets = (o && o.t === 'text') ? [o] : objects().filter(function (x) { return x.t === 'text'; });
    targets.forEach(function (t) { t.align = a; });
    SeaDeck.afterEdit();
    syncToolbar();
  }

  /* ---------- objects ---------- */
  function newId() { return 'o' + Math.random().toString(36).slice(2, 9); }

  function addText() {
    SeaDeck.snapshot();
    var o = {
      id: newId(), t: 'text', x: 360, y: 280, w: 560, h: 110, text: ui('Add your text here.'),
      font: 'sans', size: 22, weight: 400, italic: false, underline: false,
      color: 'ink', align: 'left', lh: 1.45, ls: 0, caps: false, opacity: 1, edited: true
    };
    objects().push(o);
    SeaDeck.afterEdit();
    select(o.id);
    startEditing(o.id);
  }

  function addShape(kind) {
    SeaDeck.snapshot();
    var o = kind === 'line'
      ? { id: newId(), t: 'shape', x: 360, y: 360, w: 420, h: 2, fill: 'line', radius: 0, opacity: 1 }
      : { id: newId(), t: 'shape', x: 380, y: 300, w: 360, h: 200, fill: 'paper2', radius: 10, opacity: 1 };
    objects().push(o);
    SeaDeck.afterEdit();
    select(o.id);
  }

  function addImageUrl() {
    var url = window.prompt(ui('Image URL'), 'assets/countries/' + S.slug + '/hero.webp');
    if (!url) return;
    insertImage(url, '', null);
  }

  var fileEl = null;
  function fileInput() {
    if (fileEl) return fileEl;
    fileEl = document.createElement('input');
    fileEl.type = 'file';
    fileEl.accept = 'image/*';
    fileEl.style.display = 'none';
    document.body.appendChild(fileEl);
    fileEl.addEventListener('change', function () {
      var f = fileEl.files && fileEl.files[0];
      fileEl.value = '';
      if (!f) return;
      if (!/^image\//.test(f.type)) { SeaDeck.toast(ui('That file is not an image.')); return; }
      shrinkImage(f, function (data) {
        if (!data) return;
        insertImage(data, f.name.replace(/\.[a-z0-9]+$/i, ''), f.name);
      });
    });
    return fileEl;
  }

  /* Local images are re-encoded and capped so localStorage cannot fill up. */
  function shrinkImage(file, done) {
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var max = 1600;
        var scale = Math.min(1, max / Math.max(img.width, img.height));
        var c = document.createElement('canvas');
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        var out = c.toDataURL('image/jpeg', 0.84);
        if (out.length > 700 * 1024) {
          SeaDeck.toast(ui('Image is too large. Use one under 700 KB.'));
          done(null); return;
        }
        done(out);
      };
      img.onerror = function () { SeaDeck.toast(ui('That image could not be read.')); done(null); };
      img.src = reader.result;
    };
    reader.onerror = function () { done(null); };
    reader.readAsDataURL(file);
  }

  function insertImage(src, alt, name) {
    var img = selectedImage();
    SeaDeck.snapshot();
    var target = img;
    if (img) {
      img.src = src;
      img.alt = alt || img.alt;
      if (name) img.credit = name;
    } else {
      target = {
        id: newId(), t: 'img', x: 700, y: 200, w: 480, h: 320, src: src, alt: alt || '',
        fit: 'cover', radius: 6, credit: name || ''
      };
      objects().push(target);
    }
    SeaDeck.afterEdit();
    select(target.id);
  }

  function duplicateObject() {
    var o = selected();
    if (!o) return;
    SeaDeck.snapshot();
    var copy = JSON.parse(JSON.stringify(o));
    copy.id = newId();
    copy.x = clamp(copy.x + 24, 0, 1280 - copy.w);
    copy.y = clamp(copy.y + 24, 0, 720 - copy.h);
    objects().push(copy);
    SeaDeck.afterEdit();
    select(copy.id);
  }

  function deleteObject() {
    var o = selected();
    if (!o) return;
    SeaDeck.snapshot();
    var i = objects().indexOf(o);
    objects().splice(i, 1);
    S.selected = null;
    SeaDeck.afterEdit();
    select(null);
  }

  function arrange(dir) {
    var o = selected();
    if (!o) return;
    var list = objects();
    var i = list.indexOf(o);
    SeaDeck.snapshot();
    list.splice(i, 1);
    if (dir > 0) list.push(o);
    else list.unshift(o);
    SeaDeck.afterEdit();
    select(o.id);
  }

  function setBackground(value, all) {
    SeaDeck.snapshot();
    if (all) S.deck.slides.forEach(function (s) { s.bg = value; });
    else slide().bg = value;
    SeaDeck.afterEdit();
  }

  /* ---------- selection / drag / resize ---------- */
  function onCanvasDown(e) {
    if (S.mode !== 'edit') return;
    var node = e.target.closest('.obj');
    if (!node || node.isContentEditable) return;
    if (node.classList.contains('obj--link')) return;
    var id = node.getAttribute('data-oid');
    var o = objects().filter(function (x) { return x.id === id; })[0];
    if (!o) return;
    if (S.selected !== id) select(id);
    if (e.button !== 0) return;
    e.preventDefault();
    var startX = e.clientX, startY = e.clientY;
    var sx = o.x, sy = o.y;
    var moved = false;
    var s = SeaDeck.scale();
    pointers = { id: id, startX: startX, startY: startY, sx: sx, sy: sy, s: s };

    function move(ev) {
      var dx = (ev.clientX - startX) / s;
      var dy = (ev.clientY - startY) / s;
      if (!moved && Math.abs(dx) < 2 && Math.abs(dy) < 2) return;
      if (!moved) { SeaDeck.snapshot(); moved = true; }
      o.x = Math.round(clamp(sx + dx, -o.w + 40, 1280 - 40));
      o.y = Math.round(clamp(sy + dy, -o.h + 30, 720 - 30));
      var n = el.canvas.querySelector('[data-oid="' + cssEscape(o.id) + '"]');
      if (n) {
        n.style.left = o.x + 'px';
        n.style.top = o.y + 'px';
        n.style.right = 'auto';
        n.style.bottom = 'auto';
      }
      placeSelector();
    }
    function up() {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      pointers = null;
      if (moved) { SeaDeck.renderFilmstrip(); SeaDeck.saveSoon(); }
    }
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
  }

  function startResize(e) {
    e.preventDefault();
    e.stopPropagation();
    var o = selected();
    if (!o) return;
    var dir = e.currentTarget.getAttribute('data-dir');
    var startX = e.clientX, startY = e.clientY;
    var x0 = o.x, y0 = o.y, w0 = o.w, h0 = o.h;
    var s = SeaDeck.scale();
    var snapped = false;
    function move(ev) {
      var dx = (ev.clientX - startX) / s;
      var dy = (ev.clientY - startY) / s;
      if (!snapped) { SeaDeck.snapshot(); snapped = true; }
      if (dir.indexOf('e') >= 0) o.w = Math.round(clamp(w0 + dx, 40, 1280 - o.x));
      if (dir.indexOf('s') >= 0) o.h = Math.round(clamp(h0 + dy, 20, 720 - o.y));
      if (dir.indexOf('w') >= 0) {
        var nw = Math.round(clamp(w0 - dx, 40, x0 + w0));
        o.x = x0 + w0 - nw; o.w = nw;
      }
      if (dir.indexOf('n') >= 0) {
        var nh = Math.round(clamp(h0 - dy, 20, y0 + h0));
        o.y = y0 + h0 - nh; o.h = nh;
      }
      var n = el.canvas.querySelector('[data-oid="' + cssEscape(o.id) + '"]');
      if (n) {
        n.style.left = o.x + 'px'; n.style.top = o.y + 'px';
        n.style.width = o.w + 'px'; n.style.height = o.h + 'px';
      }
      placeSelector();
    }
    function up() {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      if (snapped) { SeaDeck.renderFilmstrip(); SeaDeck.saveSoon(); }
    }
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
  }

  function onCanvasDblClick(e) {
    if (S.mode !== 'edit') return;
    var node = e.target.closest('.obj');
    if (!node || !node.classList.contains('obj--text')) return;
    startEditing(node.getAttribute('data-oid'));
  }

  function startEditing(id) {
    var o = objects().filter(function (x) { return x.id === id; })[0];
    var node = el.canvas.querySelector('[data-oid="' + cssEscape(id) + '"]');
    if (!o || !node) return;
    select(id);
    node.classList.add('is-editing');
    node.contentEditable = 'true';
    node.focus();
    var range = document.createRange();
    range.selectNodeContents(node);
    var sel = window.getSelection();
    sel.removeAllRanges(); sel.addRange(range);
    var before = node.textContent;
    function done() {
      node.removeEventListener('blur', done);
      node.contentEditable = 'false';
      node.classList.remove('is-editing');
      var value = node.textContent.replace(/\u00a0/g, ' ');
      if (value !== before) {
        SeaDeck.snapshot();
        o.text = value;
        o.edited = true;
        SeaDeck.saveSoon();
        SeaDeck.render();
        SeaDeck.renderFilmstrip();
      }
    }
    node.addEventListener('blur', done);
    node.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') { ev.preventDefault(); node.blur(); }
    });
  }

  /* ---------- slides ---------- */
  function renameSlide() {
    var name = window.prompt(ui('Slide name'), slide().renamed || tr(slide().title));
    if (name == null) return;
    SeaDeck.slideManager.rename(name);
  }

  function addSlideMenu() {
    var menu = document.getElementById('menu-add');
    var pop = document.getElementById('menu-add-pop');
    if (!menu || !pop) {
      menu = document.createElement('div');
      menu.id = 'menu-add';
      menu.className = 'menu';
      var anchor = document.getElementById('eb-add').getBoundingClientRect();
      menu.style.cssText = 'position:fixed;left:' + anchor.left + 'px;top:' + (anchor.bottom + 6) + 'px;z-index:60';
      pop = document.createElement('div');
      pop.id = 'menu-add-pop';
      pop.className = 'menu__pop';
      var opts = [['title', 'Title slide'], ['section', 'Section slide'], ['text', 'Text slide'], ['image', 'Text and image'], ['blank', 'Blank slide']];
      opts.forEach(function (o) {
        var b = document.createElement('button');
        b.type = 'button';
        b.innerHTML = '<span>' + ui(o[1]) + '</span><small>' + ui('Add after the current slide') + '</small>';
        b.addEventListener('click', function () { SeaDeck.slideManager.add(o[0]); closeAddMenu(); });
        pop.appendChild(b);
      });
      pop.hidden = true;
      pop.style.left = '0';
      pop.style.right = 'auto';
      pop.style.top = '0';
      document.body.appendChild(menu);
      menu.appendChild(pop);
      menu.addEventListener('click', function (e) { e.stopPropagation(); });
    }
    var open = pop.hidden;
    pop.hidden = !open;
    if (open) {
      syncAddMenu();
      var r = document.getElementById('eb-add').getBoundingClientRect();
      menu.style.left = Math.max(8, Math.min(r.left, window.innerWidth - pop.offsetWidth - 8)) + 'px';
      menu.style.top = Math.max(8, r.top - pop.offsetHeight - 8) + 'px';
    }
  }
  function syncAddMenu() {
    var pop = document.getElementById('menu-add-pop');
    if (!pop) return;
    Array.prototype.forEach.call(pop.querySelectorAll('span:first-child'), function (n, i) {
      n.textContent = ui(['Title slide', 'Section slide', 'Text slide', 'Text and image', 'Blank slide'][i] || '');
    });
  }
  function closeAddMenu() {
    var pop = document.getElementById('menu-add-pop');
    if (pop) pop.hidden = true;
  }

  /* ---------- keyboard ---------- */
  function keydown(e) {
    if (!S) return false;
    var mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === 'c' && selected()) { clip = JSON.parse(JSON.stringify(selected())); e.preventDefault(); return true; }
    if (mod && e.key.toLowerCase() === 'v' && clip) {
      SeaDeck.snapshot();
      var copy = JSON.parse(JSON.stringify(clip));
      copy.id = newId(); copy.x += 20; copy.y += 20;
      objects().push(copy);
      SeaDeck.afterEdit();
      select(copy.id);
      e.preventDefault(); return true;
    }
    if (mod && e.key.toLowerCase() === 'd' && selected()) { duplicateObject(); e.preventDefault(); return true; }
    if ((e.key === 'Delete' || e.key === 'Backspace') && selected()) { deleteObject(); e.preventDefault(); return true; }
    if (e.key === 'Escape') { if (selected()) { select(null); e.preventDefault(); return true; } return false; }
    if (selected() && /^Arrow/.test(e.key)) {
      var o = selected();
      var step = e.shiftKey ? 10 : 1;
      if (!e.repeat) SeaDeck.snapshot();
      if (e.key === 'ArrowLeft') o.x -= step;
      if (e.key === 'ArrowRight') o.x += step;
      if (e.key === 'ArrowUp') o.y -= step;
      if (e.key === 'ArrowDown') o.y += step;
      var n = el.canvas.querySelector('[data-oid="' + cssEscape(o.id) + '"]');
      if (n) { n.style.left = o.x + 'px'; n.style.top = o.y + 'px'; }
      placeSelector();
      SeaDeck.saveSoon();
      e.preventDefault();
      return true;
    }
    return false;
  }

  /* ---------- exported ---------- */
  E.init = init;
  E.select = select;
  E.syncToolbar = syncToolbar;
  E.placeSelector = placeSelector;
  E.keydown = keydown;
  E.afterRender = function () {
    if (S && S.mode === 'edit') { placeSelector(); syncToolbar(); }
  };
  E.onMode = function () {
    if (!S) return;
    if (S.mode !== 'edit') { var sel = document.getElementById('selector'); if (sel) sel.hidden = true; }
    placeSelector();
    syncToolbar();
  };
  E.startEditing = startEditing;
  window.SeaDeck = window.SeaDeck || {};
  window.SeaDeck.editor = E;
})();
