/*
 * Psyduck (Muse, Dan's agent) — 2026-12-18
 * Who: Psyduck (Muse, Dan's agent). When: 2026-12-18. Live deploy approved by Dan 2026-12-18 ("Make it all live");
 *      code as tested, header updated for deploy only.
 * What: E1 account-saved progress + E2 settings/profile (level, goal).
 * Why: progress/settings lived only on the device; students lost them on a new phone.
 * How: NEW additive file. One new tab "Student progress" (Email | Key | Value | Updated at),
 *      one row per student+key, upserted under the script lock. State, not events, so it
 *      does not grow like "Daily challenge" rows would. Guest/unknown email: nothing is
 *      written, defaults are returned. Student-facing functions NEVER throw.
 * Relies on (from Code.gs / Daily.gs copies, 2026-12-06 — verify in editor at deploy):
 *      normEmail_(), findTab_(), val_(), TIMEZONE. Sign-in auth is untouched (Dan: fine as is).
 */

var PROGRESS_TAB = 'Student progress';
var PROGRESS_HEAD = ['Email', 'Key', 'Value', 'Updated at'];
var PROFILE_LEVELS = ['', 'Beginner', 'Elementary', 'Intermediate', 'Upper intermediate', 'Advanced'];
var PROGRESS_KEYS = { topicsDone: 1, position: 1, myWords: 1, level: 1, goal: 1 };

function progressSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(PROGRESS_TAB);
  if (!sh) {
    sh = ss.insertSheet(PROGRESS_TAB);
    sh.getRange(1, 1, 1, PROGRESS_HEAD.length).setValues([PROGRESS_HEAD]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.setColumnWidth(3, 420);
  }
  return sh;
}

// All key/value pairs for one student. Reads only this tab; small by design (<=5 rows/student).
function progressMap_(email) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PROGRESS_TAB);
  var out = {};
  if (!sh || sh.getLastRow() < 2) return out;
  sh.getRange(2, 1, sh.getLastRow() - 1, 3).getDisplayValues().forEach(function (r, i) {
    if (normEmail_(r[0]) !== email) return;
    try { out[String(r[1]).trim()] = { value: JSON.parse(r[2]), row: i + 2 }; }
    catch (e) { out[String(r[1]).trim()] = { value: String(r[2]), row: i + 2 }; }
  });
  return out;
}

function progressDefaults_() {
  return { topicsDone: [], position: null, myWords: { best: 0, lastPlayed: '', plays: 0 } };
}

function cleanProgress_(key, v) {
  if (key === 'topicsDone') {
    var seen = {}, list = [];
    (Array.isArray(v) ? v : []).forEach(function (t) {
      t = String(t || '').trim().slice(0, 80);
      if (t && !seen[t]) { seen[t] = 1; list.push(t); }
    });
    return list.slice(0, 500);
  }
  if (key === 'position') {
    if (!v || typeof v !== 'object') return null;
    return { topic: String(v.topic || '').slice(0, 80), at: String(v.at || '').slice(0, 40) };
  }
  if (key === 'myWords') {
    v = (v && typeof v === 'object') ? v : {};
    return {
      best: Math.max(0, Math.min(100000, Math.floor(Number(v.best) || 0))),
      lastPlayed: String(v.lastPlayed || '').slice(0, 40),
      plays: Math.max(0, Math.floor(Number(v.plays) || 0))
    };
  }
  return v;
}

// E1 read. Unknown/guest -> defaults + guest:true. Never throws.
function getProgress(email) {
  try {
    email = normEmail_(email);
    var t = email ? findTab_(function (s) { return s.email === email; }) : null;
    if (!t) { var g = progressDefaults_(); g.guest = true; return g; }
    var map = progressMap_(email), out = progressDefaults_();
    ['topicsDone', 'position', 'myWords'].forEach(function (k) {
      if (map[k]) out[k] = cleanProgress_(k, map[k].value);
    });
    out.guest = false;
    return out;
  } catch (e) {
    var d = progressDefaults_(); d.guest = false; d.error = 'unavailable'; return d;
  }
}

// E1 write. patch = {topicsDone?, position?, myWords?}; only given keys change (merge).
// myWords.best only ever goes up. Guest/unknown: writes nothing. Never throws.
function saveProgress(email, patch) {
  try {
    email = normEmail_(email);
    var t = email ? findTab_(function (s) { return s.email === email; }) : null;
    if (!t) { var g = progressDefaults_(); g.guest = true; g.saved = false; return g; }
    patch = (patch && typeof patch === 'object') ? patch : {};
    var lock = LockService.getScriptLock();
    lock.waitLock(15000);
    try {
      var sh = progressSheet_();
      var map = progressMap_(email);
      var now = Utilities.formatDate(new Date(), TIMEZONE, 'dd/MM/yyyy HH:mm');
      ['topicsDone', 'position', 'myWords'].forEach(function (k) {
        if (!Object.prototype.hasOwnProperty.call(patch, k)) return;
        var value = cleanProgress_(k, patch[k]);
        if (k === 'myWords' && map.myWords) {           // best score never drops
          var old = cleanProgress_('myWords', map.myWords.value);
          value.best = Math.max(old.best, value.best);
          value.plays = Math.max(old.plays, value.plays);
        }
        var row = map[k] ? map[k].row : sh.getLastRow() + 1;
        sh.getRange(row, 1, 1, 4).setNumberFormat('@')
          .setValues([[email, k, JSON.stringify(value), now]]);
        map[k] = { value: value, row: row };
      });
      SpreadsheetApp.flush();
    } finally { lock.releaseLock(); }
    var out = getProgress(email); out.saved = true; return out;
  } catch (e) {
    var d = progressDefaults_(); d.guest = false; d.saved = false; d.error = 'unavailable'; return d;
  }
}

// E2 read: name/email from the student tab (read-only), level/goal from Student progress.
function getProfile(email) {
  try {
    email = normEmail_(email);
    var t = email ? findTab_(function (s) { return s.email === email; }) : null;
    if (!t) return { guest: true, name: '', email: '', level: '', goal: '', levels: PROFILE_LEVELS.slice(1) };
    var map = progressMap_(email);
    return {
      guest: false,
      name: val_(t, 'name') || t.sheet.getName().trim(),
      email: email,
      level: map.level ? String(map.level.value || '') : '',
      goal: map.goal ? String(map.goal.value || '') : '',
      levels: PROFILE_LEVELS.slice(1)
    };
  } catch (e) {
    return { guest: false, name: '', email: normEmail_(email), level: '', goal: '', levels: PROFILE_LEVELS.slice(1), error: 'unavailable' };
  }
}

// E2 write: level (from PROFILE_LEVELS) + goal (free text, max 200 chars). Never throws.
function updateProfile(email, level, goal) {
  try {
    email = normEmail_(email);
    var t = email ? findTab_(function (s) { return s.email === email; }) : null;
    if (!t) return getProfile(email);
    level = String(level || '').trim();
    if (PROFILE_LEVELS.indexOf(level) < 0) level = '';
    goal = String(goal || '').trim().slice(0, 200);
    var lock = LockService.getScriptLock();
    lock.waitLock(15000);
    try {
      var sh = progressSheet_(), map = progressMap_(email);
      var now = Utilities.formatDate(new Date(), TIMEZONE, 'dd/MM/yyyy HH:mm');
      [['level', level], ['goal', goal]].forEach(function (kv) {
        var row = map[kv[0]] ? map[kv[0]].row : sh.getLastRow() + 1;
        sh.getRange(row, 1, 1, 4).setNumberFormat('@')
          .setValues([[email, kv[0], JSON.stringify(kv[1]), now]]);
        map[kv[0]] = { value: kv[1], row: row };
      });
      SpreadsheetApp.flush();
    } finally { lock.releaseLock(); }
    return getProfile(email);
  } catch (e) { return getProfile(email); }
}

// Editor test (run by hand, then delete the TEST rows it makes — see README cleanup).
function testProgressPsyduck() {
  var email = 'test-progress@example.com';
  Logger.log(JSON.stringify(saveProgress(email, { topicsDone: ['past simple'] }))); // guest: saved:false
  Logger.log(JSON.stringify(getProgress('')));                                       // guest defaults
  Logger.log(JSON.stringify(getProfile(email)));                                     // guest profile
}
