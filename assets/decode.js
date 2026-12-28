/*
 * Signed: Claude, for Dan Goldman, 28 Dec 2026.
 * What: the text on the package cards "decodes" as it scrolls into view.
 * Why:  Dan asked for it.
 * How:  the real letters stay in place (hidden) and random letters are painted
 *       over them, so nothing jumps or rewraps. Hebrew scrambles with Hebrew,
 *       English with English, numbers with numbers. The original text is put
 *       back afterwards. Off for visitors who ask their device for less motion.
 */
(function () {
  'use strict';
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var SETS = [
    [/[\u05D0-\u05EA]/, 'אבגדהוזחטיכלמנסעפצקרשת'],
    [/[A-Z]/, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'],
    [/[a-z]/, 'abcdefghijklmnopqrstuvwxyz'],
    [/[0-9]/, '0123456789']
  ];
  function pool(ch) {
    for (var i = 0; i < SETS.length; i++) if (SETS[i][0].test(ch)) return SETS[i][1];
    return '';
  }
  function pick(s) { return s.charAt(Math.floor(Math.random() * s.length)); }

  var style = document.createElement('style');
  style.textContent =
    '.dc-c{position:relative}' +
    '.dc-c:not(.dc-done){-webkit-text-fill-color:transparent;text-decoration-color:currentColor}' +
    '.dc-c:not(.dc-done)::after{content:attr(data-g);position:absolute;left:50%;top:0;transform:translateX(-50%);-webkit-text-fill-color:currentColor;pointer-events:none}';
  document.head.appendChild(style);

  var targets = document.querySelectorAll(
    '.plan .ribbon, .plan h3, .plan h4, .plan .subtitle, .plan .tag, .plan .price > span, ' +
    '.plan .lessons, .plan .desc, .plan .gift-text > p, .plan .features li, .plan .group-options li > div > *, .plan .group-note p');

  /* swap each letter for a same-sized placeholder that shows a random one */
  function scramble(el) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [], chars = [], undo = [];
    while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      var wrap = document.createElement('span');
      Array.from(node.nodeValue).forEach(function (ch) {
        var set = pool(ch);
        if (!set) { wrap.appendChild(document.createTextNode(ch)); return; }
        var s = document.createElement('span');
        s.className = 'dc-c';
        s.textContent = ch;
        s.setAttribute('data-g', pick(set));
        wrap.appendChild(s);
        chars.push({ el: s, set: set });
      });
      node.parentNode.replaceChild(wrap, node);
      undo.push([wrap, node]);
    });
    return { chars: chars, restore: function () { undo.forEach(function (u) { if (u[0].parentNode) u[0].parentNode.replaceChild(u[1], u[0]); }); } };
  }

  function decode(job) {
    var n = job.chars.length, dur = Math.min(1500, 600 + n * 9), start = null, last = 0, done = 0;
    function frame(ts) {
      if (start === null) start = ts;
      var p = Math.min(1, (ts - start) / dur), upto = Math.floor(p * n);
      while (done < upto) job.chars[done++].el.classList.add('dc-done');
      if (ts - last > 45) {
        last = ts;
        for (var i = done; i < n; i++) job.chars[i].el.setAttribute('data-g', pick(job.chars[i].set));
      }
      if (p < 1) requestAnimationFrame(frame); else job.restore();
    }
    requestAnimationFrame(frame);
  }

  var jobs = new Map();
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      decode(jobs.get(e.target));
      jobs.delete(e.target);
    });
  }, { rootMargin: '0px 0px -10% 0px' });

  Array.prototype.forEach.call(targets, function (el) {
    jobs.set(el, scramble(el));
    io.observe(el);
  });

  /* printing shows the real words */
  window.addEventListener('beforeprint', function () { jobs.forEach(function (j, el) { io.unobserve(el); j.restore(); }); jobs.clear(); });
})();
