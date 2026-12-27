/*!
 * Site jazz — Goldman's English School (englishdan.com)
 *
 * Who:   Psyduck (Muse), for Dan Goldman
 * When:  27 December 2026
 * What:  Three gentle effects Dan chose ("Yes, 5, 3 and 4"):
 *        5) sections/cards fade and rise as they scroll into view,
 *        3) cards tilt slightly in 3D towards the mouse with a soft
 *           light following the cursor,
 *        4) real trust numbers already on the site count up in view,
 *        8) review stars fill with a gold liquid wave on hover (Dan:
 *           "Do 8 as well", 27 Dec 2026). Decoration only on the real
 *           5.0 rating: the value, text and aria never change, and the
 *           stars settle back to normal full stars on mouse-leave.
 * Why:   Dan asked for more ways to jazz up the site after the magnetic
 *        buttons, and picked these three. Public pages only; dashboard
 *        and Let's Learn untouched.
 * How:   Progressive enhancement only. Nothing is hidden unless this
 *        script runs, IntersectionObserver exists, and the visitor has
 *        not asked for reduced motion. Hero/above-the-fold content is
 *        never hidden. Tilt is mouse-only and never touches buttons'
 *        own magnetic transforms. Count-up animates only numbers
 *        already printed on the page and lands on the exact original
 *        text. No layout shift: opacity/transform only.
 */
(function () {
  'use strict';

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  var hasIO = 'IntersectionObserver' in window;

  window.SiteJazz = { version: '2026122704' };
  if (reducedMotion.matches || !hasIO) return; // content stays fully visible

  /* ---------- styles ---------- */
  var css = [
    '.jazz-reveal{opacity:0;transform:translateY(16px);transition:opacity .6s ease,transform .6s ease;will-change:opacity,transform}',
    '.jazz-reveal.jazz-in{opacity:1;transform:none}',
    '.jazz-tilt{position:relative;transform-style:preserve-3d}',
    '.jazz-tilt::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .25s ease;background:radial-gradient(420px circle at var(--jazz-x,50%) var(--jazz-y,50%),rgba(255,255,255,.22),rgba(255,255,255,0) 60%)}',
    '.jazz-tilt.jazz-lit::after{opacity:1}',
    '.jazz-count{font-variant-numeric:tabular-nums}',
    '.jazz-star{position:relative;display:inline-flex;line-height:0}',
    '.jazz-star>svg{display:block;transition:color .35s ease}',
    '.jazz-stars.jazz-liquid-on .jazz-star>svg:first-child{color:rgba(232,127,37,.16)}',
    '.jazz-star-fill{position:absolute;inset:0;color:#ffb400;pointer-events:none;filter:drop-shadow(0 0 3px rgba(245,166,35,.55))}'
  ].join('\n');
  var style = document.createElement('style');
  style.setAttribute('data-site-jazz', '');
  style.textContent = css;
  document.head.appendChild(style);

  function visible(el) {
    var cs = window.getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden';
  }
  function inView(el, frac) {
    var r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < window.innerHeight * (frac || 0.92);
  }

  /* ---------- 5) scroll reveal ---------- */
  var revealSel = [
    'section:not(.home)', '.section-head', '.card', '.why-card',
    '.free-call-card', '.cta-box', '.home-preview', '.home-articles',
    '.biz-format', '.included-item', '.free-call-item', '.dash-shot',
    '.clients', '.sounds-strip'
  ].join(',');
  var revealEls = [];
  document.querySelectorAll(revealSel).forEach(function (el) {
    if (el.closest('.site-header,.site-footer')) return;
    if (el.classList.contains('extra')) return; // hidden until expanded
    if (!visible(el)) return;
    if (inView(el, 0.98)) return; // hero / above the fold: never hide
    el.classList.add('jazz-reveal');
    revealEls.push(el);
  });

  function reveal(el, delay) {
    if (!el.classList.contains('jazz-reveal') || el.classList.contains('jazz-in')) return;
    if (delay) el.style.transitionDelay = delay + 'ms';
    el.classList.add('jazz-in');
    window.setTimeout(function () {
      el.classList.remove('jazz-reveal', 'jazz-in');
      el.style.transitionDelay = '';
      el.setAttribute('data-jazz-revealed', '1');
    }, 700 + (delay || 0));
  }
  var revealIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry, i) {
      if (entry.isIntersecting) {
        reveal(entry.target, Math.min(i * 70, 350));
        revealIO.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  revealEls.forEach(function (el) { revealIO.observe(el); });

  // Safety net: anything in view that somehow was not revealed gets shown.
  function safetyReveal() {
    revealEls.forEach(function (el) { if (inView(el, 1)) reveal(el, 0); });
  }
  window.addEventListener('scroll', safetyReveal, { passive: true });
  window.setInterval(safetyReveal, 4000);

  /* ---------- 4) count-up (real numbers already on the page) ---------- */
  var countHosts = [];
  document.querySelectorAll('.trust, .google-score, .biz-stats b').forEach(function (el) {
    countHosts.push(el);
  });
  var counters = [];
  countHosts.forEach(function (host) {
    var walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      var text = node.nodeValue;
      var re = /(\d+(?:\.\d+)?)(\+)?/g;
      if (!re.test(text)) return;
      re.lastIndex = 0;
      var frag = document.createDocumentFragment();
      var last = 0, m;
      while ((m = re.exec(text)) !== null) {
        frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        var span = document.createElement('span');
        span.className = 'jazz-count';
        span.setAttribute('data-jazz-target', m[1]);
        span.setAttribute('data-jazz-suffix', m[2] || '');
        span.setAttribute('data-jazz-original', m[0]);
        span.textContent = m[0]; // exact original until animation starts
        frag.appendChild(span);
        counters.push(span);
        last = m.index + m[0].length;
      }
      frag.appendChild(document.createTextNode(text.slice(last)));
      node.parentNode.replaceChild(frag, node);
    });
  });

  function runCounter(span) {
    if (span.getAttribute('data-jazz-done')) return;
    span.setAttribute('data-jazz-done', '1');
    var target = parseFloat(span.getAttribute('data-jazz-target'));
    var suffix = span.getAttribute('data-jazz-suffix') || '';
    var original = span.getAttribute('data-jazz-original');
    var decimals = (span.getAttribute('data-jazz-target').split('.')[1] || '').length;
    var dur = 1200, start = null;
    function frame(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      if (p >= 1) { span.textContent = original; return; }
      span.textContent = (target * eased).toFixed(decimals) + suffix;
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  var countIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) { runCounter(entry.target); countIO.unobserve(entry.target); }
    });
  }, { threshold: 0.4 });
  counters.forEach(function (span) { countIO.observe(span); });
  window.SiteJazz.counters = counters.length;


  /* ---------- 8) liquid stars on reviews (mouse only) ---------- */
  var liquidRows = 0;
  if (finePointer.matches) {
    var svgNS = 'http://www.w3.org/2000/svg';
    var liquidSeq = 0;
    function setupStars(row) {
      if (row.__jazzLiquid) return;
      var icons = row.querySelectorAll('svg.icon');
      if (!icons.length) return;
      row.__jazzLiquid = true;
      row.classList.add('jazz-stars');
      var clips = [];
      icons.forEach(function (icon) {
        var wrap = document.createElement('span');
        wrap.className = 'jazz-star';
        wrap.setAttribute('aria-hidden', 'true');
        icon.parentNode.insertBefore(wrap, icon);
        wrap.appendChild(icon);
        var fill = icon.cloneNode(true);
        fill.classList.add('jazz-star-fill');
        fill.setAttribute('aria-hidden', 'true');
        fill.setAttribute('focusable', 'false');
        var id = 'jazz-liquid-' + (++liquidSeq);
        var defs = document.createElementNS(svgNS, 'defs');
        var clip = document.createElementNS(svgNS, 'clipPath');
        clip.setAttribute('id', id);
        var wave = document.createElementNS(svgNS, 'path');
        wave.setAttribute('d', 'M0 26 L24 26 L24 26 L0 26 Z');
        clip.appendChild(wave);
        defs.appendChild(clip);
        fill.appendChild(defs);
        var shape = fill.querySelector('path');
        if (shape) shape.setAttribute('clip-path', 'url(#' + id + ')');
        wrap.appendChild(fill);
        clips.push(wave);
      });
      liquidRows++;
      var progress = 0, target = 0, raf = null, lastTs = null;
      function paint(ts) {
        clips.forEach(function (wave, i) {
          var local = Math.max(0, Math.min(1, progress * 1.6 - i * 0.15));
          var eased = 1 - Math.pow(1 - local, 2);
          var y = 25 - eased * 27; // 25 (empty) -> -2 (full)
          var amp = Math.sin(local * Math.PI) * 1.7;
          var phase = Math.sin(ts / 130 + i * 1.3) * amp;
          wave.setAttribute('d',
            'M0 ' + (y + phase).toFixed(2) +
            ' Q6 ' + (y - amp + phase).toFixed(2) + ' 12 ' + (y - phase).toFixed(2) +
            ' T24 ' + (y + phase).toFixed(2) + ' L24 26 L0 26 Z');
        });
      }
      function frame(ts) {
        if (lastTs === null) lastTs = ts;
        var dt = Math.min(ts - lastTs, 50);
        lastTs = ts;
        var step = dt / 1400; // ~1.4s to fill, same to drain back
        progress += Math.max(-step, Math.min(step, target - progress));
        paint(ts);
        if (progress !== target) { raf = requestAnimationFrame(frame); return; }
        raf = null; lastTs = null;
        if (target === 0) row.classList.remove('jazz-liquid-on');
      }
      function kick() { if (!raf) { lastTs = null; raf = requestAnimationFrame(frame); } }
      row.addEventListener('mouseenter', function () {
        target = 1;
        row.classList.add('jazz-liquid-on');
        kick();
      });
      row.addEventListener('mouseleave', function () {
        target = 0;
        kick();
      });
    }
    document.querySelectorAll('.stars').forEach(setupStars);
    // The fixed review ticker is built by main.js after a fetch; catch its
    // star row when it appears so it gets the same gentle effect.
    if ('MutationObserver' in window) {
      var mo = new MutationObserver(function () {
        document.querySelectorAll('.review-ticker .stars').forEach(setupStars);
      });
      mo.observe(document.body, { childList: true });
      window.setTimeout(function () { mo.disconnect(); }, 15000);
    }
  }
  window.SiteJazz.liquidStarRows = function () { return liquidRows; };

  /* ---------- 3) card tilt + soft light (mouse only) ---------- */
  if (!finePointer.matches) return;
  var tiltSel = '.card,.why-card,.free-call-card,.cta-box,.home-preview';
  var MAX = 5; // degrees, less on very wide cards
  document.querySelectorAll(tiltSel).forEach(function (el) {
    if (el.closest('.site-header,.site-footer')) return;
    if (el.classList.contains('extra')) return;
    if (!visible(el)) return;
    if (window.getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.classList.add('jazz-tilt');
    var raf = null, tx = 0, ty = 0, cx = 0, cy = 0, hovering = false;
    function apply() {
      cx += (tx - cx) * 0.28;
      cy += (ty - cy) * 0.28;
      if (Math.abs(tx - cx) < (hovering ? 0.05 : 0.35) && Math.abs(ty - cy) < (hovering ? 0.05 : 0.35)) {
        cx = tx; cy = ty;
        if (!hovering && cx === 0 && cy === 0) { el.style.transform = ''; raf = null; return; }
      }
      el.style.transform = 'perspective(900px) rotateX(' + cy.toFixed(2) + 'deg) rotateY(' + cx.toFixed(2) + 'deg)';
      raf = requestAnimationFrame(apply);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(apply); }
    el.addEventListener('mousemove', function (e) {
      if (el.classList.contains('jazz-reveal') && !el.classList.contains('jazz-in')) return;
      var r = el.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width;
      var py = (e.clientY - r.top) / r.height;
      var max = r.width > 700 ? 2.5 : MAX;
      tx = (px - 0.5) * 2 * max;
      ty = (0.5 - py) * 2 * max;
      el.style.setProperty('--jazz-x', (px * 100).toFixed(1) + '%');
      el.style.setProperty('--jazz-y', (py * 100).toFixed(1) + '%');
      hovering = true;
      el.classList.add('jazz-lit');
      kick();
    });
    el.addEventListener('mouseleave', function () {
      hovering = false;
      tx = 0; ty = 0;
      el.classList.remove('jazz-lit');
      kick();
    });
  });
})();
