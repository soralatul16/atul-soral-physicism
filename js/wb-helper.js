/* ==========================================================================
   wb-helper.js · added to whiteboard.html (load after the main script)
   1. Sharp on Retina screens: the board draws at the screen's full resolution,
      so ink, text and images stay crisp when you zoom.
   2. Images and PDFs:
        • paste (Cmd+V) screenshots, images copied from Google Images or from
          any web page / file
        • drag in, or press 🖼️ to upload, images or PDFs (each PDF page
          becomes a sharp image you can write on)
        • images sit UNDER your ink, so the eraser removes ink, not the picture
        • select tool: drag an image to move it, drag the corner handle to
          resize it (keeps its shape)
   3. YouTube:
        • paste a link with a start time (…?t=95 or &t=1m35s) and the video
          starts there
        • Save PDF: every video becomes a card with a clickable link to the
          video (at the same place on the page) plus the printed address
        • Save PDF now includes every page of the board, not only the current one
   ========================================================================== */
(function () {
  'use strict';
  if (window.__wbHelper) return; window.__wbHelper = true;
  var DPR = Math.max(1, Math.min(window.devicePixelRatio || 1, 3));
  function toast(m, ms) { try { showToast(m, ms || 2600); } catch (e) { console.log(m); } }

  /* ───────── 1. sharp drawing ───────── */
  function wrapCtx(ctx) {
    if (ctx.__wb) return; ctx.__wb = true;
    var st = ctx.setTransform.bind(ctx), gi = ctx.getImageData.bind(ctx), di = ctx.drawImage.bind(ctx);
    ctx.setTransform = function (a, b, c, d, e, f) {
      if (typeof a === 'object') return st(a);
      return st(a * DPR, b * DPR, c * DPR, d * DPR, e * DPR, f * DPR);
    };
    ctx.getImageData = function (x, y, w, h) { return gi(x * DPR, y * DPR, w * DPR, h * DPR); };
    ctx.drawImage = function (img) {
      if (img === offC && arguments.length === 3) return di(img, 0, 0, cW, cH);
      return di.apply(null, arguments);
    };
  }
  wrapCtx(X); wrapCtx(offX);
  function sharpResize() {
    cW = window.innerWidth - 46; cH = window.innerHeight - 106;
    C.width = Math.round(cW * DPR); C.height = Math.round(cH * DPR);
    C.style.width = cW + 'px'; C.style.height = cH + 'px';
    offC.width = C.width; offC.height = C.height;
    spotC.width = cW; spotC.height = cH; spotC.style.width = cW + 'px'; spotC.style.height = cH + 'px';
    X.setTransform(1, 0, 0, 1, 0, 0); offX.setTransform(1, 0, 0, 1, 0, 0);
    window.fullRender();
  }
  window.resize = sharpResize;
  window.addEventListener('resize', sharpResize);

  /* images are drawn on the base layer, under the ink */
  function visible(list) { return isPlay ? list.filter(function (e) { return e.rt === undefined || e.rt <= playTime; }) : list; }
  window.fullRender = function (pending) {
    C.style.background = bgColor(); document.body.style.background = bgColor();
    X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, cW, cH);
    var list = visible(els());
    X.save(); applyVT(X); drawBG(X);
    X.imageSmoothingEnabled = true; X.imageSmoothingQuality = 'high';
    for (var i = 0; i < list.length; i++) if (list[i].type === 'image') drawEl(X, list[i]);
    X.restore();
    offX.setTransform(1, 0, 0, 1, 0, 0); offX.clearRect(0, 0, cW, cH);
    offX.save(); applyVT(offX);
    for (var j = 0; j < list.length; j++) if (list[j].type !== 'image') drawEl(offX, list[j]);
    if (pending) drawEl(offX, pending);
    offX.restore();
    X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(offC, 0, 0);
    if (showMinimap) renderMinimap();
    if (selectedEls.length) showMultiSelBox();
    updateOverlays();
  };

  /* ───────── 2. images ───────── */
  var MAXPX = 2600;   // keep enough pixels to stay sharp when zoomed, small enough to save
  function shrink(img, type, cb) {
    var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
    if (Math.max(w, h) <= MAXPX) return cb(img);
    var s = MAXPX / Math.max(w, h), cv = document.createElement('canvas');
    cv.width = Math.round(w * s); cv.height = Math.round(h * s);
    var cx = cv.getContext('2d'); cx.imageSmoothingQuality = 'high'; cx.drawImage(img, 0, 0, cv.width, cv.height);
    var out = new Image(); out.onload = function () { cb(out); };
    out.src = cv.toDataURL(type === 'image/png' ? 'image/png' : 'image/jpeg', 0.92);
  }
  function place(img, sx, sy, opts) {
    opts = opts || {};
    var r = C.getBoundingClientRect(), w = s2w(sx - r.left, sy - r.top);
    var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    var maxW = (opts.maxW || cW * 0.6) / zoom, maxH = (opts.maxH || cH * 0.7) / zoom;
    var sc = Math.min(maxW / iw, maxH / ih, (opts.noUpscale ? 1 / DPR : 99));
    var ew = iw * sc, eh = ih * sc;
    var el = { type: 'image', img: img, x: opts.x != null ? opts.x : w.x - ew / 2, y: opts.y != null ? opts.y : w.y - eh / 2, w: ew, h: eh, rt: recTime() };
    addEl(el); window.fullRender(); return el;
  }
  function centre() { var r = C.getBoundingClientRect(); return { x: r.left + cW / 2, y: r.top + cH / 2 }; }
  window.loadImg = function (file, cx, cy) {
    var rd = new FileReader();
    rd.onload = function (ev) {
      var img = new Image();
      img.onload = function () { shrink(img, file.type, function (im) { place(im, cx, cy, { noUpscale: true }); toast('Image added. Select tool (V) to move or resize it.'); }); };
      img.onerror = function () { toast('That image type cannot be shown. Try PNG or JPG.'); };
      img.src = ev.target.result;
    };
    rd.readAsDataURL(file);
  };
  function fromUrl(src, cx, cy) {
    var img = new Image(); img.crossOrigin = 'anonymous';
    img.onload = function () { shrink(img, 'image/png', function (im) { place(im, cx, cy, { noUpscale: true }); toast('Image added.'); }); };
    img.onerror = function () { toast('That website does not allow its picture to be pasted directly. Right-click the picture → "Copy image", then paste again.', 5200); };
    img.src = src;
  }

  /* PDFs: every page becomes a sharp image, stacked down the board */
  var pdfjsReady = null;
  function loadPdfJs() {
    if (pdfjsReady) return pdfjsReady;
    pdfjsReady = new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
      s.onload = function () { window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'; res(window.pdfjsLib); };
      s.onerror = function () { pdfjsReady = null; rej(new Error('PDF reader could not load (check the internet connection).')); };
      document.head.appendChild(s);
    });
    return pdfjsReady;
  }
  function loadPdf(file) {
    toast('Opening ' + file.name + '…', 4000);
    var start = s2w(cW / 2, cH * 0.15), gap = 30 / zoom, y = start.y, colW = (cW * 0.62) / zoom;
    loadPdfJs().then(function (lib) { return file.arrayBuffer().then(function (buf) { return lib.getDocument({ data: buf }).promise; }); })
      .then(function (pdf) {
        var n = Math.min(pdf.numPages, 30);
        if (pdf.numPages > 30) toast('Showing the first 30 of ' + pdf.numPages + ' pages.', 4000);
        var p = Promise.resolve();
        for (var i = 1; i <= n; i++) (function (k) {
          p = p.then(function () { return pdf.getPage(k); }).then(function (page) {
            var v1 = page.getViewport({ scale: 1 }), sc = Math.min(2600 / Math.max(v1.width, v1.height), 3.5), vp = page.getViewport({ scale: sc });
            var cv = document.createElement('canvas'); cv.width = Math.round(vp.width); cv.height = Math.round(vp.height);
            var cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height);
            return page.render({ canvasContext: cx, viewport: vp }).promise.then(function () {
              return new Promise(function (res) {
                var im = new Image(); im.onload = function () {
                  var ew = colW, eh = ew * cv.height / cv.width;
                  addEl({ type: 'image', img: im, x: start.x - ew / 2, y: y, w: ew, h: eh, rt: recTime(), src: file.name + ' p' + k });
                  y += eh + gap; window.fullRender(); res();
                };
                im.src = cv.toDataURL('image/jpeg', 0.9);
              });
            });
          });
        })(i);
        return p.then(function () { toast('✓ ' + n + ' page' + (n > 1 ? 's' : '') + ' added. Scroll down for the next page; write on them with any pen.', 4500); });
      })
      .catch(function (e) { toast('Could not open the PDF: ' + (e.message || e), 5000); });
  }
  function handleFiles(files, cx, cy, skipImages) {
    var other = [];
    for (var i = 0; i < files.length; i++) {
      var f = files[i], t = f.type || '';
      if (/^image\//.test(t)) { if (!skipImages) window.loadImg(f, cx, cy); }
      else if (t === 'application/pdf' || /\.pdf$/i.test(f.name)) loadPdf(f);
      else other.push(f.name);
    }
    if (other.length) toast(other.join(', ') + ': save it as a PDF or take a screenshot first, then add it here.', 5200);
  }

  /* Cmd/Ctrl+V: the board's own shortcut cancelled the browser's paste, so
     screenshots never arrived. Let the real paste happen, and decide in the
     paste event whether to paste a screenshot/image or board items you copied. */
  var MARK = 'wb-board-copy:';
  function typing(t) { return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable); }
  window.addEventListener('keydown', function (e) {
    if (!(e.metaKey || e.ctrlKey) || e.altKey || typing(e.target)) return;
    var k = (e.key || '').toLowerCase();
    if (k === 'v') { e.stopImmediatePropagation(); return; }          // do not block the browser's paste
    if ((k === 'c' || k === 'x') && selectedEls.length) {
      e.stopImmediatePropagation(); e.preventDefault();
      if (k === 'c') copySelected(); else cutSelected();
      var stamp = MARK + Date.now();
      var onCopy = function (ev) { ev.clipboardData.setData('text/plain', stamp); ev.preventDefault(); };
      document.addEventListener('copy', onCopy, { once: true });
      try { document.execCommand('copy'); } catch (er) {}
      document.removeEventListener('copy', onCopy);
    }
  }, true);
  window.addEventListener('paste', function (e) {
    if (typing(e.target)) { e.stopImmediatePropagation(); return; }   // typing box: normal text paste only
    var cd = e.clipboardData, txt = cd ? (cd.getData('text/plain') || '') : '';
    var hasFile = false, items = (cd && cd.items) || [];
    for (var i = 0; i < items.length; i++) if (items[i].kind === 'file') hasFile = true;
    if (txt.indexOf(MARK) === 0 || (!hasFile && !txt.trim() && !(cd && cd.getData('text/html')) && clipboard.length)) {
      e.preventDefault(); e.stopImmediatePropagation(); pasteClipboard(); return;
    }
    pasteSystem(e);
  }, true);

  /* paste from outside: screenshots, images, PDFs, pictures copied from web pages, image links */
  function pasteSystem(e) {
    var cd = e.clipboardData; if (!cd) return;
    var items = cd.items || [], files = [];
    for (var i = 0; i < items.length; i++) if (items[i].kind === 'file') { var f = items[i].getAsFile(); if (f) files.push(f); }
    var c = centre();
    if (files.length) { e.preventDefault(); e.stopImmediatePropagation(); handleFiles(files, c.x, c.y, false); return; }
    var html = cd.getData('text/html') || '', m = /<img[^>]+src=["']([^"']+)["']/i.exec(html);
    if (m && !/^data:/.test(m[1]) || m && /^data:image\//.test(m[1])) { e.preventDefault(); e.stopImmediatePropagation(); return fromUrl(m[1].replace(/&amp;/g, '&'), c.x, c.y); }
    var txt = (cd.getData('text/plain') || '').trim();
    if (/^https?:\/\/\S+\.(png|jpe?g|gif|webp|svg)(\?\S*)?$/i.test(txt) || /^data:image\//.test(txt)) { e.preventDefault(); e.stopImmediatePropagation(); fromUrl(txt, c.x, c.y); }
  }
  document.addEventListener('drop', function (e) {
    var fs = e.dataTransfer && e.dataTransfer.files; if (!fs || !fs.length) return;
    handleFiles(fs, e.clientX, e.clientY, true);     // images are already handled by the board
  });

  /* 🖼️ upload button next to the YouTube button */
  function addButton() {
    var yt = document.querySelector('button[onclick="embedVideo()"]'); if (!yt || document.getElementById('btnInsertFile')) return;
    var inp = document.createElement('input'); inp.type = 'file'; inp.multiple = true; inp.accept = 'image/*,application/pdf,.pdf'; inp.style.display = 'none'; inp.id = 'wbFileInput';
    inp.onchange = function () { var c = centre(); handleFiles(inp.files, c.x, c.y, false); inp.value = ''; };
    var b = document.createElement('button'); b.className = 'tb'; b.id = 'btnInsertFile'; b.innerHTML = '&#128444;&#65039;';
    b.title = 'Insert image or PDF from your computer (or paste with Cmd+V, or drag a file in)';
    b.onclick = function () { inp.click(); };
    yt.parentNode.insertBefore(b, yt); document.body.appendChild(inp);
  }

  /* resize handle for one selected image */
  var handle = document.createElement('div');
  handle.id = 'wbImgHandle'; handle.title = 'Drag to resize';
  handle.style.cssText = 'position:fixed;width:16px;height:16px;border-radius:4px;background:#4ecdc4;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4);cursor:nwse-resize;z-index:16;display:none;touch-action:none';
  document.body.appendChild(handle);
  function oneImage() { return selectedEls.length === 1 && selectedEls[0].type === 'image' ? selectedEls[0] : null; }
  function placeHandle() {
    var el = oneImage(), box = document.getElementById('selBox');
    if (!el || !box || box.style.display === 'none') { handle.style.display = 'none'; return; }
    var r = C.getBoundingClientRect(), s = w2screen(el.x + el.w, el.y + el.h);
    handle.style.left = (r.left + s.x - 4) + 'px'; handle.style.top = (r.top + s.y - 4) + 'px'; handle.style.display = 'block';
  }
  var origBox = window.showMultiSelBox;
  window.showMultiSelBox = function () { origBox.apply(this, arguments); placeHandle(); };
  new MutationObserver(placeHandle).observe(document.getElementById('selBox'), { attributes: true, attributeFilter: ['style'] });
  handle.addEventListener('pointerdown', function (e) {
    var el = oneImage(); if (!el) return;
    e.preventDefault(); e.stopPropagation(); handle.setPointerCapture(e.pointerId);
    var sx = e.clientX, w0 = el.w, h0 = el.h;
    function mv(ev) { var nw = Math.max(20 / zoom, w0 + (ev.clientX - sx) / zoom); el.w = nw; el.h = nw * h0 / w0; window.fullRender(); }
    function up() { handle.removeEventListener('pointermove', mv); handle.removeEventListener('pointerup', up); }
    handle.addEventListener('pointermove', mv); handle.addEventListener('pointerup', up);
  });

  /* ───────── 3. YouTube ───────── */
  function startSecs(s) {
    var m = /[?&#](?:t|start)=([0-9hms]+)/i.exec(s || ''); if (!m) return 0;
    var v = m[1]; if (/^\d+$/.test(v)) return +v;
    var h = /(\d+)h/.exec(v), mi = /(\d+)m/.exec(v), se = /(\d+)s/.exec(v);
    return (h ? +h[1] * 3600 : 0) + (mi ? +mi[1] * 60 : 0) + (se ? +se[1] : 0);
  }
  var origEmbed = window.doEmbedVideo;
  window.doEmbedVideo = function () {
    var raw = (document.getElementById('ytUrlInput') || {}).value || '', t = startSecs(raw);
    var before = els().length; origEmbed.apply(this, arguments);
    var el = els()[els().length - 1];
    if (els().length > before && el && el.type === 'video' && t) { el.url += '&start=' + t; el.start = t; window.fullRender(); toast('Video will start at ' + Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2) + '.'); }
  };
  function vidId(el) { var m = /\/embed\/([A-Za-z0-9_-]{6,})/.exec(el.url || ''); return m ? m[1] : ''; }
  function watchUrl(el) { var id = vidId(el); if (!id) return el.url || ''; var t = el.start || startSecs(el.url.replace('start=', 't=')); return 'https://youtu.be/' + id + (t ? '?t=' + t : ''); }
  function thumbs(list) {
    var jobs = list.filter(function (e) { return e.type === 'video' && vidId(e) && !e._thumb; }).map(function (e) {
      return new Promise(function (res) {
        var im = new Image(); im.crossOrigin = 'anonymous'; var done = false;
        im.onload = function () { if (!done) { done = true; e._thumb = im; res(); } };
        im.onerror = function () { if (!done) { done = true; e._thumb = false; res(); } };
        setTimeout(function () { if (!done) { done = true; res(); } }, 3500);
        im.src = 'https://i.ytimg.com/vi/' + vidId(e) + '/hqdefault.jpg';
      });
    });
    return Promise.all(jobs);
  }
  function drawVideoCard(c, el, white) {
    var x = el.x, y = el.y, w = el.w || 320, h = el.h || 180;
    c.save();
    c.fillStyle = '#111'; c.fillRect(x, y, w, h);
    if (el._thumb) { try { c.drawImage(el._thumb, x, y, w, h); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x, y, w, h); } catch (e) {} }
    var r = Math.min(w, h) * 0.16, cx = x + w / 2, cy = y + h / 2 - h * 0.06;
    c.fillStyle = '#ff0033'; c.beginPath(); roundRect(c, cx - r * 1.45, cy - r, r * 2.9, r * 2, r * 0.45); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(cx - r * 0.42, cy - r * 0.55); c.lineTo(cx + r * 0.62, cy); c.lineTo(cx - r * 0.42, cy + r * 0.55); c.closePath(); c.fill();
    var fs = Math.max(11, Math.min(20, w / 22));
    c.font = '700 ' + fs + 'px system-ui,sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff';
    c.fillText('Click to watch the video', cx, y + h - fs * 1.9);
    c.font = (fs * 0.85) + 'px system-ui,sans-serif'; c.fillText(watchUrl(el), cx, y + h - fs * 0.7);
    c.restore();
    c.save(); c.font = (fs * 0.8) + 'px system-ui,sans-serif'; c.fillStyle = white ? '#1f2228' : '#e5e7eb'; c.textAlign = 'left';
    c.fillText('Video: ' + watchUrl(el), x, y + h + fs * 1.1); c.restore();
  }

  /* ───────── PDF export: all pages, images under ink, clickable video links ───────── */
  function boundsOf(list) {
    var b = { x1: Infinity, y1: Infinity, x2: -Infinity, y2: -Infinity };
    list.forEach(function (el) { var g = getElBounds(el); if (el.type === 'video') g.y2 += 30; b.x1 = Math.min(b.x1, g.x1); b.y1 = Math.min(b.y1, g.y1); b.x2 = Math.max(b.x2, g.x2); b.y2 = Math.max(b.y2, g.y2); });
    return b;
  }
  function renderPage(list) {
    var PAD = 40, b = boundsOf(list), minX = b.x1 - PAD, minY = b.y1 - PAD, cw = b.x2 - b.x1 + PAD * 2, ch = b.y2 - b.y1 + PAD * 2;
    var scale = Math.min(3000 / Math.max(cw, ch), 2.5);
    var W = Math.max(1, Math.round(cw * scale)), H = Math.max(1, Math.round(ch * scale));
    var tc = document.createElement('canvas'); tc.width = W; tc.height = H; var t = tc.getContext('2d');
    t.fillStyle = bgColor(); t.fillRect(0, 0, W, H);
    t.setTransform(scale, 0, 0, scale, -minX * scale, -minY * scale); drawBG(t);
    t.imageSmoothingQuality = 'high';
    list.forEach(function (el) { if (el.type === 'image') drawEl(t, el); });
    var ic = document.createElement('canvas'); ic.width = W; ic.height = H; var k = ic.getContext('2d');
    k.setTransform(scale, 0, 0, scale, -minX * scale, -minY * scale);
    list.forEach(function (el) { if (el.type !== 'image' && el.type !== 'video') drawEl(k, el); });
    t.setTransform(1, 0, 0, 1, 0, 0); t.drawImage(ic, 0, 0);
    t.setTransform(scale, 0, 0, scale, -minX * scale, -minY * scale);
    var links = [], white = isWhiteBG();
    list.forEach(function (el) {
      if (el.type !== 'video') return;
      drawVideoCard(t, el, white);
      var w = el.w || 320, h = (el.h || 180) + 30;
      links.push({ url: watchUrl(el), x1: (el.x - minX) * scale, y1: (el.y - minY) * scale, x2: (el.x + w - minX) * scale, y2: (el.y + h - minY) * scale });
    });
    var b64 = tc.toDataURL('image/jpeg', 0.92).split(',')[1];
    return { W: W, H: H, jpeg: atob(b64), links: links };
  }
  function pdfEsc(s) { return String(s).replace(/[\\()]/g, function (c) { return '\\' + c; }); }
  function buildPdf(pagesData) {
    var objs = [], kids = [];
    function add(s) { objs.push(s); return objs.length + 2; }   // ids 1 and 2 are catalog and pages
    var pageIds = [];
    pagesData.forEach(function (p) {
      var ptW = (p.W * 0.75).toFixed(2), ptH = (p.H * 0.75).toFixed(2), k = 0.75;
      var imgId = add({ head: '<</Type /XObject /Subtype /Image /Width ' + p.W + ' /Height ' + p.H + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + p.jpeg.length + '>>\nstream\n', bin: p.jpeg, tail: '\nendstream' });
      var cs = 'q ' + ptW + ' 0 0 ' + ptH + ' 0 0 cm /Im0 Do Q\n';
      var csId = add({ head: '<</Length ' + cs.length + '>>\nstream\n' + cs + 'endstream' });
      var annIds = p.links.map(function (l) {
        var r = [(l.x1 * k).toFixed(2), (p.H * k - l.y2 * k).toFixed(2), (l.x2 * k).toFixed(2), (p.H * k - l.y1 * k).toFixed(2)].join(' ');
        return add({ head: '<</Type /Annot /Subtype /Link /Rect [' + r + '] /Border [0 0 0] /A <</S /URI /URI (' + pdfEsc(l.url) + ')>>>>' });
      });
      var pgId = add({ head: '<</Type /Page /Parent 2 0 R /MediaBox [0 0 ' + ptW + ' ' + ptH + '] /Contents ' + csId + ' 0 R /Resources <</XObject <</Im0 ' + imgId + ' 0 R>>>>' + (annIds.length ? ' /Annots [' + annIds.map(function (i) { return i + ' 0 R'; }).join(' ') + ']' : '') + '>>' });
      pageIds.push(pgId);
    });
    var all = [{ head: '<</Type /Catalog /Pages 2 0 R>>' }, { head: '<</Type /Pages /Kids [' + pageIds.map(function (i) { return i + ' 0 R'; }).join(' ') + '] /Count ' + pageIds.length + '>>' }].concat(objs);
    var chunks = ['%PDF-1.4\n%\xFF\xFF\xFF\xFF\n'], pos = chunks[0].length, offs = [];
    all.forEach(function (o, i) {
      offs.push(pos);
      var s = (i + 1) + ' 0 obj\n' + o.head; chunks.push(s); pos += s.length;
      if (o.bin) { chunks.push(o.bin); pos += o.bin.length; chunks.push(o.tail); pos += o.tail.length; }
      chunks.push('\nendobj\n'); pos += 8;
    });
    var xref = 'xref\n0 ' + (all.length + 1) + '\n0000000000 65535 f \n';
    offs.forEach(function (o) { xref += ('0000000000' + o).slice(-10) + ' 00000 n \n'; });
    chunks.push(xref + 'trailer\n<</Size ' + (all.length + 1) + ' /Root 1 0 R>>\nstartxref\n' + pos + '\n%%EOF\n');
    var len = 0; chunks.forEach(function (s) { len += s.length; });
    var out = new Uint8Array(len), at = 0;
    chunks.forEach(function (s) { for (var i = 0; i < s.length; i++) out[at++] = s.charCodeAt(i) & 0xFF; });
    return out;
  }
  window.savePDF = function () {
    savePg();
    var lists = pages.map(function (p) { return p.els; }).filter(function (l) { return l.length; });
    if (!lists.length) { toast('Nothing drawn yet!'); return; }
    toast('Making the PDF…', 2000);
    thumbs([].concat.apply([], lists)).then(function () {
      var data;
      try { data = lists.map(renderPage); }
      catch (e) { toast('One picture on the board came from a website that blocks saving. Delete it, paste it again with "Copy image", then save.', 6000); return; }
      var bytes = buildPdf(data), name = getSessionName();
      var url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' })), a = document.createElement('a');
      a.href = url; a.download = name + '.pdf'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
      var nv = data.reduce(function (s, p) { return s + p.links.length; }, 0);
      toast('✓ PDF saved: ' + data.length + ' page' + (data.length > 1 ? 's' : '') + (nv ? ', ' + nv + ' clickable video link' + (nv > 1 ? 's' : '') : ''), 3500);
    });
  };
  window.__wbRenderPage = renderPage; window.__wbBuildPdf = buildPdf;

  /* start */
  addButton();
  sharpResize();
})();
