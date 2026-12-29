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
 *           stars settle back to normal full stars on mouse-leave,
 *        mobile 1) buttons squash and spring when tapped,
 *        mobile 3) review cards swipe sideways with dots (mobile only),
 *        mobile 8) a soft ripple spreads from the finger on tap,
 *        smoothness fix (Dan, 27 Dec 2026: "It isn't smooth enough" +
 *        dead white space in short review cards): no layout-property
 *        transitions, no backdrop blur on mobile, rAF-throttled scroll
 *        work with cached geometry, review cards fit their content.
 *        mobile 9) the header shrinks to logo + student button with a
 *           one-row scrolling nav on scroll (Dan: "Do 1, 3, 8 and 9",
 *           27 Dec 2026). No sticky bottom bar: Dan already has the
 *           floating WhatsApp button, which stays clear and tappable.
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

  window.SiteJazz = { version: '2026122706' };
  if (reducedMotion.matches || !hasIO) return; // content stays fully visible

  /* ---------- styles ---------- */
  var css = [
    '.jazz-reveal{opacity:0;transform:translateY(14px);transition:opacity .5s ease-out,transform .5s ease-out}',
    '.jazz-reveal.jazz-in{opacity:1;transform:none}',
    /* Signed: Claude, for Dan Goldman, 29 Dec 2026. What: no fade on phones.
       Why: white cards flashed while swiping. How: stay solid, keep the small rise. */
    '@media (hover:none),(max-width:767px){.jazz-reveal{opacity:1}}',
    '.jazz-tilt{position:relative;transform-style:preserve-3d}',
    '.jazz-tilt::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .25s ease;background:radial-gradient(420px circle at var(--jazz-x,50%) var(--jazz-y,50%),rgba(255,255,255,.22),rgba(255,255,255,0) 60%)}',
    '.jazz-tilt.jazz-lit::after{opacity:1}',
    '.jazz-count{font-variant-numeric:tabular-nums}',
    '.jazz-star{position:relative;display:inline-flex;line-height:0}',
    '.jazz-star>svg{display:block;transition:color .35s ease}',
    '.jazz-stars.jazz-liquid-on .jazz-star>svg:first-child{color:rgba(232, 128, 37,.16)}',
    '.jazz-star-fill{position:absolute;inset:0;color:#ffb400;pointer-events:none;filter:drop-shadow(0 0 3px rgba(245,166,35,.55))}',
    /* mobile 1+8: tap squash/spring + ripple */
    '.jazz-squash{transform:scale(.955)!important;transition:transform .1s ease-out!important}',
    '.jazz-spring{transition:transform .3s cubic-bezier(.34,1.8,.64,1)!important}',
    '.jazz-ripple{position:absolute;border-radius:50%;pointer-events:none;z-index:2;background:radial-gradient(circle,rgba(255,180,84,.55) 0%,rgba(232, 128, 37,.32) 55%,rgba(232, 128, 37,0) 72%);transform:translate(-50%,-50%) scale(0);opacity:1;animation:jazz-ripple .5s ease-out forwards;will-change:transform,opacity}',
    '@keyframes jazz-ripple{to{transform:translate(-50%,-50%) scale(1);opacity:0}}',
    '.jazz-ripple-clip{position:absolute;inset:0;border-radius:inherit;overflow:hidden;pointer-events:none;z-index:2}',
    /* review cards fit their content: no dead white space under short reviews */
    '.testimonials .reviews{align-items:flex-start}',
    /* mobile 3: swipeable review cards + dots (mobile only) */
    '.jazz-dots{display:none}',
    '@media (max-width:767px){',
    '#reviews.jazz-swipe{display:flex;flex-wrap:nowrap;justify-content:flex-start;align-items:flex-start;overflow-x:auto;scroll-snap-type:x proximity;gap:14px;padding:6px 2px 16px;scrollbar-width:none;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain}',
    '#reviews.jazz-swipe::-webkit-scrollbar{display:none}',
    '#reviews.jazz-swipe .review{flex:0 0 86%;width:auto;scroll-snap-align:start}',
    '.jazz-dots{display:flex;justify-content:center;align-items:center;gap:7px;margin-top:2px}',
    '.jazz-dots button{width:9px;height:9px;min-width:9px;margin:0 4px;padding:0;border:0;border-radius:999px;background:rgba(11,31,77,.22);cursor:pointer;transition:transform .25s ease}',
    '.jazz-dots button.jazz-dot-on{transform:scaleX(1.9);background:#e88025}',
    /* mobile 9: shrinking header, nav stays as one scrolling row */
    '.site-header{background:rgba(249,250,252,.97);-webkit-backdrop-filter:none;backdrop-filter:none}',
    '.review-ticker{-webkit-backdrop-filter:none;backdrop-filter:none}',
    'html.jazz-mini .site-header{top:0;box-shadow:0 10px 24px -16px rgba(0,0,0,.55)}',
    'html.jazz-mini .site-header .header-top,html.jazz-mini .site-header .tabs{animation:jazz-mini-in .28s ease-out}',
    '@keyframes jazz-mini-in{from{opacity:.35;transform:translateY(-6px)}to{opacity:1;transform:none}}',
    'html.jazz-mini .site-header .header-top{height:48px;padding-block:4px}',
    'html.jazz-mini .brand{gap:8px}',
    'html.jazz-mini .brand img{width:38px;height:38px}',
    'html.jazz-mini .brand-name{font-size:13px;max-width:118px}',
    'html.jazz-mini .header-top .btn-student{padding:7px 12px;font-size:14px}',
    'html.jazz-mini .site-header .tabs .container{flex-wrap:nowrap;overflow-x:auto;justify-content:flex-start;padding-block:5px;scrollbar-width:none;-webkit-overflow-scrolling:touch}',
    'html.jazz-mini .site-header .tabs .container::-webkit-scrollbar{display:none}',
    'html.jazz-mini .tabs a{flex:0 0 auto;padding:5px 10px;font-size:13px}',
    '}'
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
    if (el.closest('[data-scrolly]') || el.querySelector('[data-scrolly]')) return; // scrolly.js moves these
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
  var safetyRaf = null;
  function safetyReveal() {
    safetyRaf = null;
    for (var i = revealEls.length - 1; i >= 0; i--) {
      var el = revealEls[i];
      if (!el.classList.contains('jazz-reveal')) { revealEls.splice(i, 1); continue; }
      if (inView(el, 1)) reveal(el, 0);
    }
  }
  window.addEventListener('scroll', function () {
    if (!safetyRaf && revealEls.length) safetyRaf = requestAnimationFrame(safetyReveal);
  }, { passive: true });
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

  /* ---------- mobile 1+8) tap squash/spring + ripple ---------- */
  var tapSel = '[data-magnetic],button,.btn,.card,.why-card,.free-call-card,.tabs a,.wa-float,.brand,.footer-brand';
  var activeTap = null;
  function tapHost(target) {
    if (!target || !target.closest) return null;
    var host = target.closest(tapSel);
    if (!host) return null;
    if (host.disabled || host.getAttribute('aria-disabled') === 'true') return null;
    if (host.closest('.review-ticker')) return null; // full-width bar: no squash
    if (host.classList.contains('tiny-link')) return null;
    return host;
  }
  function endTap(cancelled) {
    if (!activeTap) return;
    var tap = activeTap;
    activeTap = null;
    tap.host.classList.remove('jazz-squash');
    if (cancelled) {
      if (tap.clip) tap.clip.remove();
      return;
    }
    tap.host.classList.add('jazz-spring');
    window.setTimeout(function () { tap.host.classList.remove('jazz-spring'); }, 320);
  }
  document.addEventListener('pointerdown', function (e) {
    if (e.button !== undefined && e.button !== 0) return;
    var host = tapHost(e.target);
    if (!host) return;
    endTap(true);
    /* Signed: Claude, for Dan Goldman, 29 Dec 2026. What: on touch screens the
       tap effect waits for a finished tap. Why: starting a swipe on a card made
       it shrink and flash. How: remember the finger, play on lift if it stayed put. */
    if (e.pointerType === 'touch') { waiting = { host: host, id: e.pointerId, x: e.clientX, y: e.clientY }; return; }
    press(host, e);
  }, { passive: true });
  var waiting = null;
  function press(host, e) {
    if (!host.__jazzPos) { host.__jazzPos = 1; if (window.getComputedStyle(host).position === 'static') host.style.position = 'relative'; }
    var r = host.getBoundingClientRect();
    var clip = document.createElement('span');
    clip.className = 'jazz-ripple-clip';
    clip.setAttribute('aria-hidden', 'true');
    var ripple = document.createElement('span');
    ripple.className = 'jazz-ripple';
    var size = Math.max(r.width, r.height) * 2.2;
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (e.clientX - r.left) + 'px';
    ripple.style.top = (e.clientY - r.top) + 'px';
    clip.appendChild(ripple);
    host.appendChild(clip);
    window.setTimeout(function () { clip.remove(); }, 600);
    host.classList.remove('jazz-spring');
    host.classList.add('jazz-squash');
    activeTap = { host: host, clip: clip, id: e.pointerId, x: e.clientX, y: e.clientY };
  }
  document.addEventListener('pointermove', function (e) {
    if (waiting && e.pointerId === waiting.id && Math.hypot(e.clientX - waiting.x, e.clientY - waiting.y) > 10) waiting = null;
    if (!activeTap || e.pointerId !== activeTap.id) return;
    if (Math.hypot(e.clientX - activeTap.x, e.clientY - activeTap.y) > 10) endTap(true);
  }, { passive: true });
  document.addEventListener('pointerup', function (e) {
    if (waiting && e.pointerId === waiting.id) {
      var host = waiting.host; waiting = null;
      press(host, e);
      window.setTimeout(function () { endTap(false); }, 110);
      return;
    }
    if (activeTap && e.pointerId === activeTap.id) endTap(false);
  }, { passive: true });
  document.addEventListener('pointercancel', function () { waiting = null; endTap(true); }, { passive: true });
  window.addEventListener('scroll', function () { waiting = null; if (activeTap) endTap(true); }, { passive: true });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var host = tapHost(e.target);
    if (!host || host !== e.target) return;
    host.classList.add('jazz-squash');
    window.setTimeout(function () {
      host.classList.remove('jazz-squash');
      host.classList.add('jazz-spring');
      window.setTimeout(function () { host.classList.remove('jazz-spring'); }, 320);
    }, 110);
  });
  window.SiteJazz.tap = function () { return !!activeTap; };

  /* ---------- mobile 9) shrinking header (mobile only) ---------- */
  var mobileMQ = window.matchMedia('(max-width: 767px)');
  var miniOn = false, miniRaf = null;
  function syncMini() {
    miniRaf = null;
    var y = window.scrollY || 0;
    var want = mobileMQ.matches && (miniOn ? y > 60 : y > 150);
    if (want !== miniOn) {
      miniOn = want;
      document.documentElement.classList.toggle('jazz-mini', miniOn);
    }
  }
  window.addEventListener('scroll', function () {
    if (!miniRaf) miniRaf = requestAnimationFrame(syncMini);
  }, { passive: true });
  if (mobileMQ.addEventListener) mobileMQ.addEventListener('change', syncMini);
  syncMini();
  window.SiteJazz.miniHeader = function () { return miniOn; };

  /* ---------- mobile 3) swipeable review cards + dots ---------- */
  var reviewsEl = document.getElementById('reviews');
  if (reviewsEl) {
    reviewsEl.classList.add('jazz-swipe');
    reviewsEl.setAttribute('tabindex', '0');
    reviewsEl.setAttribute('aria-label', 'ביקורות');
    var dots = document.createElement('div');
    dots.className = 'jazz-dots';
    dots.setAttribute('aria-hidden', 'false');
    reviewsEl.parentNode.insertBefore(dots, reviewsEl.nextSibling);
    var cachedCards = [], cachedStep = 0;
    function refreshCards() {
      cachedCards = Array.prototype.filter.call(
        reviewsEl.querySelectorAll('.review'),
        function (c) { return window.getComputedStyle(c).display !== 'none'; }
      );
      if (cachedCards.length > 1) {
        cachedStep = Math.abs(cachedCards[1].offsetLeft - cachedCards[0].offsetLeft) || 0;
      } else if (cachedCards.length === 1) {
        cachedStep = cachedCards[0].offsetWidth + 14;
      }
      if (dots.children.length !== cachedCards.length) {
        dots.innerHTML = '';
        cachedCards.forEach(function (card, i) {
          var b = document.createElement('button');
          b.type = 'button';
          b.setAttribute('aria-label', 'ביקורת ' + (i + 1));
          b.addEventListener('click', function () {
            card.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
          });
          dots.appendChild(b);
        });
      }
    }
    var lastDotIdx = -1;
    function paintDots() {
      if (!cachedCards.length) refreshCards();
      var idx = cachedStep
        ? Math.max(0, Math.min(cachedCards.length - 1, Math.round(Math.abs(reviewsEl.scrollLeft) / cachedStep)))
        : 0;
      if (idx === lastDotIdx && dots.children.length === cachedCards.length) return;
      lastDotIdx = idx;
      Array.prototype.forEach.call(dots.children, function (b, i) {
        b.classList.toggle('jazz-dot-on', i === idx);
        if (i === idx) b.setAttribute('aria-current', 'true');
        else b.removeAttribute('aria-current');
      });
      window.SiteJazz.reviewIndex = idx;
      window.SiteJazz.reviewCount = cachedCards.length;
    }
    var dotsRaf = null;
    reviewsEl.addEventListener('scroll', function () {
      if (!dotsRaf) dotsRaf = requestAnimationFrame(function () { dotsRaf = null; paintDots(); });
    }, { passive: true });
    window.addEventListener('resize', function () { refreshCards(); lastDotIdx = -1; paintDots(); });
    // Show-all toggle adds/removes the extra cards: rebuild the dots, and
    // when collapsing, return to the first card so nobody is left mid-row.
    if ('MutationObserver' in window) {
      new MutationObserver(function () {
        if (!reviewsEl.classList.contains('show-all')) reviewsEl.scrollLeft = 0;
        window.setTimeout(function () { refreshCards(); lastDotIdx = -1; paintDots(); }, 60);
      }).observe(reviewsEl, { attributes: true, attributeFilter: ['class'] });
    }
    refreshCards(); paintDots();
    window.setTimeout(function () { refreshCards(); lastDotIdx = -1; paintDots(); }, 400);
  }

  /* ---------- 3) card tilt + soft light (mouse only) ---------- */
  if (!finePointer.matches) return;
  var tiltSel = '.card,.why-card,.free-call-card,.cta-box,.home-preview';
  var MAX = 5; // degrees, less on very wide cards
  document.querySelectorAll(tiltSel).forEach(function (el) {
    if (el.closest('.site-header,.site-footer')) return;
    if (el.closest('[data-scrolly]')) return;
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
