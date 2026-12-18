/*
 * Psyduck (Muse, Dan's agent) — 2026-12-18
 * Who: Psyduck (Muse, Dan's agent). When: 2026-12-18. Live deploy approved by Dan 2026-12-18 ("Make it all live");
 *      code as tested, header updated for deploy only.
 * What: E3 teacher needs-attention list + E6 usage insight counts.
 * Why: Dan had to open every student card to spot inactivity / low balance / broken streaks,
 *      and had no simple view of which features students actually use.
 * How: NEW additive file, teacher-token only (requireTeacher_), computed from data that
 *      already exists: student tabs (lessonsLeft), "Daily challenge" rows, lesson-log dates.
 *      No new Sheet tab is required; adminWriteUsageSummary() optionally writes one.
 * Relies on (copies 2026-12-06 — verify in editor at deploy): requireTeacher_(), studentTabs_(),
 *      val_(), toInt_(), parseSchedule_(), dailyRows_(), dailyState_(), dayKey_(), addDays_(),
 *      isDayKey_(), readLogTail_() (RecentRows.gs, this pack), TIMEZONE.
 * Definitions (change the constants, not the logic):
 *      inactive  = no Daily-challenge row and no lesson-log date in the last 7 days
 *      low       = lessonsLeft <= 2 (0 = out of lessons, most urgent)
 *      ending    = lessonsLeft 1-2 with a weekly schedule: package runs out within ~2 weeks
 *      broken    = streak of 3+ ended 2-4 days ago and not restarted (skip days keep a streak)
 */

var ATTENTION_INACTIVE_DAYS = 7;
var ATTENTION_LOW_BALANCE = 2;
var ATTENTION_BROKEN_MIN_STREAK = 3;

// Last day (yyyy-MM-dd) this student did anything in Daily challenge, or ''.
function lastDailyDay_(email, rows) {
  var last = '';
  rows.forEach(function (r) {
    if (r.email === email && isDayKey_(r.day) && r.day > last) last = r.day;
  });
  return last;
}

// Lesson-log dates are display strings (dd/mm/yyyy in the copies). Best-effort parse.
function logDateKey_(s) {
  var m = String(s || '').trim().match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})$/);
  if (!m) return '';
  var y = Number(m[3]); if (y < 100) y += 2000;
  return y + '-' + (Number(m[2]) < 10 ? '0' : '') + Number(m[2]) + '-' + (Number(m[1]) < 10 ? '0' : '') + Number(m[1]);
}

function lastLessonDay_(sheet) {
  var last = '';
  readLogTail_(sheet, 60).rows.forEach(function (r) {
    var k = logDateKey_(r.values[0]);
    if (k && k > last) last = k;
  });
  return last;
}

// Streak that ended on `endDay` (done days, skip days bridge), 0 if that day wasn't done.
function streakEndingAt_(email, rows, endDay) {
  var done = {}, skip = {};
  rows.forEach(function (r) {
    if (r.email !== email || !isDayKey_(r.day)) return;
    if (r.what === 'done') done[r.day] = 1;
    else if (r.what === 'skip') skip[r.day] = 1;
  });
  if (!done[endDay]) return 0;
  var streak = 0, d = endDay;
  for (var guard = 0; guard < 1500 && (done[d] || skip[d]); guard++) {
    if (done[d]) streak++;
    d = addDays_(d, -1);
  }
  return streak;
}

function daysBetweenKeys_(a, b) {  // b - a in days, both yyyy-MM-dd
  return Math.round((keyDate_(b).getTime() - keyDate_(a).getTime()) / 86400000);
}

// E3. Returns [] when nobody needs attention (empty state — teacher view shows "All good").
function adminNeedsAttention(token) {
  requireTeacher_(token);
  var rows = dailyRows_(), today = dayKey_();
  var out = [];
  studentTabs_().forEach(function (t) {
    var name = val_(t, 'name') || t.sheet.getName().trim();
    var left = toInt_(val_(t, 'lessonsLeft'));
    var daily = dailyState_(t.email, rows, today);
    var lastDaily = lastDailyDay_(t.email, rows);
    var lastLesson = lastLessonDay_(t.sheet);
    var lastActive = lastDaily > lastLesson ? lastDaily : lastLesson;
    var reasons = [], score = 0;

    if (left === 0) { reasons.push({ kind: 'out', text: 'Out of lessons' }); score += 100; }
    else if (left <= ATTENTION_LOW_BALANCE) {
      reasons.push({ kind: 'low', text: left + (left === 1 ? ' lesson' : ' lessons') + ' left' });
      score += 60;
      var sched = parseSchedule_(val_(t, 'day'), val_(t, 'time'));
      if (sched.length) {
        var weeks = Math.ceil(left / sched.length);
        reasons.push({ kind: 'ending', text: 'Package ends in about ' + weeks + (weeks === 1 ? ' week' : ' weeks') });
        score += 20;
      }
    }

    if (!lastActive) {
      reasons.push({ kind: 'inactive', text: 'No activity recorded yet' }); score += 40;
    } else {
      var idle = daysBetweenKeys_(lastActive, today);
      if (idle >= ATTENTION_INACTIVE_DAYS) {
        reasons.push({ kind: 'inactive', text: 'No activity for ' + idle + ' days' });
        score += 30 + Math.min(30, idle);
      }
    }

    if (daily.streak === 0 && lastDaily) {
      var since = daysBetweenKeys_(lastDaily, today);
      if (since >= 2 && since <= 4) {
        var was = streakEndingAt_(t.email, rows, lastDaily);
        if (was >= ATTENTION_BROKEN_MIN_STREAK) {
          reasons.push({ kind: 'streak', text: 'Streak of ' + was + ' broken ' + since + ' days ago' });
          score += 25;
        }
      }
    }

    if (reasons.length) {
      out.push({
        id: t.sheet.getSheetId(), name: name, email: t.email, lessonsLeft: left,
        streak: daily.streak, lastActive: lastActive || '', reasons: reasons, score: score
      });
    }
  });
  return out.sort(function (a, b) { return b.score - a.score || a.name.localeCompare(b.name); });
}

// E6. Counts from "Daily challenge" only — no tracking added, nothing new recorded.
function adminUsage(token, days) {
  requireTeacher_(token);
  days = Math.max(1, Math.min(365, Math.floor(Number(days) || 28)));
  var today = dayKey_(), from = addDays_(today, -(days - 1));
  var weekFrom = addDays_(today, -6), prevFrom = addDays_(today, -13), prevTo = addDays_(today, -7);
  var byWhat = {}, activeWeek = {}, activePrev = {}, total = 0;
  dailyRows_().forEach(function (r) {
    if (!isDayKey_(r.day)) return;
    if (r.day >= weekFrom && r.day <= today && r.email) activeWeek[r.email] = 1;
    if (r.day >= prevFrom && r.day <= prevTo && r.email) activePrev[r.email] = 1;
    if (r.day < from || r.day > today) return;
    total++;
    var what = r.what || '(blank)';
    byWhat[what] = (byWhat[what] || 0) + 1;
  });
  return {
    days: days, from: from, to: today, totalRows: total,
    byWhat: Object.keys(byWhat).map(function (k) { return { what: k, count: byWhat[k] }; })
      .sort(function (a, b) { return b.count - a.count; }),
    activeThisWeek: Object.keys(activeWeek).length,
    activeLastWeek: Object.keys(activePrev).length
  };
}

// E6 optional: teacher-triggered snapshot into a "Usage summary" tab (spec in README).
// Never runs by itself. Safe to re-run: rewrites the tab's table.
function adminWriteUsageSummary(token, days) {
  var u = adminUsage(token, days);
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName('Usage summary') || ss.insertSheet('Usage summary');
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    sh.clearContents();
    var table = [['Usage summary', u.from + ' to ' + u.to],
                 ['Active students (last 7 days)', u.activeThisWeek],
                 ['Active students (7 days before)', u.activeLastWeek],
                 ['Rows in period', u.totalRows], ['', ''], ['What', 'Count']];
    u.byWhat.forEach(function (r) { table.push([r.what, r.count]); });
    table.push(['', ''], ['Written', Utilities.formatDate(new Date(), TIMEZONE, 'dd/MM/yyyy HH:mm')]);
    sh.getRange(1, 1, table.length, 2).setValues(table);
    sh.getRange(1, 1).setFontWeight('bold');
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  return u;
}
