/*
 * Psyduck (Muse, Dan's agent) — 2026-12-18
 * Who: Psyduck (Muse, Dan's agent). When: 2026-12-18. Live deploy approved by Dan 2026-12-18 ("Make it all live");
 *      code as tested, header updated for deploy only.
 * What: F2 sign-in reads the whole history -> bounded / light reads, same behaviour.
 * Why: publicView_ read every "Daily challenge" row (incl. the big Details JSON) and every
 *      lesson-log row on every sign-in/refresh. Fine today, slower every term.
 * How: NEW additive helpers + the small patches in PATCHES.md. Two exact-preserving tricks:
 *      1) dailyRowsLight_(): same rows, same fields, but the Details column (F) is read
 *         only for rows that need it (today's Done, unseen Sticker/Skip). dailyState_()
 *         only reads details for today's Done + today's Sticker; dailyAlerts_() only for
 *         unseen Sticker/Skip. Streaks and sticker counts stay exact for all history.
 *      2) readLogTail_(): finds the log header in the first 60 rows (same as readLog_),
 *         then reads only the last N log rows. Used ONLY where the tail is all that is
 *         shown (route/topics, attendance, last-lesson date). Teacher edit paths keep
 *         full readLog_() untouched.
 *      Optional hard cap dailyRowsTail_() is included but NOT patched in by default:
 *      a row cap can undercount old stickers once the tab outgrows it (see README).
 * Relies on (copies 2026-12-06 — verify in editor at deploy): DAILY_TAB, DAILY_HEAD,
 *      normEmail_(), key_(), dayKey_(). Assumes rows are appended in date order
 *      (addDaily_ appends; WordTranslation.gs addition does the same per Dan's report).
 */

// Same shape as dailyRows_(), Details fetched only where it is actually used.
function dailyRowsLight_(today) {
  today = today || dayKey_();
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(DAILY_TAB);
  if (!sh || sh.getLastRow() < 2) return [];
  var n = sh.getLastRow() - 1;
  var left = sh.getRange(2, 1, n, 5).getDisplayValues();    // Day..Score
  var right = sh.getRange(2, 7, n, 2).getDisplayValues();   // Teacher seen, Logged at
  var rows = left.map(function (r, i) {
    return { row: i + 2, day: String(r[0]).trim(), name: r[1], email: normEmail_(r[2]),
             what: key_(r[3]), score: r[4], details: '', seen: !!String(right[i][0]).trim(), at: right[i][1] };
  });
  rows.forEach(function (r) {
    var need = (r.day === today && (r.what === 'done' || r.what === 'sticker')) ||
               (!r.seen && (r.what === 'sticker' || r.what === 'skip'));
    if (need) r.details = String(sh.getRange(r.row, 6).getDisplayValue());
  });
  return rows;
}

// Optional bounded variant (NOT wired in by default — see README F2 warning).
function dailyRowsTail_(maxRows) {
  maxRows = Math.max(100, Math.floor(Number(maxRows) || 6000));
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(DAILY_TAB);
  if (!sh || sh.getLastRow() < 2) return [];
  var last = sh.getLastRow(), first = Math.max(2, last - maxRows + 1);
  return sh.getRange(first, 1, last - first + 1, DAILY_HEAD.length).getDisplayValues()
    .map(function (r, i) {
      return { row: first + i, day: String(r[0]).trim(), name: r[1], email: normEmail_(r[2]),
               what: key_(r[3]), score: r[4], details: r[5], seen: !!String(r[6]).trim(), at: r[7] };
    });
}

// readLog_() shape ({header, rows:[{row, values[5]}]}), last maxRows log rows only.
// maxRows=200 is far beyond the 5 topics shown, so current students see identical output
// unless their last 195 log rows all have a blank topic (then route shows fewer — README).
function readLogTail_(sheet, maxRows) {
  maxRows = Math.max(10, Math.floor(Number(maxRows) || 200));
  var last = sheet.getLastRow();
  if (last < 1) return { header: 0, rows: [] };
  var head = sheet.getRange(1, 1, Math.min(last, 60), 5).getDisplayValues();
  var header = -1;
  for (var r = 0; r < head.length; r++) {
    if (key_(head[r][2]) === 'topic' && key_(head[r][1]).indexOf('lesson') === 0) { header = r; break; }
  }
  if (header < 0) return { header: 0, rows: [] };
  var first = Math.max(header + 2, last - maxRows + 1);   // 1-based first data row to read
  if (first > last) return { header: header + 1, rows: [] };
  var v = sheet.getRange(first, 1, last - first + 1, 5).getDisplayValues();
  var rows = [];
  v.forEach(function (cells, i) {
    var values = cells.map(function (c) { return String(c); });
    if (values.some(function (c) { return c.trim(); })) rows.push({ row: first + i, values: values });
  });
  return { header: header + 1, rows: rows };
}
