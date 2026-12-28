/*
 * Signed: Claude, for Dan Goldman, 28 Dec 2026.
 * What: the four package cards are a sideways carousel with depth: the middle
 *       card is in front, the others sit back.
 * Why:  Dan asked for "carousel depth".
 * How:  native swipe with snapping, plus arrow buttons; no wording changes.
 *       Without this file the cards show as before. Visitors who ask their
 *       device for less motion get the carousel without the 3D movement.
 */
(function () {
  'use strict';
  var track = document.querySelector('.plans');
  if (!track) return;
  var cards = Array.prototype.slice.call(track.children);
  if (cards.length < 2) return;
  if (document.documentElement.classList.contains('static-view')) return; /* Signed: Claude, for Dan Goldman, 28 Dec 2026. Still view: show the cards as a plain grid. */
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var style = document.createElement('style');
  style.textContent =
    '.plans.dp{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;' +
      '--dp-w:min(74vw,340px);padding:26px calc(50% - var(--dp-w) / 2);perspective:1200px;overscroll-behavior-x:contain;position:relative}' +
    '.plans.dp::-webkit-scrollbar{display:none}' +
    '.plans.dp>.plan{flex:0 0 var(--dp-w);width:var(--dp-w);min-width:0;box-sizing:border-box;scroll-snap-align:center;margin:0;' +
      'opacity:1!important;transform:none!important}' +
    '.dp-nav{display:flex;justify-content:center;align-items:center;gap:14px;margin:0 0 8px}' +
    '.dp-nav button{font:inherit;cursor:pointer;border:1px solid var(--accent);background:transparent;color:inherit;' +
      'width:44px;height:44px;border-radius:50%;font-size:22px;line-height:1}' +
    '.dp-nav button:disabled{opacity:.3;cursor:default}';
  document.head.appendChild(style);
  track.classList.add('dp');

  var nav = document.createElement('div');
  nav.className = 'dp-nav';
  function button(label, sign, step) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = sign; b.setAttribute('aria-label', label);
    b.addEventListener('click', function () { go(current + step, true); });
    nav.appendChild(b);
    return b;
  }
  /* Hebrew page: "previous" is on the right, "next" on the left */
  var prev = button('החבילה הקודמת', '›', -1);
  var next = button('החבילה הבאה', '‹', 1);
  track.parentNode.insertBefore(nav, track.nextSibling);

  var current = 0, queued = false;
  function offset(card) { // distance of a card's middle from the middle of the track, ignoring the 3D effect
    var t = track.getBoundingClientRect();
    var r = card.getBoundingClientRect();
    var shift = parseFloat(card.style.translate) || 0;
    return (r.left + r.width / 2 - shift) - (t.left + t.width / 2);
  }
  function go(i, smooth) {
    i = Math.max(0, Math.min(cards.length - 1, i));
    var by = offset(cards[i]);
    if (Math.abs(by) < 2) return; // a tiny nudge would snap to the neighbour
    track.scrollBy({ left: by, behavior: smooth && !calm ? 'smooth' : 'instant' });
  }
  function paint() {
    queued = false;
    var best = Infinity;
    var at = cards.map(offset);
    cards.forEach(function (c, i) {
      var d = Math.max(-1, Math.min(1, at[i] / (c.offsetWidth + 16)));
      var far = Math.abs(d);
      if (Math.abs(at[i]) < best) { best = Math.abs(at[i]); current = i; }
      if (!calm) {
        c.style.scale = String(1 - far * 0.14);
        c.style.rotate = 'y ' + (-d * 22).toFixed(2) + 'deg';
        c.style.translate = (-d * 18).toFixed(1) + 'px 0';
      }
      c.style.filter = 'opacity(' + (1 - far * 0.45).toFixed(2) + ')';
    });
    prev.disabled = current === 0;
    next.disabled = current === cards.length - 1;
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(paint); } }

  /* a tap on a card at the back brings it forward first */
  track.addEventListener('click', function (e) {
    var card = e.target.closest('.plan'), i = cards.indexOf(card);
    if (i > -1 && i !== current) { e.preventDefault(); go(i, true); }
  }, true);
  track.addEventListener('focusin', function (e) {
    var i = cards.indexOf(e.target.closest('.plan'));
    if (i > -1 && e.target.matches(':focus-visible')) setTimeout(function () { go(i, false); }, 60); /* Claude 28 Dec 2026: keyboard focus jumps straight to the card, so phones can't miss one */
  });
  track.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);

  /* open on the recommended package, or on the one named in the link */
  function start() {
    var wanted = cards.findIndex(function (c) { return c.id && '#' + c.id === location.hash; });
    if (wanted < 0) wanted = Math.max(0, cards.findIndex(function (c) { return c.classList.contains('featured'); }));
    go(wanted, false);
    paint();
  }
  start();
  window.addEventListener('load', start);
})();
