/* Signed: Claude, for Dan Goldman, 29 Dec 2026. What: the header logo forms from tiny dots once when a page opens, then stays sharp.
   Why: Dan asked for the same kind of effect on the logo. How: a short-lived canvas over the logo; computers only, and skipped if the
   visitor asked for less motion. */
(function () {
  var img = document.querySelector('.site-header .brand img');
  if (!img) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!matchMedia('(hover: hover) and (pointer: fine) and (min-width: 768px)').matches) return;
  img.style.opacity = '0';
  function done() { img.style.transition = 'opacity .35s'; img.style.opacity = ''; }
  function start() {
    var N = 64, s = document.createElement('canvas'), c = s.getContext('2d'), px;
    s.width = s.height = N;
    try { c.drawImage(img, 0, 0, N, N); px = c.getImageData(0, 0, N, N).data; } catch (e) { return done(); }
    var r = img.getBoundingClientRect(), size = r.width, pad = size, dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (!size) return done();
    var dots = [];
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      if (Math.hypot(x + 0.5 - N / 2, y + 0.5 - N / 2) > N / 2) continue;
      var i = (y * N + x) * 4, a = Math.random() * 6.283, far = size * (0.3 + Math.random() * 0.9);
      var tx = pad + (x / N) * size, ty = pad + (y / N) * size;
      dots.push([tx, ty, tx + Math.cos(a) * far, ty + Math.sin(a) * far, Math.random() * 0.35, 'rgb(' + px[i] + ',' + px[i + 1] + ',' + px[i + 2] + ')']);
    }
    var cv = document.createElement('canvas'), g = cv.getContext('2d'), box = size + pad * 2, began = 0, ended = false;
    cv.width = cv.height = Math.round(box * dpr);
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;pointer-events:none;z-index:1000;width:' + box + 'px;height:' + box + 'px;left:' + (r.left - pad) + 'px;top:' + (r.top - pad) + 'px;';
    document.body.appendChild(cv);
    g.scale(dpr, dpr);
    function end() { if (ended) return; ended = true; done(); cv.style.transition = 'opacity .35s'; cv.style.opacity = '0'; setTimeout(function () { cv.remove(); }, 400); }
    window.addEventListener('scroll', end, { passive: true, once: true });
    window.addEventListener('resize', end, { once: true });
    function draw(now) {
      if (ended) return;
      if (!began) began = now;
      var t = (now - began) / 1600, cell = size / N + 0.4;
      g.clearRect(0, 0, box, box);
      for (var j = 0; j < dots.length; j++) {
        var d = dots[j], k = Math.max(0, Math.min(1, (t - d[4]) / 0.65)), e = 1 - Math.pow(1 - k, 3);
        g.globalAlpha = Math.min(1, k * 2.5);
        g.fillStyle = d[5];
        g.fillRect(d[2] + (d[0] - d[2]) * e, d[3] + (d[1] - d[3]) * e, cell, cell);
      }
      if (t < 1) requestAnimationFrame(draw); else end();
    }
    requestAnimationFrame(draw);
  }
  if (img.complete && img.naturalWidth) start(); else { img.addEventListener('load', start, { once: true }); img.addEventListener('error', done, { once: true }); }
})();
