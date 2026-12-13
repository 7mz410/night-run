(function () {
  'use strict';

  var KEY = 'gw.pieces';
  var W = 512, H = 256, MAX_W = 470;
  var WALL_BG = '#1c1c26';
  var LATIN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  var ARABIC = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('');
  var SYMBOLS = ['★', '✊', '♥', '☮', '⚡', '✦', '➜', '◯'];

  var $ = function (id) { return document.getElementById(id); };
  var canvas = $('wall');
  var ctx = canvas.getContext('2d');
  var input = $('text');
  var msg = $('msg');

  function seeded(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function current() {
    var style = document.querySelector('input[name="style"]:checked').value;
    return {
      text: input.value,
      style: style,
      fill: $('fill').value,
      outline: $('outline').value,
      size: Number($('size').value),
      rot: Number($('rot').value)
    };
  }

  function fontFor(style, px) {
    var family = style === 'calligraphy' ? '"PermanentMarker"' : '"ArchivoBlack", "TitanOne"';
    return px + 'px ' + family + ', "Aref Ruqaa", "Lalezar", "Geeza Pro", "Noto Naskh Arabic", "Noto Sans Arabic", Tahoma, sans-serif';
  }

  // Draws one piece centred on the context. Pure function of o: same input, same pixels.
  // opaque: fill the wall colour first (on-screen preview only; exports stay transparent).
  function draw(c, o, opaque) {
    c.save();
    if (opaque) {
      c.fillStyle = WALL_BG;
      c.fillRect(0, 0, W, H);
    }
    if (!o.text.trim()) { c.restore(); return; }

    var px = o.size;
    c.font = fontFor(o.style, px);
    var w = c.measureText(o.text).width;
    if (w > MAX_W) {
      px = Math.floor(px * MAX_W / w);
      c.font = fontFor(o.style, px);
      w = c.measureText(o.text).width;
    }

    c.translate(W / 2, H / 2);
    c.rotate(o.rot * Math.PI / 180);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    c.lineCap = 'round';

    if (o.style === 'bubble') {
      c.shadowColor = 'rgba(0,0,0,0.6)';
      c.shadowOffsetX = 6;
      c.shadowOffsetY = 6;
      c.strokeStyle = o.outline;
      c.lineWidth = Math.max(4, px * 0.16);
      c.strokeText(o.text, 0, 0);
      c.shadowColor = 'transparent';
      c.fillStyle = o.fill;
      c.fillText(o.text, 0, 0);
    } else if (o.style === 'wildstyle') {
      c.transform(1, 0, -0.25, 1, 0, 0);
      c.fillStyle = o.outline;
      for (var k = 3; k >= 1; k--) c.fillText(o.text, k * 4, k * 3);
      c.strokeStyle = o.outline;
      c.lineWidth = Math.max(2, px * 0.06);
      c.strokeText(o.text, 0, 0);
      c.fillStyle = o.fill;
      c.fillText(o.text, 0, 0);
    } else {
      // calligraphy: thin outline, fill, and drips hanging from the baseline
      c.strokeStyle = o.outline;
      c.lineWidth = 1.5;
      c.strokeText(o.text, 0, 0);
      c.fillStyle = o.fill;
      c.fillText(o.text, 0, 0);
      var rnd = seeded(o.text.length * 7919 + px);
      var drips = 3 + Math.floor(rnd() * 3);
      c.strokeStyle = o.fill;
      c.fillStyle = o.fill;
      for (var d = 0; d < drips; d++) {
        var x = (rnd() - 0.5) * w * 0.9;
        var len = px * (0.3 + rnd() * 0.5);
        var y0 = px * 0.25;
        c.lineWidth = 2 + rnd() * 2;
        c.beginPath();
        c.moveTo(x, y0);
        c.lineTo(x, y0 + len);
        c.stroke();
        c.beginPath();
        c.arc(x, y0 + len, c.lineWidth * 0.9, 0, Math.PI * 2);
        c.fill();
      }
    }
    c.restore();
  }

  function render() { draw(ctx, current(), true); }

  // PNG for storage: same drawing, no background fill, so the corners are transparent.
  function exportPng(o) {
    var c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    draw(c.getContext('2d'), o, false);
    return c.toDataURL('image/png');
  }

  // Insert text at the caret, keeping the input's maxlength.
  function insertAtCaret(ch) {
    if (input.value.length >= Number(input.maxLength)) { showMsg(t('studio.msgFull'), true); return; }
    var start = input.selectionStart == null ? input.value.length : input.selectionStart;
    var end = input.selectionEnd == null ? start : input.selectionEnd;
    input.setRangeText(ch, start, end, 'end');
    input.focus();
    render();
  }

  function buildChips(name, items, lang) {
    var box = document.querySelector('[data-insert="' + name + '"]');
    items.forEach(function (ch) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = ch;
      b.setAttribute('aria-label', t('studio.insert', { ch: ch }));
      if (lang) b.lang = lang;
      b.addEventListener('click', function () { insertAtCaret(ch); });
      box.appendChild(b);
    });
  }

  function showMsg(text, isError) {
    msg.textContent = text;
    msg.className = 'msg' + (isError ? ' error' : '');
  }

  function loadPieces() {
    try {
      var list = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }

  function storePieces(list) {
    localStorage.setItem(KEY, JSON.stringify(list));
  }

  function renderSaved() {
    var list = loadPieces();
    var ul = $('list');
    ul.textContent = '';
    $('empty').hidden = list.length > 0;
    list.forEach(function (p) {
      var li = document.createElement('li');

      var load = document.createElement('button');
      load.type = 'button';
      load.className = 'thumb';
      load.setAttribute('aria-label', t('studio.loadPiece', { text: p.text }));
      var img = document.createElement('img');
      img.src = p.png;
      img.alt = p.text;
      load.appendChild(img);
      load.addEventListener('click', function () { loadPiece(p); });

      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'del';
      del.textContent = t('studio.delete');
      del.setAttribute('aria-label', t('studio.deletePiece', { text: p.text }));
      del.addEventListener('click', function () { deletePiece(p.id); });

      li.appendChild(load);
      li.appendChild(del);
      ul.appendChild(li);
    });
  }

  function loadPiece(p) {
    input.value = p.text;
    var radio = document.querySelector('input[name="style"][value="' + p.style + '"]');
    if (radio) radio.checked = true;
    $('fill').value = p.colors.fill;
    $('outline').value = p.colors.outline;
    render();
    showMsg(t('studio.msgLoaded'), false);
    input.focus();
  }

  function deletePiece(id) {
    storePieces(loadPieces().filter(function (p) { return p.id !== id; }));
    renderSaved();
    showMsg(t('studio.msgDeleted'), false);
  }

  function storePiece(o) {
    render();
    var piece = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      text: o.text,
      style: o.style,
      colors: { fill: o.fill, outline: o.outline },
      created: new Date().toISOString(),
      png: exportPng(o)
    };
    try {
      storePieces(loadPieces().concat([piece]));
    } catch (e) {
      showMsg(t('studio.msgStorageFull'), true);
      return null;
    }
    renderSaved();
    return piece;
  }

  function savePiece() {
    var o = current();
    if (!o.text.trim()) { showMsg(t('studio.msgEmpty'), true); input.focus(); return; }
    if (storePiece(o)) showMsg(t('studio.msgSaved'), false);
  }

  // Hands the piece to the game: reuses an identical saved piece, otherwise saves one first.
  function useOnWall() {
    var o = current();
    if (!o.text.trim()) { showMsg(t('studio.msgEmpty'), true); input.focus(); return; }
    var same = loadPieces().filter(function (p) {
      return p.text === o.text && p.style === o.style &&
        p.colors && p.colors.fill === o.fill && p.colors.outline === o.outline;
    }).pop();
    var piece = same || storePiece(o);
    if (!piece) return;
    localStorage.setItem('gw.current', piece.id);
    location.href = 'index.html';
  }

  function reset() {
    input.value = '';
    document.querySelector('input[name="style"][value="bubble"]').checked = true;
    $('fill').value = '#ff4fa0';
    $('outline').value = '#111111';
    $('size').value = 100;
    $('rot').value = 0;
    $('rotOut').textContent = '0';
    render();
    showMsg('', false);
    input.focus();
  }

  function init() {
    applyI18n();
    canvas.setAttribute('aria-label', t('studio.canvasLabel'));
    buildChips('latin', LATIN);
    buildChips('arabic', ARABIC, 'ar');
    buildChips('symbols', SYMBOLS);

    input.addEventListener('input', render);
    ['fill', 'outline', 'size', 'rot'].forEach(function (id) {
      $(id).addEventListener('input', function () {
        if (id === 'rot') $('rotOut').textContent = $('rot').value;
        render();
      });
    });
    document.querySelectorAll('input[name="style"]').forEach(function (r) {
      r.addEventListener('change', render);
    });
    $('save').addEventListener('click', savePiece);
    $('useWall').addEventListener('click', useOnWall);
    $('reset').addEventListener('click', reset);

    renderSaved();
    render();

    // Redraw once the webfonts are ready so the preview and saved PNG use them.
    if (document.fonts && document.fonts.load) {
      Promise.all([
        document.fonts.load('64px "ArchivoBlack"'),
        document.fonts.load('64px "PermanentMarker"'),
        document.fonts.load('64px "Aref Ruqaa"')
      ]).then(render, render);
    }
  }

  init();
})();
