/*
 * Signed: Claude, for Dan Goldman, 28 Dec 2026.
 * What: scroll storytelling (progress bar, headings that slide in,
 *       points that light up one by one, pinned "one step at a time" sections,
 *       stacking cards on phones).
 * Why:  Dan asked for "as much scrollytelling as possible".
 * How:  only transform / opacity move; no wording changes; switched off for
 *       visitors who ask their device for less motion. Without this file the
 *       pages simply show everything.
 */
(function () {
  'use strict';

  /* one WhatsApp button at a time: tuck the floating one away while a big one is on screen */
  var float = document.querySelector('.wa-float'), big = document.querySelectorAll('main a.btn-whatsapp');
  if (float && big.length && 'IntersectionObserver' in window) {
    var seen = [];
    var waIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var i = seen.indexOf(e.target);
        if (e.isIntersecting && i < 0) seen.push(e.target);
        if (!e.isIntersecting && i >= 0) seen.splice(i, 1);
      });
      float.classList.toggle('wa-tucked', seen.length > 0);
    });
    Array.prototype.forEach.call(big, function (b) { waIO.observe(b); });
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var doc = document.documentElement;
  function all(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function clamp(n) { return n < 0 ? 0 : n > 1 ? 1 : n; }

  /* progress bar */
  var bar = document.createElement('div');
  bar.className = 'sy-bar'; bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  /* headings slide in whole. Never split them into words: in a Hebrew line that
     swaps the order of English words ("Let's Learn" became "Learn Let's"). */
  var heads = all('main h1, main h2').filter(function (h) { return !h.closest('.privacy-box'); });
  heads.forEach(function (h) { h.classList.add('sy-head'); });
  var headIO = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('sy-said'); headIO.unobserve(e.target); } });
  });
  heads.forEach(function (h) { headIO.observe(h); });

  function headerBottom() {
    var h = document.querySelector('.site-header');
    var v = h ? h.offsetHeight : 0;
    return (window.innerWidth < 768 ? Math.max(56, v - 68) : v) + 10;
  }

  /* groups of cards: pinned on screens where they fit, stacked on phones,
     otherwise lit one by one */
  var pins = [], stacks = [], items = [];
  var pinSel = '.biz-steps-wrap, .why, .biz-formats, .biz-compare';
  var itemSel = '.biz-step, .why-card, .biz-format, .biz-col';
  var room = window.innerHeight - headerBottom() - 100;
  all(pinSel).forEach(function (sec) {
    var cards = all(itemSel, sec);
    if (cards.length < 2) return;
    sec.setAttribute('data-scrolly', '');
    if (window.innerWidth >= 768 && sec.offsetHeight <= room) {
      var wrap = document.createElement('div');
      wrap.className = 'sy-pin'; wrap.setAttribute('data-scrolly', '');
      sec.parentNode.insertBefore(wrap, sec);
      wrap.appendChild(sec);
      sec.classList.add('sy-stick');
      var hint = document.createElement('span');
      hint.className = 'sy-hint'; hint.setAttribute('aria-hidden', 'true'); hint.innerHTML = '<i></i>';
      var head = sec.querySelector('.section-head');
      if (head) head.appendChild(hint);
      cards.forEach(function (c) { c.classList.add('sy-item'); });
      wrap.style.height = (sec.offsetHeight + cards.length * window.innerHeight * 0.34) + 'px';
      pins.push({ wrap: wrap, sec: sec, cards: cards, fill: hint.firstChild });
    } else if (window.innerWidth < 768 && cards.every(function (c) { return c.offsetHeight < room * 0.8; })) {
      cards.forEach(function (c, i) { c.classList.add('sy-stack'); c.style.setProperty('--sy-i', i); });
      stacks.push(cards);
    } else {
      cards.forEach(function (c) { c.classList.add('sy-item'); items.push(c); });
    }
  });

  /* every other list of points and cards lights up as you reach it */
  all('.home-why li, .checks li, .free-call-item, .included-item, .home-cards .card, .biz-stats li, .art-fix > div, .group-options li, .plan .features li, .legal .card h2, .faq details, .home-tracks > div, .dash-shot, .art-fig, .home-sounds, .art-trial').forEach(function (el) {
    if (el.closest('[data-scrolly]')) return;
    el.setAttribute('data-scrolly', '');
    el.classList.add('sy-item'); items.push(el);
  });

  var photo = document.querySelector('.home-photo');
  var pageHead = document.querySelector('.page-head');
  var queued = false;
  function paint() {
    queued = false;
    var H = window.innerHeight, y = window.scrollY, max = doc.scrollHeight - H;
    var top = headerBottom();
    doc.style.setProperty('--sy-top', top + 'px');
    bar.style.transform = 'scaleX(' + (max > 0 ? clamp(y / max) : 1) + ')';
    pins.forEach(function (p) { p.sec.style.top = Math.max(top, top + (H - top - 90 - p.sec.offsetHeight) / 2) + 'px'; });
    var atEnd = y >= max - 4, current = null, best = 1e9;
    items.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < H * 0.82 || atEnd) el.classList.add('sy-on');
      var d = Math.abs(r.top + r.height / 2 - H * 0.55);
      if (d < best && r.bottom > 0 && r.top < H) { best = d; current = el; }
    });
    /* 29 Dec 2026 (Claude, for Dan): change the gold ring only when it moves,
       not off-and-on every frame, so it cannot flicker. */
    if (current && !current.matches('.biz-step, .why-card, .free-call-item, .home-why li, .checks li')) current = null;
    items.forEach(function (el) { el.classList.toggle('sy-now', el === current); });
    pins.forEach(function (p) {
      var r = p.wrap.getBoundingClientRect();
      var span = p.wrap.offsetHeight - p.sec.offsetHeight;
      var k = clamp((parseFloat(p.sec.style.top) - r.top) / (span || 1));
      var n = Math.min(p.cards.length - 1, Math.floor(k * p.cards.length));
      var started = r.top < H * 0.5;
      p.cards.forEach(function (c, i) {
        c.classList.toggle('sy-on', started && i <= n);
        c.classList.toggle('sy-now', started && i === n && k < 0.98);
      });
      p.fill.style.transform = 'scaleX(' + k + ')';
    });
    stacks.forEach(function (cards) {
      cards.forEach(function (c, i) {
        var next = cards[i + 1];
        if (!next) return;
        var over = clamp((c.getBoundingClientRect().bottom - next.getBoundingClientRect().top) / c.offsetHeight);
        c.style.scale = String(1 - over * 0.06);
      });
    });
    /* gentle depth at the top of the page */
    if (photo && window.innerWidth >= 768) photo.style.transform = 'translate3d(0,' + Math.min(y * 0.18, 90) + 'px,0)';
    if (pageHead) {
      var f = clamp(y / 320);
      pageHead.style.opacity = String(1 - f * 0.7);
      pageHead.style.transform = 'translate3d(0,' + (y < 320 ? y * 0.2 : 64) + 'px,0)';
    }
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(paint); } }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  window.addEventListener('load', queue);
  document.addEventListener('focusin', function (e) {
    var el = e.target.closest && e.target.closest('.sy-item');
    if (el) el.classList.add('sy-on'); // keyboard users never land on a faded card
  });
  paint();
})();
