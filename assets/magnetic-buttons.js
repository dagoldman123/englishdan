/*!
 * Magnetic buttons — Goldman's English School (englishdan.com)
 *
 * Who:   Psyduck (Muse), for Dan Goldman
 * When:  27 December 2026 (all-buttons expansion same day)
 * What:  A tiny, dependency-free "magnetic button" effect. A button leans a
 *        few pixels towards the cursor as it approaches, and its label leans
 *        slightly further, then both spring back when the cursor moves away.
 * Why:   Dan saw the effect in a reel and asked for it on englishdan.com
 *        (Let's Learn deferred by Dan, 27 Dec 2026: "Just make changes to
 *        Englishdan.com for now"). He chose the stronger pull from the GIF
 *        preview, so strength 14 / radius 90 are the defaults. Later the
 *        same day he said "I actually want ALL the buttons to be like
 *        this", so every button on the public pages carries data-magnetic.
 * How:   Add data-magnetic to any button or link, and wrap its text in
 *        <span data-magnetic-label>…</span> (complex/icon buttons lean as a
 *        whole). Then include this file once:
 *        <script src="assets/magnetic-buttons.js" defer></script>
 *        The script removes transform from the button's CSS transition so
 *        the site's hover transitions do not fight the animation.
 *        Optional per-button tuning: data-magnetic-strength="14" (max px the
 *        button itself moves) and data-magnetic-radius="90" (how far beyond
 *        the button's edge the pull starts, in px).
 *        Performance: one shared pointermove listener for the whole page,
 *        button positions cached and refreshed on scroll/resize, so having
 *        hundreds of magnetic buttons costs almost nothing.
 *
 * Safety: inert on touch / coarse pointers, inert when the user prefers
 * reduced motion, transform-only (never moves layout), keyboard focus is
 * untouched, and the movement is small enough that clicks stay reliable.
 */
(function () {
  'use strict';

  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!finePointer.matches || reducedMotion.matches) return; // stay inert

  var LABEL_EXTRA = 0.65; // label moves this fraction again beyond the button
  var EASE = 0.3;        // spring-like smoothing per animation frame
  var items = [];        // every magnetic button on the page
  var listening = false;

  function refreshRects() {
    var sx = window.scrollX, sy = window.scrollY;
    items.forEach(function (it) {
      var r = it.el.getBoundingClientRect();
      // Document-space centre without the current translation applied.
      it.cxDoc = r.left + sx + r.width / 2 - it.cx;
      it.cyDoc = r.top + sy + r.height / 2 - it.cy;
      it.hw = r.width / 2;
      it.hh = r.height / 2;
    });
  }

  var refreshQueued = false;
  function queueRefresh() {
    if (refreshQueued) return;
    refreshQueued = true;
    requestAnimationFrame(function () { refreshQueued = false; refreshRects(); });
  }

  function frame(it) {
    it.cx += (it.tx - it.cx) * EASE;
    it.cy += (it.ty - it.cy) * EASE;
    if (Math.abs(it.tx - it.cx) < 0.05 && Math.abs(it.ty - it.cy) < 0.05) {
      it.cx = it.tx; it.cy = it.ty;
      it.raf = null;
    } else {
      it.raf = requestAnimationFrame(function () { frame(it); });
    }
    it.el.style.transform = it.cx || it.cy
      ? 'translate3d(' + it.cx.toFixed(2) + 'px,' + it.cy.toFixed(2) + 'px,0)'
      : '';
    if (it.label) {
      it.label.style.transform = it.cx || it.cy
        ? 'translate3d(' + (it.cx * LABEL_EXTRA).toFixed(2) + 'px,' +
          (it.cy * LABEL_EXTRA).toFixed(2) + 'px,0)'
        : '';
    }
  }

  function kick(it) {
    if (it.raf === null) it.raf = requestAnimationFrame(function () { frame(it); });
  }

  function onMove(event) {
    var mx = event.clientX + window.scrollX;
    var my = event.clientY + window.scrollY;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var dx = mx - it.cxDoc;
      var dy = my - it.cyDoc;
      // Cheap reject: nowhere near this button.
      if (Math.abs(dx) > it.hw + it.radius || Math.abs(dy) > it.hh + it.radius) {
        if (it.tx !== 0 || it.ty !== 0) { it.tx = 0; it.ty = 0; kick(it); }
        continue;
      }
      // Pull is full strength on the button itself and fades to nothing
      // `radius` px beyond its edge.
      var outsideX = Math.max(0, Math.abs(dx) - it.hw);
      var outsideY = Math.max(0, Math.abs(dy) - it.hh);
      var edgeDist = Math.sqrt(outsideX * outsideX + outsideY * outsideY);
      var pull = Math.max(0, 1 - edgeDist / it.radius);
      if (pull <= 0) {
        if (it.tx !== 0 || it.ty !== 0) { it.tx = 0; it.ty = 0; kick(it); }
        continue;
      }
      // Lean towards the cursor, capped at `strength` px.
      var dist = Math.sqrt(dx * dx + dy * dy) || 1;
      var amount = it.strength * pull;
      it.tx = (dx / dist) * amount;
      it.ty = (dy / dist) * amount;
      kick(it);
    }
  }

  function setup(el) {
    if (el.__magnetic) return;
    el.__magnetic = true;

    var label = el.querySelector('[data-magnetic-label]');
    if (!label && el.children.length === 0 && el.textContent.trim()) {
      label = document.createElement('span');
      label.setAttribute('data-magnetic-label', '');
      label.textContent = el.textContent;
      el.textContent = '';
      el.appendChild(label);
    }

    var it = {
      el: el,
      label: label,
      strength: parseFloat(el.getAttribute('data-magnetic-strength')) || 14,
      radius: parseFloat(el.getAttribute('data-magnetic-radius')) || 90,
      tx: 0, ty: 0, cx: 0, cy: 0, raf: null,
      cxDoc: 0, cyDoc: 0, hw: 0, hh: 0
    };

    el.style.willChange = 'transform';
    // Keep the site's hover transitions, but let this script own transform.
    el.style.transitionProperty = 'box-shadow, background-color, filter';
    if (label) {
      label.style.display = 'inline-block';
      label.style.willChange = 'transform';
      label.style.pointerEvents = 'none';
    }
    el.addEventListener('pointerleave', function () { it.tx = 0; it.ty = 0; kick(it); });
    el.addEventListener('blur', function () { it.tx = 0; it.ty = 0; kick(it); });
    items.push(it);
  }

  function init(root) {
    (root || document).querySelectorAll('[data-magnetic]').forEach(setup);
    refreshRects();
    if (!listening) {
      listening = true;
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('scroll', queueRefresh, { passive: true });
      window.addEventListener('resize', queueRefresh);
      window.addEventListener('load', queueRefresh);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { init(); });
  } else {
    init();
  }

  // For buttons added later (e.g. inside Let's Learn screens).
  window.MagneticButtons = { init: init };
})();
