/* Signed: Claude, for Dan Goldman, 29 Dec 2026. What: when a page opens, the header logo, header buttons and home photo appear
   through a fine pattern of dots that grow until the picture is solid. Why: Dan wanted a clean, professional finish (the earlier
   flying dots ended blurry and then jumped). How: a mask on the real elements, so the last frame is exactly the real page.
   Computers only, and skipped if the visitor asked for less motion. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!matchMedia('(hover: hover) and (pointer: fine) and (min-width: 768px)').matches) return;
  if (!(window.CSS && CSS.supports('mask-image', 'linear-gradient(#000,#000)'))) return;

  function mask(el, r, cell) {
    el.style.maskImage = 'radial-gradient(circle, #000 ' + r.toFixed(2) + 'px, transparent ' + (r + 0.6).toFixed(2) + 'px)';
    el.style.maskSize = cell + 'px ' + cell + 'px';
    el.style.maskClip = 'no-clip';
  }
  function reveal(el, delay, time, cell) {
    var full = cell * 0.72, began = 0, over = false;
    el.style.transition = 'none';
    el.style.opacity = '0';
    function end() {
      if (over) return; over = true;
      el.style.maskImage = el.style.maskSize = el.style.maskClip = el.style.opacity = el.style.transition = '';
    }
    function step(now) {
      if (over) return;
      if (!began) began = now;
      var k = (now - began - delay) / time;
      if (k >= 1) return end();
      if (k > 0) { el.style.opacity = ''; mask(el, full * k * k * (3 - 2 * k), cell); }
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
    setTimeout(end, delay + time + 1500); /* safety: never leave anything hidden */
  }

  var logo = document.querySelector('.site-header .brand img');
  if (logo) reveal(logo, 0, 800, 5);
  var btns = document.querySelectorAll('.site-header a:not(.brand), .site-header button');
  for (var i = 0; i < btns.length; i++) reveal(btns[i], 120 + i * 45, 500, 5);
  var photo = document.querySelector('.home-photo img');
  if (photo) reveal(photo, 100, 1100, 7);
})();
