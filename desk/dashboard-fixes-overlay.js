/*
 * englishdan.com student dashboard — UI fixes overlay.
 * Live 2026-12-18: Dan approved "Make it all live" (route/homework excluded).
 * Update signed: Psyduck (Muse, Dan's agent) — 2026-12-19 (TEST ONLY copy,
 * not live until Dan approves screenshots and says go).
 * Sticky-visible2 fix, Psyduck (Muse, Dan's agent) — 2026-12-19.
 * Who: Psyduck. When: 2026-12-19. What: desk sticky still hidden live
 *       after sticky-visible fix (strap fix confirmed live, cache fine).
 * Why: busy check used isShown(.tc,.tw)||isShown(.pbar) — display/
 *       visibility/opacity only. Bundle keeps .pbar (and tour nodes)
 *       display:block offscreen/transformed, so busy was true forever,
 *       onDesk false, sticky never appended on desk (List still worked).
 * How: .pbar dropped from busy (sticky z35 sits below panels, panel
 *       covers it naturally); tour counts busy only when its rect has
 *       size>0 and intersects viewport + display/visibility/opacity.
 *       Route/homework untouched.
 * Sticky-visible fix, Psyduck 2026-12-19: Dan asked to see Follow Daniel
 *       sticky on guest desk; live portrait check showed it ONLY in List.
 *       Root cause: bundle keeps .lv in DOM always (display:none, opacity:0,
 *       .lv.on when list open) and renders .lv .col even in desk mode, so
 *       decorateSocial's `col` test was always true and sticky was appended
 *       inside hidden list. Fix: list counts only when .lv.on + visible;
 *       desk sticky pinned fixed bottom-right (safe-area), z-index 35,
 *       compact on mobile, hidden while tour/panel bar open so it never
 *       covers controls; list card unchanged. Route/homework untouched.
 * Strap/logo fix, Psyduck 2026-12-19: Dan: "the rectangle with the strap
 *       line is over my logo.... Fix that". Logo is the 3D wall plaque
 *       top-left (bundle pos x=-2.12,y=1.98); strap was DOM left:20px/
 *       top:82px (mobile full-width top:132px) over it. How: strap moved
 *       clear — centred top on wide screens, offset right of logo on
 *       medium, lowered below header rows on mobile; dark backing and
 *       readable sizes kept; Tour/Sign out/date/flags untouched.
 *       Route/homework untouched.
 * Icon update, Psyduck 2026-12-19: hand-drawn FB/IG approximations replaced
 *       with actual brand glyphs (Simple Icons official paths, CC0):
 *       Facebook white "f" cut out of #1877F2 circle; Instagram white
 *       camera glyph on official gradient rounded square
 *       (#833AB4 -> #FD1D1D -> #FCAF45). Why: Dan: "It's crucial you use
 *       the actual Facebook and Instagram icons". Sticky note, links,
 *       bilingual labels, new-tab behaviour and 52px size unchanged.
 *       Route/homework untouched.
 * Who: Psyduck. When: 2026-12-19. What: Facebook + Instagram links as a
 *       natural desk object — a small tilted sticky-note/photo frame pinned
 *       at the desk corner (alt: phone on desk, window.__dfxSocialVariant
 *       ="phone"), and a matching card at the end of list view.
 *       Bilingual "Follow Daniel / עקבו אחרי דניאל", opens new tab.
 * Why: Dan: "On my Students desk I want to integrate links to my Facebook
 *       and Instagram pages. Make it a natural add to the desk.. get creative."
 * How: overlay-only DOM decoration (decorateSocial), re-applied after
 *       bundle re-renders; inline SVG icons, no network, no bundle patch.
 *       Route/homework untouched.
 * Prior update (tour flags, Psyduck 2026-12-19): tour step 1 explains
 *       Israeli flag = Hebrew, UK flag = English, both languages.
 *
 * Signed: Psyduck (Muse, Dan's agent) — 2026-12-18
 * Who: Psyduck (Muse, Dan's agent). When: 2026-12-18.
 * What: A. List view readable (white titles, orange accents) + name /
 *       Profile & help / Sign out bar + labelled Desk/List toggle.
 *       B. 3D header: Sign out / Tour / date no longer overlap on mobile;
 *       Hebrew strap line gets a dark backing panel.
 *       C. HE/EN text labels on the flag toggle; remaining visible strings
 *       translated overlay-side in Hebrew mode; tour bilingual (EN added,
 *       Hebrew kept) with "tap" wording instead of mouse/hover.
 *       F. 12-13px text bumped, darker greys, prefers-reduced-motion,
 *       plain labels ("Start your engine" -> "Start practising",
 *       "Teachers" -> "Your teacher") where DOM-reachable.
 *       E. Profile/settings/help panel (name/email from __STUDENT_DATA__ /
 *       bridge when present; level/goal shown only if backend fields exist,
 *       else an honest "not set yet" placeholder — nothing is saved),
 *       clearer empty/error states where CSS-reachable.
 * Why overlay: desk/desk.js is a minified bundle with no source in the repo
 *       (same reason as desk/word-he.js). The host page loads one extra
 *       script; the bundle is not patched.
 * How: one injected <style id="dfx-style"> + a debounced MutationObserver
 *       that re-applies small DOM decorations after the bundle re-renders
 *       (list view innerHTML is rebuilt on every render, so decorations
 *       must be re-added). Every step is guarded: if an element is absent
 *       it is skipped, and all errors are swallowed — this file must never
 *       break the host page. No network calls. No data is written anywhere.
 * NOT touched: sign-in, /preview/, /shawn/, Join, homework, balance
 *       wording, reminders, Daily Challenge skip, email remembering,
 *       next lesson, sound, Let's Learn tab behaviour. (Sign out in list
 *       view only forwards to the host's existing sign-out, if present.)
 * Install (only after Dan approves screenshots): in the Apps Script host
 *       HTML, before </body> after the desk mount and word-he.js, add:
 *       <script src="https://englishdan.com/desk/dashboard-fixes-overlay.js"></script>
 * Rollback: remove that one script tag and redeploy. Nothing else changes.
 */
(function () {
  "use strict";
  try {
    if (window.__dfxInstalled) return;
    window.__dfxInstalled = true;
  } catch (e) { return; }

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function lang() {
    try {
      var el = document.querySelector("[data-dglang]");
      if (el && el.getAttribute("data-dglang")) return el.getAttribute("data-dglang") === "he" ? "he" : "en";
      if (window.localStorage && localStorage.getItem("dgLang") === "he") return "he";
      var lv = document.querySelector(".lv");
      if (lv && lv.getAttribute("dir") === "rtl") return "he";
    } catch (e) {}
    return "en";
  }
  function student() {
    var d = {};
    try { d = window.__STUDENT_DATA__ || {}; } catch (e) {}
    var email = String(d.email || "");
    if (!email) {
      try {
        var b = window.__desk && window.__desk.bridge;
        if (b && typeof b.email === "function") email = String(b.email() || "");
      } catch (e) {}
    }
    var goal = d.goal || d.goals || "";
    if (Array.isArray(goal)) goal = goal.join(", ");
    return {
      name: String(d.name || "").trim(),
      email: email.trim(),
      level: String(d.level || d.cefr || d.levelHe || "").trim(),
      goal: String(goal || "").trim()
    };
  }
  function hostSignOutButton() {
    var btns = document.querySelectorAll("button");
    for (var i = 0; i < btns.length; i++) {
      var t = (btns[i].textContent || "").trim();
      if ((t === "Sign out" || t === "יציאה") && !btns[i].closest(".dfx-listbar")) return btns[i];
    }
    return document.getElementById("signOut");
  }
  function canSignOut() {
    try {
      var b = window.__desk && window.__desk.bridge;
      if (b && typeof b.signOut === "function") return true;
    } catch (e) {}
    return !!hostSignOutButton();
  }
  function doSignOut() {
    try {
      var b = window.__desk && window.__desk.bridge;
      if (b && typeof b.signOut === "function") { b.signOut(); return; }
    } catch (e) {}
    try { var btn = hostSignOutButton(); if (btn) btn.click(); } catch (e) {}
  }

  /* ---------- C/F: string maps (exact visible text only) ---------- */
  /* English strings the bundle dictionary does not translate in HE mode
     (checked against repo desk.js, 2026-12-18), plus plain-label fixes. */
  var TO_HE = {
    "Let's Learn": "בואו נלמד",
    "Let’s Learn": "בואו נלמד",
    "WhatsApp": "וואטסאפ",
    "☆ Add to My Words": "☆ הוספה למילים שלי",
    "Add to My Words": "הוספה למילים שלי",
    "✓ Added to My Words": "✓ נוסף למילים שלי",
    "⭐ Practise in Let's Learn": "⭐ תרגול בבואו נלמד",
    "⭐ Practise in Let’s Learn": "⭐ תרגול בבואו נלמד",
    "📖 My word list": "📖 רשימת המילים שלי",
    "My word list": "רשימת המילים שלי",
    "My Words": "המילים שלי",
    "Join lesson, Let's Learn, WhatsApp, Email": "כניסה לשיעור, בואו נלמד, וואטסאפ, מייל",
    "Join lesson, Let’s Learn, WhatsApp, Email": "כניסה לשיעור, בואו נלמד, וואטסאפ, מייל",
    "Your screen · Join lesson, Let's Learn, WhatsApp, Email": "המסך שלכם · כניסה לשיעור, בואו נלמד, וואטסאפ, מייל",
    "Your lesson topics will show up here.": "נושאי השיעורים שלכם יופיעו כאן.",
    "Start your engine": "התחילו לתרגל",
    "Teachers": "המורה שלכם",
    "Tour": "סיור",
    /* Psyduck 2026-12-19: tour step 1 flag explanation (HE). Both the
       bundle mouse wording and the tap-fixed wording map to tap + flags. */
    "כאן נמצא כל מה שצריך לשיעורי האנגלית שלכם. כל חפץ על השולחן הוא כפתור: מעבירים עליו את העכבר כדי לראות מה הוא, ולוחצים כדי לפתוח. בטלפון אפשר גם להחליק את השולחן לצדדים.": "כאן נמצא כל מה שצריך לשיעורי האנגלית שלכם. כל חפץ על השולחן הוא כפתור: מקישים עליו כדי לפתוח אותו. בטלפון אפשר גם להחליק את השולחן לצדדים. 🇮🇱 מקישים על דגל ישראל לעברית. 🇬🇧 מקישים על דגל בריטניה לאנגלית.",
    "כאן נמצא כל מה שצריך לשיעורי האנגלית שלכם. כל חפץ על השולחן הוא כפתור: מקישים עליו כדי לפתוח אותו. בטלפון אפשר גם להחליק את השולחן לצדדים.": "כאן נמצא כל מה שצריך לשיעורי האנגלית שלכם. כל חפץ על השולחן הוא כפתור: מקישים עליו כדי לפתוח אותו. בטלפון אפשר גם להחליק את השולחן לצדדים. 🇮🇱 מקישים על דגל ישראל לעברית. 🇬🇧 מקישים על דגל בריטניה לאנגלית."
  };
  var TO_HE_PATTERNS = [
    [/^(\d+) of 100 stickers$/, function (m) { return m[1] + " מתוך 100 מדבקות"; }],
    [/^Last lesson: (.+)$/, function (m) { return "השיעור האחרון: " + m[1]; }],
    [/^(Good morning|Good afternoon|Good evening)(, .+)?$/, function (m) {
      var g = { "Good morning": "בוקר טוב", "Good afternoon": "צהריים טובים", "Good evening": "ערב טוב" }[m[1]];
      return g + (m[2] || "");
    }],
    [/^Daily challenge · (\d+) (day|days) in a row · done today ✓$/, function (m) {
      return "האתגר היומי · " + m[1] + " ימים ברצף · הושלם היום ✓";
    }],
    [/^Daily challenge · (\d+) (day|days) in a row · fix the mistakes$/, function (m) {
      return "האתגר היומי · " + m[1] + " ימים ברצף · מתקנים טעויות";
    }]
  ];
  /* Plain labels in English mode too (F). Tour Hebrew -> English (C):
     the bundle tour (wh array) is Hebrew-only; these are the same steps,
     with tap wording. Keys must match bundle text exactly. */
  var TO_EN = {
    "Start your engine": "Start practising",
    "Teachers": "Your teacher",
    "סיור": "Tour",
    "הבא": "Next",
    "הקודם": "Back",
    "סיום": "Finish",
    "דלגו על הסיור": "Skip the tour",
    "כן, בואו נתחיל": "Yes, let's start",
    "לא עכשיו": "Not now",
    "ברוכים הבאים לשולחן החדש!": "Welcome to your new desk!",
    "רוצים סיור קצר (פחות מדקה) שיראה איך הכול עובד?": "Want a short tour (under a minute) to see how everything works?",
    "אפשר לפתוח את הסיור שוב בכל רגע מהכפתור ״סיור״ למעלה.": "You can open the tour again any time from the \"Tour\" button at the top.",
    "השולחן שלכם 👋": "Your desk 👋",
    "כאן נמצא כל מה שצריך לשיעורי האנגלית שלכם. כל חפץ על השולחן הוא כפתור: מקישים עליו כדי לפתוח אותו. בטלפון אפשר גם להחליק את השולחן לצדדים.": "Everything for your English lessons is here. Every object on the desk is a button: tap it to open it. On a phone you can also swipe the desk sideways. 🇮🇱 Tap the Israeli flag for Hebrew. 🇬🇧 Tap the UK flag for English.",
    "המסך": "The screen",
    "הכפתורים הראשיים: Join lesson – כניסה לשיעור ב־Google Meet. Let’s Learn – תרגול באתר הלמידה. WhatsApp ו־Email Daniel – שליחת הודעה לדניאל.": "The main buttons: Join lesson — enter your Google Meet lesson. Let's Learn — practice on the learning site. WhatsApp and Email Daniel — send Daniel a message.",
    "כמה שיעורים נשארו": "Lessons left",
    "המסך מראה גם כמה שיעורים נשארו לכם בחבילה. כשנשארים מעט, תופיע אזהרה וכפתור לחידוש החבילה בוואטסאפ. שיעורי מתנה מופיעים כאן בכתום.": "The screen also shows how many lessons are left in your package. When few remain, a warning and a WhatsApp renewal button appear. Free lessons show here in orange.",
    "השיעור הבא": "Next lesson",
    "לוח השנה על הקיר מראה מתי השיעור הבא וכמה זמן נשאר עד אליו. לחיצה עליו מאפשרת להוסיף את השיעור ליומן שלכם.": "The wall calendar shows when your next lesson is and how long is left until it. Tap it to add the lesson to your calendar.",
    "המחברת": "The notebook",
    "נושא השיעור האחרון ושיעורי הבית. לחיצה פותחת את ״המסלול שלכם״: חמשת השיעורים האחרונים, כל אחד עם שיעורי הבית שלו.": "Your last lesson topic and homework. Tap to open \"Your route\": your last five lessons, each with its homework.",
    "מילת היום": "Word of the day",
    "מילה חדשה באנגלית כל יום ב־11:30, עם הסבר ומשפט לדוגמה. אפשר לשמור אותה ברשימה האישית שלכם – על זה בשלב הבא.": "A new English word every day at 11:30, with an explanation and an example sentence. You can save it to your personal list — more on that in the next step.",
    "הכפתורים של מילת היום": "Word-of-the-day buttons",
    "האתגר היומי": "Daily challenge",
    "כל יום ב־11:30 מחכה לכם טקסט קצר עם עד 6 טעויות ב־present simple וב־present progressive. לוחצים על מילה שגויה, כותבים את התיקון ובודקים. יש ניסיון אחד ביום, ו־15 ימים ברצף שווים מדבקה חדשה!": "Every day at 11:30 a short text waits for you with up to 6 mistakes in present simple and present progressive. Tap a wrong word, type the correction and check. One try a day, and 15 days in a row earns a new sticker!",
    "אלבום המדבקות": "Sticker book",
    "מקבלים מדבקה על כל חבילה ועל כל 15 אתגרים יומיים ברצף. כל 5 מדבקות = שיעור חינם! לחיצה על מדבקה מראה מה היא אומרת.": "You get a sticker for each package and for every 15 daily challenges in a row. Every 5 stickers = a free lesson! Tap a sticker to see what it means.",
    "קיצור דרך": "Shortcut",
    "הכפתור הזה בפינה פותח רשימה פשוטה של כל הפונקציות, בלי השולחן התלת־ממדי. נוח במיוחד בטלפון.": "This corner button opens a simple list of everything, without the 3D desk. Especially handy on a phone.",
    "זהו, אתם מוכנים! 🎉": "That's it, you're ready! 🎉",
    "רוצים לראות את הסיור שוב? לחצו על ״סיור״ בפינה למעלה. ועוד דבר קטן: דניאל אוהב לקפוץ לביקור על השולחן ולפעמים עושה שם קצת בלגן 😄 אם משהו נראה מוזר – זה כנראה הוא 😄": "Want to see the tour again? Tap \"Tour\" in the top corner. One more thing: Daniel likes to pop in for a visit on the desk and sometimes makes a bit of a mess 😄 If something looks odd — it's probably him 😄"
  };
  /* Hebrew tour step 1 in the bundle says "hover the mouse"; fix to tap.
     Substring replace, idempotent. Also the long word-buttons body is
     matched by prefix in translateText (it contains quotes/emoji). */
  var TAP_FIXES = [
    ["מעבירים עליו את העכבר כדי לראות מה הוא, ולוחצים כדי לפתוח", "מקישים עליו כדי לפתוח אותו"],
    ["hover your mouse over it", "tap it"],
    ["Hover your mouse", "Tap"],
    ["hover the mouse", "tap"]
  ];
  var WORD_BUTTONS_HE_PREFIX = "מתחת למילה יש 3 כפתורים";
  var WORD_BUTTONS_EN = "Under the word there are 3 buttons: \"☆ Add to My Words\" saves it to your personal list, \"📖 My word list\" opens all your saved words, and \"⭐ Practise in Let's Learn\" leads to games that practise them. At first the list is empty. This is how it will look after a few days:";

  function translateText(raw, he) {
    var t = raw.trim();
    if (!t) return null;
    var out = null;
    if (he) {
      if (TO_HE[t]) out = TO_HE[t];
      else {
        for (var i = 0; i < TO_HE_PATTERNS.length; i++) {
          var m = t.match(TO_HE_PATTERNS[i][0]);
          if (m) { out = TO_HE_PATTERNS[i][1](m); break; }
        }
      }
    } else {
      if (TO_EN[t]) out = TO_EN[t];
      else if (t.indexOf(WORD_BUTTONS_HE_PREFIX) === 0) out = WORD_BUTTONS_EN;
    }
    if (out == null) {
      var fixed = t;
      fixed = fixed.split("Start your engine").join(he ? "התחילו לתרגל" : "Start practising");
      TAP_FIXES.forEach(function (pair) { fixed = fixed.split(pair[0]).join(pair[1]); });
      if (fixed !== t) out = fixed;
    }
    if (out == null || out === t) return null;
    return raw.replace(t, out);
  }

  /* ---------- CSS (A, B, C labels, E states, F) ---------- */
  var CSS = [
    /* A: list view readable — force light titles even if an older bundle /
       host style paints them dark teal on navy. Orange accents kept. */
    ".lv{color:#fff!important}",
    ".lv h1,.lv .tt,.lv .left .t,.lv .left b{color:#fff!important}",
    ".lv .tt{font-size:17px}",
    ".lv .date,.lv .left .s,.lv li .ss{color:#d7e4ff!important;font-size:14.5px!important}",
    ".lv li button{background:rgba(255,255,255,.09)!important;border:1px solid rgba(232,127,37,.45)!important;color:#fff!important}",
    ".lv li button:hover,.lv li button:focus-visible{background:rgba(255,255,255,.15)!important;border-color:#e87f25!important}",
    ".lv li .ic{background:rgba(232,127,37,.28)!important}",
    ".lv li .ch{color:#f6a85a!important}",
    ".lv li .more{color:#eef3ff!important;font-size:15px!important}",
    ".lv .keep{color:#eef3ff!important;font-size:15px!important}",
    /* A/C: labelled language toggle (flag + EN / עברית text) */
    ".lv .lang{gap:8px!important;z-index:5}",
    ".lv .lang button{width:auto!important;height:38px!important;display:flex!important;align-items:center;gap:7px;padding:5px 12px!important;background:rgba(10,24,56,.65)!important;color:#fff!important;font:700 14px 'Segoe UI',Roboto,Arial,sans-serif;border-radius:999px!important}",
    ".lv .lang button svg{width:26px!important;height:16px!important;border-radius:3px;flex:none}",
    ".lv[dir=rtl] .lang{right:186px!important}",
    "@media (max-width:520px){.lv[dir=rtl] .lang{right:auto!important;left:18px!important}}",
    /* A: labelled Desk/List toggle (was icon only) */
    /* display:flex without !important so bundle inline display:none still wins */
    ".dtog{display:flex;align-items:center;justify-content:center;width:auto!important;min-width:46px;height:46px;padding:0 16px!important;border-radius:999px!important;color:#fff!important;font:700 14px 'Segoe UI',Roboto,Arial,sans-serif;gap:7px}",
    ".dtog .dfx-dtog-label{white-space:nowrap}",
    /* A/E: name + Profile & help + Sign out bar at top of list column */
    ".dfx-listbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 14px;padding:10px 12px;border-radius:16px;background:rgba(255,255,255,.09);border:1px solid rgba(232,127,37,.45);color:#fff;font:600 15px 'Segoe UI',Roboto,Arial,sans-serif}",
    ".dfx-listbar .dfx-name{font-weight:800;margin-inline-end:auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:46%}",
    ".dfx-listbar button{border:1px solid rgba(255,255,255,.35);background:rgba(10,24,56,.65);color:#fff;border-radius:999px;padding:8px 14px;font:700 14px inherit;cursor:pointer;min-height:40px}",
    ".dfx-listbar button:focus-visible,.lv .lang button:focus-visible,.dtog:focus-visible{outline:3px solid #f6b73c;outline-offset:2px}",
    /* B: strap backing panel (white Hebrew on pale wall was unreadable) */
    ".strap{background:rgba(10,24,56,.82)!important;border:1px solid rgba(255,255,255,.18);border-radius:16px;padding:12px 16px!important;backdrop-filter:blur(8px);text-shadow:none!important}",
    ".strap b{font-size:17px!important;color:#fff!important}",
    ".strap span{font-size:14.5px!important;color:#e6eeff!important}",
    ".strap .en{color:#f6a85a!important}",
    ".ntag{max-width:54vw}",
    ".ntag span{font-size:13.5px!important;color:rgba(215,228,255,.92)!important}",
    /* B2 (Psyduck 2026-12-19): strap clear of the 3D wall logo (top-left).
       Wide: centred at top, between date pill (left) and Tour/Sign out/
       Desk-List (right). Medium: right of logo, capped width so it stops
       before the right-hand controls. */
    "@media (min-width:1200px){",
    "  .strap{left:50%!important;right:auto!important;top:16px!important;transform:translateX(-50%);width:max-content;max-width:460px!important;text-align:center!important}",
    "}",
    "@media (min-width:900px) and (max-width:1199px){",
    "  .strap{left:252px!important;right:auto!important;top:82px!important;max-width:min(380px,calc(100vw - 640px))!important}",
    "}",
    /* B: mobile header stack — row 1: date pill + Desk/List;
       row 2: Tour + Sign out; strap below both AND below the wall logo
       (was top:132px, over the logo). Compact so it stays readable
       without covering more desk than needed. */
    "@media (max-width:899px){",
    "  .strap{top:208px!important;left:12px!important;right:12px!important;max-width:none!important;padding:10px 14px!important}",
    "  .strap b{font-size:15.5px!important}",
    "  .strap span{font-size:13.5px!important}",
    "  .tbtn{top:72px!important;right:128px!important;height:42px!important}",
    "  .dfx-signout{top:72px!important;right:18px!important}",
    "}",
    "@media (max-width:420px){.ntag{max-width:48vw}.ntag b{font-size:13px!important}}",
    /* F: bump 12-13px text, darken small greys on light panels */
    ".dc .kick{font-size:14px!important;color:#3f4a5a!important}",
    ".dc .streak span{font-size:14px!important}",
    ".dc .legend{font-size:14px!important}",
    ".dc li .tag{font-size:13.5px!important}",
    ".dc .hint{font-size:15px!important;color:#3f4a5a!important}",
    ".wp .pill{font-size:13.5px!important}",
    ".wp .hd{font-size:13.5px!important;color:#3f4a5a!important}",
    ".wp .ty{font-size:15px!important;color:#3f4a5a!important}",
    ".wp .ex{color:#33414e!important;font-size:16px}",
    ".tw small{font-size:14px!important;color:#4a5568!important}",
    ".tc .n{font-size:14px!important;color:#4a5568!important}",
    ".tc p,.tw p{font-size:16.5px}",
    /* E: empty/error states, CSS-reachable panels only */
    ".dc .err{background:#fdecea;border:1px solid #f3b8b3;border-radius:12px;padding:10px 12px;font-size:15px!important;color:#8a1d14!important}",
    ".dc .sub{color:#3f4a5a!important;font-size:15.5px}",
    /* F: reduced motion (DOM/CSS animation only; 3D camera is bundle-side) */
    "@media (prefers-reduced-motion: reduce){",
    "  .lv,.tc,.tw,.strap,.ntag,.dtog,.tbtn,.pbar,.dfx-panel{transition:none!important;animation:none!important}",
    "  .tring{animation:none!important}",
    "  .wp .bars i{animation:none!important}",
    "}",
    /* E: profile/settings/help panel */
    ".dfx-backdrop{position:fixed;inset:0;background:rgba(5,12,30,.55);z-index:90;display:grid;place-items:center;padding:16px}",
    ".dfx-panel{width:100%;max-width:440px;max-height:88vh;overflow:auto;background:#fffdf7;color:#14202c;border-radius:22px;padding:22px;font:16px/1.55 'Segoe UI',Roboto,Arial,sans-serif;box-shadow:0 24px 70px rgba(0,0,0,.45)}",
    ".dfx-panel h2{margin:0 36px 4px 0;font-size:23px;color:#0b1f4d}",
    ".dfx-panel[dir=rtl] h2{margin:0 0 4px 36px}",
    ".dfx-panel h3{margin:18px 0 6px;font-size:16px;color:#0b1f4d}",
    ".dfx-panel p{margin:6px 0;color:#33414e}",
    ".dfx-panel .dfx-row{display:flex;justify-content:space-between;gap:14px;padding:9px 0;border-bottom:1px solid #ece3cf}",
    ".dfx-panel .dfx-row b{color:#0b1f4d}",
    ".dfx-panel .dfx-muted{color:#5b6675}",
    ".dfx-panel .dfx-close{position:absolute;top:14px;inset-inline-end:14px;width:38px;height:38px;border-radius:50%;border:0;background:#eef1f6;color:#0b1f4d;font-size:18px;cursor:pointer}",
    ".dfx-panel-wrap{position:relative;width:100%;max-width:440px}",
    /* Social desk object (Psyduck 2026-12-19, test only): sticky-note frame
       pinned at desk corner; matching card in list view. Blue/orange theme,
       52px tap targets, never covers header/desk controls (bottom corner,
       above nothing interactive in bundle layout). */
    ".dfx-social{font:700 15px 'Segoe UI',Roboto,Arial,sans-serif;color:#0b1f4d}",
    ".dfx-social .dfx-soc-title{display:block;text-align:center;margin:0 0 8px;font-size:15px;font-weight:800}",
    ".dfx-social .dfx-soc-row{display:flex;gap:12px;justify-content:center}",
    ".dfx-social a{display:block;width:52px;height:52px;text-decoration:none;box-shadow:0 6px 16px rgba(0,0,0,.35);transition:transform .15s}",
    ".dfx-social a:hover,.dfx-social a:focus-visible{transform:translateY(-2px) scale(1.06);outline:3px solid #f6b73c;outline-offset:2px}",
    ".dfx-social a svg{width:52px;height:52px;display:block}",
    ".dfx-soc-fb{border-radius:50%}",
    ".dfx-soc-ig{border-radius:14px}",
    /* Desk: tilted sticky note with pin + tape shadow, bottom-left corner */
    ".dfx-social-desk{position:fixed!important;left:auto!important;right:max(14px,env(safe-area-inset-right))!important;bottom:calc(14px + env(safe-area-inset-bottom))!important;z-index:35!important;display:block!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important;width:148px;padding:20px 12px 14px;background:linear-gradient(160deg,#fff7d6,#ffe9a8);border-radius:4px 4px 18px 4px;transform:rotate(-3deg);box-shadow:0 14px 34px rgba(0,0,0,.45)}",
    ".dfx-social-desk::before{content:'';position:absolute;top:-9px;left:50%;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffb37a,#e87f25 70%);box-shadow:0 3px 6px rgba(0,0,0,.4)}",
    ".dfx-social-desk:hover{transform:rotate(-1deg)}",
    /* Alt variant: phone lying on desk corner */
    ".dfx-social-phone{position:fixed!important;right:max(14px,env(safe-area-inset-right))!important;bottom:calc(14px + env(safe-area-inset-bottom))!important;z-index:35!important;display:block!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important;width:132px;padding:16px 10px 12px;background:linear-gradient(165deg,#10285e,#0a1838);border:3px solid #233a6b;border-radius:24px;transform:rotate(5deg);box-shadow:0 16px 36px rgba(0,0,0,.5);color:#fff}",
    ".dfx-social-phone::before{content:'';position:absolute;top:6px;left:50%;width:44px;height:5px;margin-left:-22px;border-radius:3px;background:rgba(255,255,255,.35)}",
    ".dfx-social-phone .dfx-soc-title{color:#fff;margin-top:8px}",
    ".dfx-social-phone:hover{transform:rotate(2deg)}",
    /* List view: in-flow card, same sticky-note feel, end of column */
    ".dfx-social-list{margin:22px 0 4px;padding:18px 14px 16px;background:linear-gradient(160deg,#fff7d6,#ffe9a8);border-radius:4px 4px 18px 4px;transform:rotate(-1deg);box-shadow:0 10px 26px rgba(0,0,0,.35);position:relative}",
    ".dfx-social-list::before{content:'';position:absolute;top:-9px;left:50%;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffb37a,#e87f25 70%);box-shadow:0 3px 6px rgba(0,0,0,.4)}",
    "@media (max-width:640px){.dfx-social-desk{width:124px;padding:16px 8px 10px}.dfx-social-desk .dfx-soc-title{font-size:13.5px;margin-bottom:6px}.dfx-social-desk a,.dfx-social-desk a svg{width:46px;height:46px}.dfx-social-desk .dfx-soc-row{gap:10px}}",
    "@media (prefers-reduced-motion: reduce){.dfx-social,.dfx-social a{transition:none!important}.dfx-social-desk,.dfx-social-phone,.dfx-social-list{transform:none}}"
  ].join("\n");

  function ensureStyle() {
    if (document.getElementById("dfx-style")) return;
    var st = document.createElement("style");
    st.id = "dfx-style";
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ---------- E: profile / settings / help panel ---------- */
  var panelEl = null;
  function closePanel() { if (panelEl) { panelEl.remove(); panelEl = null; } }
  function openPanel() {
    closePanel();
    var he = lang() === "he";
    var s = student();
    var notSet = he ? "עוד לא הוגדר — אפשר לשאול את דניאל" : "Not set yet — ask Daniel";
    var rows = [
      [he ? "שם" : "Name", s.name || notSet],
      [he ? "מייל" : "Email", s.email || notSet],
      [he ? "רמה" : "Level", s.level || notSet],
      [he ? "מטרה" : "Goal", s.goal || notSet]
    ].map(function (r) {
      return '<div class="dfx-row"><span class="dfx-muted">' + esc(r[0]) + "</span><b>" + esc(r[1]) + "</b></div>";
    }).join("");
    var faq = he ? [
      ["איך נכנסים לשיעור?", "מקישים על Join lesson במסך או ברשימה, בזמן השיעור."],
      ["מהי מילת היום?", "מילה חדשה באנגלית כל יום ב־11:30. אפשר להציג תרגום לעברית ולשמור אותה למילים שלי."],
      ["רשימה או שולחן?", "הכפתור למעלה מחליף בין רשימה פשוטה לשולחן התלת־ממדי. אפשר לסמן ״לפתוח תמיד ברשימה הזאת״."],
      ["איך מחליפים שפה?", "הכפתורים EN / עברית למעלה ברשימה."],
      ["צריכים עזרה?", "שולחים לדניאל הודעה בוואטסאפ או במייל מהמסך, או נכנסים ל־englishdan.com."]
    ] : [
      ["How do I join my lesson?", "Tap Join lesson on the screen or in the list, at lesson time."],
      ["What is the word of the day?", "A new English word every day at 11:30. You can show the Hebrew translation and save it to My Words."],
      ["List or desk?", "The button at the top switches between the simple list and the 3D desk. You can tick \"Always open in this list\"."],
      ["How do I change language?", "Use the EN / עברית buttons at the top of the list."],
      ["Need help?", "Message Daniel on WhatsApp or by email from the screen, or visit englishdan.com."]
    ];
    var faqHtml = faq.map(function (f) {
      return "<h3>" + esc(f[0]) + "</h3><p>" + esc(f[1]) + "</p>";
    }).join("");

    panelEl = document.createElement("div");
    panelEl.className = "dfx-backdrop";
    panelEl.innerHTML =
      '<div class="dfx-panel-wrap"><section class="dfx-panel" role="dialog" aria-modal="true" dir="' + (he ? "rtl" : "ltr") +
      '" aria-label="' + (he ? "פרופיל ועזרה" : "Profile and help") + '">' +
      '<button type="button" class="dfx-close" aria-label="' + (he ? "סגירה" : "Close") + '">✕</button>' +
      "<h2>" + (he ? "הפרופיל שלי ועזרה" : "My profile & help") + "</h2>" +
      "<p>" + (he ? "הפרטים האלה מגיעים מהחשבון שלכם. לשינוי, דברו עם דניאל." :
                    "These details come from your account. To change them, talk to Daniel.") + "</p>" +
      rows + faqHtml + "</section></div>";
    panelEl.addEventListener("click", function (e) { if (e.target === panelEl) closePanel(); });
    panelEl.querySelector(".dfx-close").addEventListener("click", closePanel);
    ["pointerdown", "pointermove", "wheel"].forEach(function (t) {
      panelEl.addEventListener(t, function (e) { e.stopPropagation(); });
    });
    document.body.appendChild(panelEl);
    try { panelEl.querySelector(".dfx-close").focus(); } catch (e) {}
  }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closePanel(); });
  try { window.__dfxOpenHelp = openPanel; } catch (e) {}

  /* ---------- decorations (re-applied after bundle re-renders) ---------- */
  function decorateLangToggle() {
    document.querySelectorAll(".lv .lang button[data-l]").forEach(function (btn) {
      if (btn.querySelector(".dfx-lang-label")) return;
      var isHe = btn.getAttribute("data-l") === "he";
      var span = document.createElement("span");
      span.className = "dfx-lang-label";
      span.textContent = isHe ? "עברית" : "EN";
      if (isHe) span.setAttribute("lang", "he");
      btn.appendChild(span);
      btn.setAttribute("aria-label", isHe ? "עברית" : "English");
    });
  }
  function decorateDtog() {
    document.querySelectorAll(".dtog").forEach(function (btn) {
      var label = btn.getAttribute("aria-label") || btn.title || "";
      var existing = btn.querySelector(".dfx-dtog-label");
      if (!label) return;
      if (existing) { if (existing.textContent !== label) existing.textContent = label; return; }
      var span = document.createElement("span");
      span.className = "dfx-dtog-label";
      span.textContent = label;
      btn.appendChild(span);
      btn.style.display = btn.style.display; /* keep bundle show/hide as-is */
    });
  }
  function decorateSignOut() {
    var btn = hostSignOutButton();
    if (btn && btn.tagName === "BUTTON" && !btn.closest(".lv")) btn.classList.add("dfx-signout");
  }
  function decorateListBar() {
    var col = document.querySelector(".lv .col");
    if (!col || col.querySelector(".dfx-listbar")) return;
    var he = lang() === "he";
    var s = student();
    var bar = document.createElement("div");
    bar.className = "dfx-listbar";
    bar.innerHTML =
      '<span class="dfx-name">' + esc(s.name || (he ? "הדשבורד שלי" : "My dashboard")) + "</span>" +
      '<button type="button" class="dfx-help-btn">' + (he ? "פרופיל ועזרה" : "Profile & help") + "</button>" +
      (canSignOut() ? '<button type="button" class="dfx-signout-btn">' + (he ? "יציאה" : "Sign out") + "</button>" : "");
    bar.querySelector(".dfx-help-btn").addEventListener("click", function (e) { e.stopPropagation(); openPanel(); });
    var so = bar.querySelector(".dfx-signout-btn");
    if (so) so.addEventListener("click", function (e) { e.stopPropagation(); doSignOut(); });
    ["pointerdown", "pointermove", "wheel"].forEach(function (t) {
      bar.addEventListener(t, function (e) { e.stopPropagation(); });
    });
    col.insertBefore(bar, col.firstChild);
  }
  /* ---------- Social links desk object (Psyduck 2026-12-19) ---------- */
  var SOCIAL_FB = "https://www.facebook.com/100095093593953/";
  var SOCIAL_IG = "https://www.instagram.com/goldmansenglish.school/";
  /* Actual brand glyphs (Simple Icons official paths). FB: #1877F2 circle
     with white f cut out. IG: white glyph on official gradient square. */
  var ICON_FB = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#1877F2" d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z"/></svg>';
  var ICON_IG = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="dfx-ig-grad" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#FCAF45"/><stop offset=".45" stop-color="#FD1D1D"/><stop offset="1" stop-color="#833AB4"/></linearGradient></defs><rect width="24" height="24" rx="6.5" fill="url(#dfx-ig-grad)"/><path fill="#fff" transform="translate(3.6 3.6) scale(0.7)" d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 1 0 0-12.324zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405a1.441 1.441 0 1 1-2.88 0 1.44 1.44 0 0 1 2.88 0z"/></svg>';
  function socialHtml(he) {
    return '<span class="dfx-soc-title">' + (he ? "עקבו אחרי דניאל" : "Follow Daniel") + "</span>" +
      '<span class="dfx-soc-row">' +
      '<a class="dfx-soc-fb" href="' + SOCIAL_FB + '" target="_blank" rel="noopener noreferrer" aria-label="' +
        (he ? "דף הפייסבוק של בית הספר לאנגלית של גולדמן (נפתח בלשונית חדשה)" : "Goldman's English School on Facebook (opens in a new tab)") + '">' + ICON_FB + "</a>" +
      '<a class="dfx-soc-ig" href="' + SOCIAL_IG + '" target="_blank" rel="noopener noreferrer" aria-label="' +
        (he ? "אינסטגרם של בית הספר לאנגלית של גולדמן (נפתח בלשונית חדשה)" : "Goldman's English School on Instagram (opens in a new tab)") + '">' + ICON_IG + "</a>" +
      "</span>";
  }
  /* Psyduck 2026-12-19 sticky-visible2: truly on screen = display/
     visibility/opacity AND rect size>0 intersecting viewport. Bundle
     keeps .pbar/.tc/.tw display:block offscreen, so style-only checks
     lie. On error return false: never let a check hide the sticky. */
  function isOnScreen(el) {
    if (!el) return false;
    try {
      var cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" ||
          parseFloat(cs.opacity || "1") <= 0.05) return false;
      var r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 &&
        r.right > 0 && r.bottom > 0 &&
        r.left < window.innerWidth && r.top < window.innerHeight;
    } catch (e) { return false; }
  }
  function decorateSocial() {
    var he = lang() === "he";
    var langKey = he ? "he" : "en";
    /* Bundle keeps .lv in DOM in desk mode (display:none/opacity:0, .on only
       when list open) — presence of .col does NOT mean list is showing. */
    var lv = document.querySelector(".lv");
    var listOpen = !!(lv && lv.classList.contains("on") && getComputedStyle(lv).display !== "none"); /* no opacity test: .on fades in */
    var col = listOpen ? lv.querySelector(".col") : null;
    var deskEls = document.querySelector(".ntag, .strap, .tbtn");
    /* Hide desk sticky only while tour card is actually on screen, so it
       never covers Next/Skip. .pbar excluded (Psyduck 2026-12-19): bundle
       keeps it display:block offscreen; sticky z35 is below panels. */
    var busy = isOnScreen(document.querySelector(".tc")) ||
               isOnScreen(document.querySelector(".tw"));
    var onDesk = !col && deskEls && !busy;
    /* Remove stale object when view/language/variant changed. */
    var variant = "sticky";
    try { if (window.__dfxSocialVariant === "phone") variant = "phone"; } catch (e) {}
    var wantClass = col ? "dfx-social-list" : (variant === "phone" ? "dfx-social-phone" : "dfx-social-desk");
    document.querySelectorAll(".dfx-social").forEach(function (el) {
      if (!el.classList.contains(wantClass) || el.getAttribute("data-dfx-lang") !== langKey ||
          (col && !col.contains(el)) || (!col && !onDesk)) el.remove();
    });
    if (document.querySelector(".dfx-social")) return;
    if (!col && !onDesk) return; /* sign-in etc: no desk, no object */
    var box = document.createElement("nav");
    box.className = "dfx-social " + wantClass;
    box.setAttribute("data-dfx-lang", langKey);
    box.setAttribute("dir", he ? "rtl" : "ltr");
    box.setAttribute("aria-label", he ? "עקבו אחרי דניאל ברשתות החברתיות" : "Follow Daniel on social media");
    box.innerHTML = socialHtml(he);
    ["pointerdown", "pointermove", "wheel"].forEach(function (t) {
      box.addEventListener(t, function (e) { e.stopPropagation(); });
    });
    if (col) col.appendChild(box); else document.body.appendChild(box);
  }
  function translateDom() {
    var he = lang() === "he";
    var roots = document.querySelectorAll(".lv, .dc, .pbar, .tc, .tw, .tbtn, .ntag, .strap");
    roots.forEach(function (root) {
      var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode: function (node) {
          var p = node.parentElement;
          if (!p) return NodeFilter.FILTER_REJECT;
          /* Never touch learning content or our own bilingual UI. */
          if (p.closest(".wd, .mn, .ex, .dfx-listbar, .dfx-panel, .dfx-social, .dfx-lang-label, .dfx-dtog-label, script, style"))
            return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      var nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(function (node) {
        var out = translateText(node.nodeValue, he);
        if (out != null && out !== node.nodeValue) node.nodeValue = out;
      });
      /* Tour card direction follows language. */
      if (root.classList.contains("tc") || root.classList.contains("tw")) {
        var card = root.classList.contains("tw") ? root.querySelector(".card") : root;
        if (card) card.setAttribute("dir", he ? "rtl" : "ltr");
      }
    });
  }

  var scanning = false, timer = null;
  function scan() {
    if (scanning) return;
    scanning = true;
    try {
      ensureStyle();
      decorateLangToggle();
      decorateDtog();
      decorateSignOut();
      decorateListBar();
      decorateSocial();
      translateDom();
    } catch (e) { /* never break the host */ }
    scanning = false;
  }
  function schedule() {
    if (timer) return;
    timer = setTimeout(function () { timer = null; scan(); }, 60);
  }
  try {
    new MutationObserver(schedule).observe(document.documentElement, {
      childList: true, subtree: true, attributes: true,
      attributeFilter: ["style", "dir", "class", "data-dglang"]
    });
  } catch (e) {}
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", scan);
  scan();
})();
