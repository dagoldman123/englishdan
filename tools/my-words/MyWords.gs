/*
 * My Words: the words each student saves in Let's Learn, kept in their account.
 *
 * Add this as a NEW file in the student dashboard's Apps Script project (the one with Code.gs):
 *   Files > + > Script > name it MyWords > paste this in > Save.
 * Then Deploy > Manage deployments > edit (pencil) > Version: New version > Deploy.
 * Nothing in Code.gs changes. It uses Code.gs's own helpers (normEmail_, findTab_, studentTabs_,
 * val_, teacherEmail_, requireTeacher_), so students sign in with the same email as on the
 * dashboard, and you use your usual teacher password to see and assign words.
 *
 * A student with no email is known by the phone number on their tab instead: the words are kept
 * under that number, and the page only ever gets a scrambled code for it, never the number.
 *
 * The words are stored on a hidden tab called "My Words (app)". Data starts in column G on
 * purpose, so the dashboard never mistakes that tab for a student's tab. Please don't edit it by hand.
 *
 * Run testMyWords() once from the editor to check everything is connected.
 */

var MW_TAB = 'My Words (app)';
var MW_COL = 7;            // column G: email | updated | word count | data...
var MW_CHUNK = 45000;      // a cell holds 50,000 characters, so long lists are split across cells
var MW_MAX = 600000;       // about 3,000 words: more than any student needs
var MW_KEEP_DELETED_DAYS = 120;

/* ---------- called from Let's Learn (students) ---------- */

// Who is this? Also tells the page that My Words is installed ({v:1}).
function mwHello(email) {
  email = mwNorm_(email);
  if (!email) return { v: 1, ok: false };
  var who = mwWho_(email);
  if (!who) return { v: 1, ok: false, error: 'unknown' };
  return { v: 1, ok: true, email: email, name: who.name, teacher: email === teacherEmail_() };
}

// Opened from the dashboard: the personal link already says who this is, so nothing is typed.
function mwLink(s, k) {
  s = String(s || ''); k = String(k || '');
  var email = '';
  if (s === 't') {
    if (k === learnKey_('teacher|' + teacherEmail_())) email = teacherEmail_();
  } else {
    var t = s && tabById_(s);
    if (t && k === learnKey_(s + '|' + t.email)) email = mwId_(t);
  }
  var r = mwHello(email);
  if (!r.ok) r.email = '';
  return r;
}

function mwLoad(email) {
  email = mwNorm_(email);
  var who = email && mwWho_(email);
  if (!who) return { ok: false, error: 'unknown' };
  if (who.old) mwAdopt_(who);
  return { ok: true, name: who.name, teacher: email === teacherEmail_(), state: JSON.stringify(mwRead_(who.key)) };
}

// The page sends its whole list; it is merged word by word (newest change wins), so two devices
// or a word you assigned in the meantime are never lost.
function mwSave(email, json) {
  email = mwNorm_(email);
  var who = email && mwWho_(email);
  if (!who) return { ok: false, error: 'unknown' };
  if (String(json || '').length > MW_MAX) throw new Error('TOO_BIG');
  var incoming = mwClean_(JSON.parse(json || '{}'));
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var merged = mwMerge_(mwRead_(who.key), incoming);
    mwWrite_(who.key, merged);
    return { ok: true, state: JSON.stringify(merged) };
  } finally {
    try { SpreadsheetApp.flush(); } finally { lock.releaseLock(); }   // finish writing before the next save may start
  }
}

/* ---------- called from Let's Learn (teacher, after the usual teacher sign-in) ---------- */

function mwTeacherStudents(token) {
  requireTeacher_(token);
  var all = mwAll_();
  return studentTabs_().map(function (t) {
    var id = mwId_(t), s = all[t.email || 'tel:' + mwPhone_(t)] || { words: {} }, c = mwCount_(s);
    return { email: id, name: val_(t, 'name') || t.sheet.getName().trim(), count: c.count, known: c.known, assigned: c.assigned };
  }).filter(function (x) { return x.email; }).sort(function (a, b) { return a.name.localeCompare(b.name); });
}

function mwTeacherGet(token, email) {
  requireTeacher_(token);
  var who = mwWho_(mwNorm_(email));
  if (!who) throw new Error('NOT_FOUND');
  return { state: JSON.stringify(mwRead_(who.key)) };
}

// items: JSON list of {k, w, h, f}. Words the student already has are left as they are.
function mwTeacherAssign(token, email, itemsJson) {
  requireTeacher_(token);
  var who = mwWho_(mwNorm_(email));
  if (!who) throw new Error('NOT_FOUND');
  var items = JSON.parse(itemsJson || '[]');
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var s = mwRead_(who.key), now = Date.now();
    items.slice(0, 300).forEach(function (it) {
      var k = mwKey_(it.k || it.w);
      if (!k) return;
      var old = s.words[k];
      if (old && !old.d) { old.a = 1; old.u = now; return; }
      s.words[k] = { w: String(it.w || k).slice(0, 80), h: String(it.h || '').slice(0, 120), f: String(it.f || '').slice(0, 40),
        a: 1, d: 0, at: now, u: now, m: { b: 0, ok: 0, no: 0 } };
    });
    mwWrite_(who.key, s);
    var c = mwCount_(s);
    return { state: JSON.stringify(s), count: c.count, assigned: c.assigned };
  } finally {
    try { SpreadsheetApp.flush(); } finally { lock.releaseLock(); }   // finish writing before the next save may start
  }
}

function mwTeacherRemove(token, email, key) {
  requireTeacher_(token);
  var who = mwWho_(mwNorm_(email));
  if (!who) throw new Error('NOT_FOUND');
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var s = mwRead_(who.key), k = mwKey_(key), o = s.words[k];
    if (o) s.words[k] = { w: o.w, d: 1, u: Date.now() };
    mwWrite_(who.key, s);
    return { state: JSON.stringify(s), count: mwCount_(s).count };
  } finally {
    try { SpreadsheetApp.flush(); } finally { lock.releaseLock(); }   // finish writing before the next save may start
  }
}

/* ---------- helpers ---------- */

// Who an id belongs to. id = the student's email, or the phone code for a student with no email.
// key = where their words are kept. old = a phone list left over from before they had an email.
function mwWho_(id) {
  if (!id) return null;
  if (id === teacherEmail_()) return { name: typeof TEACHER_NAME !== 'undefined' ? TEACHER_NAME : 'Teacher', key: id };   // so you can try it yourself
  var tabs = studentTabs_();
  for (var i = 0; i < tabs.length; i++) {
    var t = tabs[i];
    if (mwId_(t) !== id) continue;
    var phone = mwPhone_(t), old = '';
    // only when no one else has this number, so a family phone never mixes two students' words
    if (t.email && phone && tabs.filter(function (x) { return mwPhone_(x) === phone; }).length === 1) old = 'tel:' + phone;
    return { name: val_(t, 'name') || t.sheet.getName().trim(), key: t.email || 'tel:' + phone, old: old };
  }
  return null;
}

function mwPhone_(t) {
  var p = normPhone_(val_(t, 'phone'));
  return p.length >= 9 && p.length <= 11 ? p : '';
}

// Email if there is one, otherwise a code made from the phone number
function mwId_(t) {
  if (t.email) return t.email;
  var p = mwPhone_(t);
  return p ? 'ph-' + learnKey_('words|' + p).toLowerCase() : '';
}

function mwNorm_(id) {
  id = String(id || '').trim().toLowerCase();
  return /^ph-[a-z0-9]{10,}$/.test(id) ? id : normEmail_(id);
}

// A student who used their phone and now has an email keeps their words
function mwAdopt_(who) {
  if (!mwRow_(mwSheet_(), who.old)) return;
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var sh = mwSheet_();
    if (!mwRow_(sh, who.old)) return;
    mwWrite_(who.key, mwMerge_(mwRead_(who.key), mwRead_(who.old)));
    var row = mwRow_(sh, who.old);
    sh.getRange(row, MW_COL, 1, sh.getLastColumn() - MW_COL + 1).clearContent();
  } finally {
    try { SpreadsheetApp.flush(); } finally { lock.releaseLock(); }   // finish writing before the next save may start
  }
}

function mwKey_(w) { return String(w || '').toLowerCase().replace(/[‘’`]/g, "'").replace(/\s+/g, ' ').trim().slice(0, 80); }

function mwSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(MW_TAB);
  if (!sh) {
    sh = ss.insertSheet(MW_TAB);
    sh.getRange(1, MW_COL, 1, 4).setValues([['Email', 'Updated', 'Words', 'Data (do not edit)']]);
    sh.hideSheet();
  }
  return sh;
}

function mwRow_(sh, email) {
  var last = sh.getLastRow();
  if (last < 2) return 0;
  var v = sh.getRange(2, MW_COL, last - 1, 1).getValues();
  for (var i = 0; i < v.length; i++) if (String(v[i][0]).toLowerCase() === email) return i + 2;
  return 0;
}

// Every row of this student. There should be one, but two saves at the same moment once made a second.
function mwRows_(sh, email) {
  var last = sh.getLastRow(), out = [];
  if (last < 2) return out;
  sh.getRange(2, MW_COL, last - 1, 1).getValues().forEach(function (v, i) { if (String(v[0]).toLowerCase() === email) out.push(i + 2); });
  return out;
}

function mwRead_(email) {
  var sh = mwSheet_();
  return mwRows_(sh, email).reduce(function (s, row) { return mwMerge_(s, mwParseRow_(sh, row)); }, { words: {} });
}

function mwParseRow_(sh, row) {
  var lastCol = sh.getLastColumn();
  if (lastCol < MW_COL + 3) return { words: {} };
  var v = sh.getRange(row, MW_COL + 3, 1, lastCol - MW_COL - 2).getValues()[0];
  var json = v.map(function (c) { c = String(c || ''); return c.charAt(0) === '~' ? c.slice(1) : c; }).join('');
  if (!json) return { words: {} };
  var s = JSON.parse(json);   // if a list can't be read, stop here: carrying on would save over it
  return s && s.words ? s : { words: {} };
}

function mwAll_() {
  var sh = mwSheet_(), last = sh.getLastRow(), out = {};
  for (var r = 2; r <= last; r++) {
    var email = String(sh.getRange(r, MW_COL).getValue()).toLowerCase();
    if (email) try { out[email] = mwMerge_(out[email], mwParseRow_(sh, r)); } catch (e) {}
  }
  return out;
}

function mwWrite_(email, s) {
  var cut = Date.now() - MW_KEEP_DELETED_DAYS * 86400000;
  Object.keys(s.words).forEach(function (k) { var o = s.words[k]; if (o.d && (o.u || 0) < cut) delete s.words[k]; });
  var json = JSON.stringify(s), chunks = [];
  for (var i = 0; i < json.length; i += MW_CHUNK) chunks.push('~' + json.slice(i, i + MW_CHUNK));   // "~" keeps Sheets from reading a chunk as a formula or number
  if (!chunks.length) chunks.push('~');
  var sh = mwSheet_(), rows = mwRows_(sh, email), row = rows[0] || Math.max(2, sh.getLastRow() + 1);
  var lastCol = sh.getLastColumn();
  if (lastCol >= MW_COL + 3) sh.getRange(row, MW_COL + 3, 1, lastCol - MW_COL - 2).clearContent();
  var c = mwCount_(s);
  var cells = [email, new Date(), c.count].concat(chunks);
  var range = sh.getRange(row, MW_COL, 1, cells.length);
  range.setNumberFormat('@');
  range.setValues([cells]);
  sh.getRange(row, MW_COL + 1).setNumberFormat('yyyy-mm-dd hh:mm');
  sh.getRange(row, MW_COL + 2).setNumberFormat('0');
  rows.slice(1).forEach(function (r) { sh.getRange(r, MW_COL, 1, Math.max(lastCol, MW_COL + 3) - MW_COL + 1).clearContent(); });   // already merged into the first row
}

function mwMerge_(a, b) {
  var out = { words: {} };
  [a, b].forEach(function (s) {
    Object.keys((s && s.words) || {}).forEach(function (k) {
      var x = s.words[k], y = out.words[k];
      if (!y || (x.u || 0) > (y.u || 0)) out.words[k] = x;
    });
  });
  return out;
}

// Keeps only the fields the page uses, with sensible sizes
function mwClean_(s) {
  var out = { words: {} };
  Object.keys((s && s.words) || {}).slice(0, 4000).forEach(function (k) {
    var o = s.words[k] || {}, key = mwKey_(k);
    if (!key) return;
    if (o.d) { out.words[key] = { w: String(o.w || key).slice(0, 80), d: 1, u: Number(o.u) || 0 }; return; }
    var m = o.m || {};
    out.words[key] = {
      w: String(o.w || key).slice(0, 80), d: 0, u: Number(o.u) || 0, at: Number(o.at) || 0, f: String(o.f || '').slice(0, 40),
      a: o.a ? 1 : 0, m: { b: Math.max(0, Math.min(5, Number(m.b) || 0)), ok: Number(m.ok) || 0, no: Number(m.no) || 0, t: Number(m.t) || 0 }
    };
    if (o.h) out.words[key].h = String(o.h).slice(0, 120);
    if (o.df) out.words[key].df = String(o.df).slice(0, 200);
  });
  return out;
}

function mwCount_(s) {
  var c = { count: 0, known: 0, assigned: 0 };
  Object.keys(s.words).forEach(function (k) {
    var o = s.words[k];
    if (o.d) return;
    c.count++;
    if (o.m && o.m.b >= 4) c.known++;
    if (o.a) c.assigned++;
  });
  return c;
}

// Run from the editor: checks the helpers from Code.gs are there and the hidden tab can be written.
function testMyWords() {
  ['normEmail_', 'normPhone_', 'learnKey_', 'studentTabs_', 'val_', 'teacherEmail_', 'requireTeacher_'].forEach(function (f) {
    if (typeof globalThis[f] !== 'function') throw new Error('Code.gs is missing ' + f + '. Is MyWords in the same project as Code.gs?');
  });
  var me = teacherEmail_();
  var before = mwRead_(me);
  mwSave(me, JSON.stringify({ words: { test: { w: 'test', u: Date.now(), d: 0, m: { b: 0 } } } }));
  mwSave(me, JSON.stringify({ words: { test: { w: 'test', u: Date.now() + 1, d: 1 } } }));
  var seen = {}, shared = [], byPhone = [], none = [];
  studentTabs_().forEach(function (t) {
    var n = t.sheet.getName().trim(), id = mwId_(t);
    if (!id) return none.push(n);
    if (!t.email) byPhone.push(n);
    if (seen[id]) shared.push(seen[id] + ' + ' + n); else seen[id] = n;
  });
  Logger.log('My Words OK. Students found: ' + studentTabs_().length + '. Your test word was saved and removed.');
  Logger.log('Saved by phone number: ' + (byPhone.join(', ') || 'none') + '.');
  Logger.log('Sharing one list: ' + (shared.join(', ') || 'none') + '. No email or phone: ' + (none.join(', ') || 'none') + '.');
  return before;
}
