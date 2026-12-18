/*
 * Psyduck (Muse, Dan's agent) — 2026-12-18
 * Who: Psyduck (Muse, Dan's agent). When: 2026-12-18.
 * What: E4 attendance / no-show per lesson ONLY. Live deploy approved by Dan
 *      2026-12-18 ("Make it all live").
 * Why: the lesson log had no attended/cancelled/late record.
 * How: NEW additive file. Minimal Sheet change: ONE new column F "Attendance" on each
 *      student tab's lesson log (existing code writes columns A-E only, so nothing clashes;
 *      row deletes in adminSaveStudent already remove the whole row).
 * Policy (Dan, 2026-12-18): cancelled = NO REFUND. Marking a lesson 'cancelled' only
 *      records attendance; it does NOT change lessonsLeft or any balance.
 * Excluded by Dan: one existing dashboard section is left completely alone;
 *      nothing in this file reads or changes it (see EDITOR-STEPS.md).
 * Relies on (copies 2026-12-06 — verify in editor at deploy): requireTeacher_(), tabById_(),
 *      findTab_(), normEmail_(), readLog_(), readLogTail_() (RecentRows.gs, this pack).
 */

var ATTENDANCE_STATUSES = ['attended', 'cancelled', 'late'];
var ATTENDANCE_COL = 7;  // column G — F is existing Time column (Psyduck 2026-12-18, live check)

// E4 teacher write. status: 'attended' | 'cancelled' | 'late' | '' (clear).
// Cancelled = no refund (Dan): this never changes lessonsLeft/balance.
// row = the sheet row number from adminGetStudent's log (same numbering as adminSaveStudent).
function adminSetAttendance(token, id, row, status) {
  requireTeacher_(token);
  status = String(status || '').trim().toLowerCase();
  if (status && ATTENDANCE_STATUSES.indexOf(status) < 0) throw new Error('BAD_STATUS');
  row = Math.floor(Number(row));
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var t = tabById_(id);
    if (!t) throw new Error('NOT_FOUND');
    var log = readLog_(t.sheet);
    if (!log.header) throw new Error('NO_LOG');
    var isLogRow = log.rows.some(function (r) { return r.row === row; });
    if (!isLogRow) throw new Error('NOT_FOUND');
    var head = t.sheet.getRange(log.header, ATTENDANCE_COL);
    if (!String(head.getDisplayValue()).trim()) head.setValue('Attendance').setFontWeight('bold');
    var cell = t.sheet.getRange(row, ATTENDANCE_COL);
    if (status) cell.setValue(status); else cell.clearContent();
    SpreadsheetApp.flush();
    return { row: row, status: status };
  } finally { lock.releaseLock(); }
}

// E4 student read: last 20 lessons with attendance + counts. Never throws;
// no lessons yet -> {lessons: [], counts: all zero} (empty state).
function attendanceHistory(email) {
  var empty = { lessons: [], counts: { attended: 0, cancelled: 0, late: 0, unmarked: 0 } };
  try {
    email = normEmail_(email);
    var t = email ? findTab_(function (s) { return s.email === email; }) : null;
    if (!t) { empty.guest = true; return empty; }
    var log = readLogTail_(t.sheet, 200);
    if (!log.header || !log.rows.length) return empty;
    var first = log.rows[0].row, last = log.rows[log.rows.length - 1].row;
    var marks = t.sheet.getRange(first, ATTENDANCE_COL, last - first + 1, 1).getDisplayValues();
    var lessons = log.rows.map(function (r) {
      var s = String(marks[r.row - first][0] || '').trim().toLowerCase();
      return {
        date: String(r.values[0]).trim(), topic: String(r.values[2]).trim(),
        status: ATTENDANCE_STATUSES.indexOf(s) >= 0 ? s : ''
      };
    }).filter(function (l) { return l.date || l.topic; });
    lessons.forEach(function (l) {
      if (l.status) empty.counts[l.status]++; else empty.counts.unmarked++;
    });
    empty.lessons = lessons.slice(-20).reverse();  // newest first
    return empty;
  } catch (e) { empty.error = 'unavailable'; return empty; }
}
