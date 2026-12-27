/*!
 * Privacy choice - Goldman's English School (englishdan.com)
 *
 * Who:   Claude, for Dan Goldman
 * When:  27 December 2026
 * What:  Asks visitors before anything is counted. Until they say yes:
 *        no visit counter, no city lookup, no Metricool, no Spotify players.
 * Why:   Dan's legal audit of 27 Dec 2026: visitors were tracked without
 *        being told or asked.
 * How:   This file is the only thing that starts the visit counter,
 *        Metricool and Spotify. The choice is kept in this browser for
 *        12 months, and can be changed from the link at the bottom of
 *        every page. Saying no also deletes the old visitor numbers.
 */
(function () {
  'use strict';
  var me = document.currentScript;
  var root = me.getAttribute('data-root') || '';
  var KEY = 'ges_privacy', YEAR = 365 * 864e5;

  // Dan's own switch for his devices (?notrack / ?track) keeps working.
  try {
    if (/[?&]notrack\b/.test(location.search)) localStorage.setItem('dg_notrack', '1');
    if (/[?&]track\b/.test(location.search)) localStorage.removeItem('dg_notrack');
  } catch (e) {}

  var choice = null; // { count: true/false, spotify: true/false, t: time }
  try {
    var saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && Date.now() - saved.t < YEAR) choice = saved;
  } catch (e) {}

  function forget() {
    try { ['dg_vid', 'dg_fsid'].forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}
    try { ['dg_sid', 'dg_src', 'dg_geo2'].forEach(function (k) { sessionStorage.removeItem(k); }); } catch (e) {}
  }

  // The visit counter asks this before it saves or sends anything.
  window.gesMayCount = function () { return !!(choice && choice.count); };
  if (!window.gesMayCount()) forget();

  var counting = false;
  function startCounting() {
    if (counting) return;
    counting = true;
    var s = document.createElement('script');
    s.src = root + 'assets/visit-tracker.js?v=2026122790';
    document.head.appendChild(s);
    var hash = me.getAttribute('data-metricool'), pixel = me.getAttribute('data-metricool-pixel');
    if (hash) {
      var m = document.createElement('script');
      m.src = 'https://tracker.metricool.com/resources/be.js';
      m.onload = function () { if (window.beTracker) window.beTracker.t({ hash: hash }); };
      document.head.appendChild(m);
    } else if (pixel) {
      new Image().src = 'https://tracker.metricool.com/c3po.jpg?hash=' + pixel;
    }
  }

  function showPlayers() {
    document.querySelectorAll('.spotify-ask').forEach(function (el) { el.hidden = true; });
    document.querySelectorAll('iframe[data-spotify]').forEach(function (f) {
      if (!f.src) f.src = f.getAttribute('data-spotify');
      f.hidden = false;
    });
  }

  function apply() {
    if (!choice) return;
    if (choice.count) startCounting();
    if (choice.spotify) showPlayers();
  }

  function save(count, spotify) {
    var before = choice || {};
    choice = { count: !!count, spotify: !!spotify, t: Date.now() };
    try { localStorage.setItem(KEY, JSON.stringify(choice)); } catch (e) {}
    if (!choice.count) forget();
    close();
    // Taking back a yes: open the page again, so nothing keeps running.
    if ((before.count && !choice.count) || (before.spotify && !choice.spotify)) { location.reload(); return; }
    apply();
  }

  var box = null, opener = null;
  function close() {
    if (!box) return;
    box.remove(); box = null;
    document.documentElement.classList.remove('privacy-open');
    if (opener) { opener.focus(); opener = null; }
  }

  function open(withChoices, from) {
    if (box) box.remove();
    opener = from || null;
    box = document.createElement('section');
    box.className = 'privacy-box';
    box.setAttribute('aria-label', 'הגדרות פרטיות');
    var now = choice || {};
    box.innerHTML =
      '<div class="container privacy-in"><div class="privacy-text">' +
      '<b>אפשר לספור את הביקור שלכם?</b>' +
      '<p>נשמח לספור ביקורים, כולל עיר משוערת, ולהפעיל את נגני Spotify. שום דבר מזה לא יפעל בלי אישור שלכם. ' +
      '<a href="' + root + 'privacy/#cookies">פרטים</a></p>' +
      '<div class="privacy-choices"' + (withChoices ? '' : ' hidden') + '>' +
      '<label><input type="checkbox" id="pv-count"' + (now.count ? ' checked' : '') + '> ספירת ביקורים</label>' +
      '<label><input type="checkbox" id="pv-spotify"' + (now.spotify ? ' checked' : '') + '> נגני Spotify</label>' +
      '<button type="button" class="privacy-btn" data-do="save">שמירת הבחירה</button></div></div>' +
      '<div class="privacy-actions">' +
      '<button type="button" class="privacy-btn" data-do="yes">כן, אפשר</button>' +
      '<button type="button" class="privacy-btn" data-do="no">לא, תודה</button>' +
      '<button type="button" class="privacy-link" data-do="more" aria-expanded="' + (withChoices ? 'true' : 'false') + '">לבחירה</button>' +
      '</div></div>';
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-do]');
      if (!b) return;
      var what = b.getAttribute('data-do');
      if (what === 'yes') save(true, true);
      if (what === 'no') save(false, false);
      if (what === 'save') save(box.querySelector('#pv-count').checked, box.querySelector('#pv-spotify').checked);
      if (what === 'more') {
        var c = box.querySelector('.privacy-choices');
        c.hidden = !c.hidden;
        b.setAttribute('aria-expanded', c.hidden ? 'false' : 'true');
        size();
      }
    });
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape' && choice) close(); });
    document.body.appendChild(box);
    document.documentElement.classList.add('privacy-open');
    size();
    if (from) box.querySelector('#pv-count').focus();
  }
  function size() {
    if (box) document.documentElement.style.setProperty('--privacy-h', box.offsetHeight + 'px');
  }
  window.addEventListener('resize', size);

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-privacy-open]');
    if (b) { e.preventDefault(); open(true, b); }
    var s = e.target.closest('[data-spotify-yes]');
    if (s) save(choice && choice.count, true);
  });

  function ready() { apply(); if (!choice) open(false); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
