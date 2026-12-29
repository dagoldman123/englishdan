/* Signed: Claude, for Dan Goldman, 29 Dec 2026. What: the header logo and buttons form from tiny dots once when a page opens, then stay sharp.
   Why: Dan asked for the same kind of effect on the logo and then the header buttons. How: a short-lived canvas over the header; computers only, and skipped if the
   visitor asked for less motion. */
(function () {
  var img = document.querySelector('.site-header .brand img');
  if (!img) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!matchMedia('(hover: hover) and (pointer: fine) and (min-width: 768px)').matches) return;
  var btns = [].slice.call(document.querySelectorAll('.site-header a:not(.brand), .site-header button'));
  var parts = [img].concat(btns);
  parts.forEach(function (el) { el.style.transition = 'none'; el.style.opacity = '0'; });
  var finished = false;
  function done() {
    if (finished) return; finished = true;
    parts.forEach(function (el) { el.style.transition = 'opacity .35s'; el.style.opacity = ''; setTimeout(function () { el.style.transition = ''; }, 400); });
  }
  setTimeout(done, 4000); /* safety: never leave the header hidden */

  /* paint a copy of a button (its colour and words) so it can be broken into dots */
  function paintButton(c, el, w, h) {
    var cs = getComputedStyle(el), bg = cs.backgroundColor, grad = cs.backgroundImage.match(/rgba?\([^)]+\)/);
    if (grad) bg = grad[0];
    if (bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
      c.fillStyle = bg; c.beginPath();
      var rad = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, h / 2, w / 2);
      if (c.roundRect) c.roundRect(0, 0, w, h, rad); else c.rect(0, 0, w, h);
      c.fill();
    }
    c.fillStyle = cs.color; c.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = cs.direction;
    c.fillText(el.textContent.trim(), w / 2, h / 2 + 1);
  }

  function start() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2), dots = [], bottom = 0;
    function add(el, step, isLogo) {
      var r = el.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height);
      if (!w || !h) return;
      var s = document.createElement('canvas'), c = s.getContext('2d'), px;
      s.width = w; s.height = h;
      try {
        if (isLogo) c.drawImage(el, 0, 0, w, h); else paintButton(c, el, w, h);
        px = c.getImageData(0, 0, w, h).data;
      } catch (e) { return; }
      bottom = Math.max(bottom, r.bottom);
      for (var y = 0; y < h; y += step) for (var x = 0; x < w; x += step) {
        if (isLogo && Math.hypot(x - w / 2, y - h / 2) > w / 2) continue;
        var i = (y * w + x) * 4;
        if (px[i + 3] < 80) continue;
        var a = Math.random() * 6.283, far = 18 + Math.random() * (isLogo ? w : 50), tx = r.left + x, ty = r.top + y;
        dots.push([tx, ty, tx + Math.cos(a) * far, ty + Math.sin(a) * far, Math.random() * 0.35, 'rgb(' + px[i] + ',' + px[i + 1] + ',' + px[i + 2] + ')', step + 0.4]);
      }
    }
    add(img, 1, true);
    btns.forEach(function (el) { add(el, 2, false); });
    if (!dots.length) return done();
    var W = document.documentElement.clientWidth, H = bottom + 90, began = 0, ended = false;
    var cv = document.createElement('canvas'), g = cv.getContext('2d');
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;pointer-events:none;z-index:1000;left:0;top:0;width:' + W + 'px;height:' + H + 'px;';
    document.body.appendChild(cv);
    g.scale(dpr, dpr);
    function end() { if (ended) return; ended = true; done(); cv.style.transition = 'opacity .35s'; cv.style.opacity = '0'; setTimeout(function () { cv.remove(); }, 400); }
    window.addEventListener('scroll', end, { passive: true, once: true });
    window.addEventListener('resize', end, { once: true });
    function draw(now) {
      if (ended) return;
      if (!began) began = now;
      var t = (now - began) / 1600;
      g.clearRect(0, 0, W, H);
      for (var j = 0; j < dots.length; j++) {
        var d = dots[j], k = Math.max(0, Math.min(1, (t - d[4]) / 0.65)), e = 1 - Math.pow(1 - k, 3);
        g.globalAlpha = Math.min(1, k * 2.5);
        g.fillStyle = d[5];
        g.fillRect(d[2] + (d[0] - d[2]) * e, d[3] + (d[1] - d[3]) * e, d[6], d[6]);
      }
      if (t < 1) requestAnimationFrame(draw); else end();
    }
    requestAnimationFrame(draw);
  }
  function ready() { (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () { if (!finished) start(); }); }
  if (img.complete && img.naturalWidth) ready(); else { img.addEventListener('load', ready, { once: true }); img.addEventListener('error', done, { once: true }); }
})();
