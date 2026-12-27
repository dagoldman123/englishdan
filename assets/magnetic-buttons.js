/*!
 * Magnetic buttons — Goldman's English School (englishdan.com / Let's Learn)
 *
 * Who:   Psyduck (Muse), for Dan Goldman
 * When:  27 December 2026
 * What:  A tiny, dependency-free "magnetic button" effect. A button leans a
 *        few pixels towards the cursor as it approaches, and its label leans
 *        slightly further, then both spring back when the cursor moves away.
 * Why:   Dan saw the effect in a reel and asked for it on englishdan.com
 *        (Let's Learn deferred by Dan, 27 Dec 2026: "Just make changes to
 *        Englishdan.com for now"). He chose the stronger pull from the GIF
 *        preview, so strength 14 / radius 90 are the defaults. Integrated
 *        locally first; nothing goes live until Dan approves the
 *        before/after screenshots.
 * How:   Add data-magnetic to any button or link, and wrap its text in
 *        <span data-magnetic-label>…</span>. Then include this file once:
 *        <script src="assets/magnetic-buttons.js" defer></script>
 *        The script removes transform from the button's CSS transition so
 *        the site's .btn hover transition does not fight the animation.
 *        Optional per-button tuning: data-magnetic-strength="14" (max px the
 *        button itself moves) and data-magnetic-radius="90" (how far beyond
 *        the button's edge the pull starts, in px).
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

    var strength = parseFloat(el.getAttribute('data-magnetic-strength')) || 14;
    var radius = parseFloat(el.getAttribute('data-magnetic-radius')) || 90;

    el.style.willChange = 'transform';
    // Keep the site's hover transitions, but let this script own transform.
    el.style.transitionProperty = 'box-shadow, background-color, filter';
    if (label) {
      label.style.display = 'inline-block';
      label.style.willChange = 'transform';
      label.style.pointerEvents = 'none';
    }

    var tx = 0, ty = 0;   // target translation
    var cx = 0, cy = 0;   // current translation
    var raf = null;

    function frame() {
      cx += (tx - cx) * EASE;
      cy += (ty - cy) * EASE;
      if (Math.abs(tx - cx) < 0.05 && Math.abs(ty - cy) < 0.05) {
        cx = tx; cy = ty;
        raf = null;
      } else {
        raf = requestAnimationFrame(frame);
      }
      el.style.transform = cx || cy
        ? 'translate3d(' + cx.toFixed(2) + 'px,' + cy.toFixed(2) + 'px,0)'
        : '';
      if (label) {
        label.style.transform = cx || cy
          ? 'translate3d(' + (cx * LABEL_EXTRA).toFixed(2) + 'px,' +
            (cy * LABEL_EXTRA).toFixed(2) + 'px,0)'
          : '';
      }
    }

    function kick() { if (raf === null) raf = requestAnimationFrame(frame); }

    function onMove(event) {
      var rect = el.getBoundingClientRect();
      // Centre of the button without its current translation applied.
      var centreX = rect.left + rect.width / 2 - cx;
      var centreY = rect.top + rect.height / 2 - cy;
      var dx = event.clientX - centreX;
      var dy = event.clientY - centreY;
      // Pull is full strength on the button itself and fades to nothing
      // `radius` px beyond its edge.
      var outsideX = Math.max(0, Math.abs(dx) - rect.width / 2);
      var outsideY = Math.max(0, Math.abs(dy) - rect.height / 2);
      var edgeDist = Math.sqrt(outsideX * outsideX + outsideY * outsideY);
      var pull = Math.max(0, 1 - edgeDist / radius);
      if (pull <= 0) {
        if (tx !== 0 || ty !== 0) { tx = 0; ty = 0; kick(); }
        return;
      }
      // Lean towards the cursor, capped at `strength` px.
      var dist = Math.sqrt(dx * dx + dy * dy) || 1;
      var amount = strength * pull;
      tx = (dx / dist) * amount;
      ty = (dy / dist) * amount;
      kick();
    }

    window.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', function () { tx = 0; ty = 0; kick(); });
    el.addEventListener('blur', function () { tx = 0; ty = 0; kick(); });
  }

  function init(root) {
    (root || document).querySelectorAll('[data-magnetic]').forEach(setup);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { init(); });
  } else {
    init();
  }

  // For buttons added later (e.g. inside Let's Learn screens).
  window.MagneticButtons = { init: init };
})();
