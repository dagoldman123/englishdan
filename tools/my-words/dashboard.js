/* My Words on the student dashboard: buttons on the word of the day, and the student's word list.
   Pasted into Index.html (before </body>). Works on the 3D desk and on the plain dashboard. */
(function () {
  var link = null, who = "", words = {}, loaded = false, busy = false, asked = "";
  var KEY = function (w) { return String(w || "").toLowerCase().replace(/[’‘`]/g, "'").replace(/\s+/g, " ").trim(); };
  var esc = function (s) { var d = document.createElement("div"); d.textContent = s == null ? "" : s; return d.innerHTML.replace(/"/g, "&quot;"); };
  function run(fn) {
    var args = [].slice.call(arguments, 1);
    return new Promise(function (ok, no) {
      var r = google.script.run.withSuccessHandler(ok).withFailureHandler(no); r[fn].apply(r, args);
    });
  }
  var saved = function (k) { return !!(words[k] && !words[k].d); };
  var keys = function () { return Object.keys(words).filter(saved).sort(); };
  function take(r) { if (r && r.state) words = JSON.parse(r.state).words || {}; }

  // The Let's Learn button already carries the student's personal link. No button, no My Words.
  function learnBtn() { var a = document.getElementById("learnBtn"); return a && !a.hidden && /[?&]k=/.test(a.href) ? a : null; }
  function connect() {
    var a = learnBtn(), url = a ? a.href : "";
    if (url === asked) return;
    asked = url; link = null; who = ""; words = {}; loaded = false; close();
    if (!url) return paint();
    var s = (url.match(/[?&]s=([A-Za-z0-9]+)/) || [])[1], k = (url.match(/[?&]k=([A-Za-z0-9]+)/) || [])[1];
    run("mwLink", s, k).then(function (r) {
      if (url !== asked || !r || !r.ok) return;
      link = url; who = r.email;
      return run("mwLoad", who).then(function (r2) { if (url === asked) { take(r2); loaded = true; paint(); } });
    }).catch(function () { if (url === asked) asked = ""; });
  }
  function change(k, entry, msg) {
    if (busy || !who) return;
    busy = true; words[k] = entry; paint();
    var one = {}; one[k] = entry;
    run("mwSave", who, JSON.stringify({ words: one })).then(function (r) { busy = false; take(r); paint(); })
      .catch(function () { busy = false; delete words[k]; asked = ""; alert(msg || "השמירה לא הצליחה. נסו שוב."); });
  }

  function goLink(label, view, cls) {
    var a = document.createElement("a"), b = learnBtn();
    a.className = cls; a.textContent = label; a.href = link + "&mw=" + view; a.target = (b && b.target) || "_blank"; a.rel = "noopener";
    return a;
  }
  var CSS = ".mwd-bar{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}" +
    ".mwd-b{font:700 14px/1.2 inherit;font-family:inherit;padding:10px 14px;border-radius:999px;border:2px solid #1f6fb2;background:#fff;color:#14324f;cursor:pointer;text-decoration:none;display:inline-block}" +
    ".mwd-b.on{background:#ffd666;border-color:#e0a800}.mwd-b.go{background:#1f6fb2;color:#fff}";
  function style(root) {
    var box = root === document ? document.head : root;
    if (box.querySelector("#mwd-css")) return;
    var st = document.createElement("style"); st.id = "mwd-css"; st.textContent = CSS; box.appendChild(st);
  }

  // Every place the word of the day is shown: [container, word, type, meaning, example]
  function places() {
    var out = [], host = document.getElementById("deskHost"), root = host && host.shadowRoot;
    if (root) [].forEach.call(root.querySelectorAll("span"), function (sp) {
      if (sp.textContent !== "New word at 11:30") return;
      var box = sp.parentNode.parentNode, p = [].filter.call(box.children, function (c) { return c.tagName === "P"; });
      if (p.length >= 3) out.push({ root: root, box: box, w: p[0], type: p[1], meaning: p[2], ex: p[3] });
    });
    var c = document.querySelector("section.radio");
    if (c) out.push({ root: document, box: c, w: c.querySelector("#word"), type: c.querySelector("#wtype"), meaning: c.querySelector("#wmeaning"), ex: c.querySelector("#wexample") });
    return out;
  }
  function paint() {
    places().forEach(function (pl) {
      var bar = pl.box.querySelector(".mwd-bar"), w = pl.w ? pl.w.textContent.trim() : "";
      if (!loaded || !w || w === "Coming soon") { if (bar) bar.remove(); return; }
      var k = KEY(w), sig = [k, saved(k), keys().length, link].join("|");
      if (bar && bar.getAttribute("data-sig") === sig) return;
      if (!bar) { style(pl.root); bar = document.createElement("div"); bar.className = "mwd-bar"; pl.box.appendChild(bar); }
      bar.setAttribute("data-sig", sig); bar.textContent = ""; bar.dir = "rtl";
      var add = document.createElement("button"); add.type = "button"; add.className = "mwd-b" + (saved(k) ? " on" : "");
      add.textContent = saved(k) ? "★ במילים שלי" : "☆ הוספה למילים שלי";
      add.onclick = function (e) {
        e.stopPropagation();
        if (saved(k)) return;
        var now = Date.now(), text = function (el) { return el ? el.textContent.replace(/^[“"]|[”"]$/g, "").trim() : ""; };
        change(k, { w: w, u: now, at: now, d: 0, f: "", df: text(pl.meaning), m: { b: 0, ok: 0, no: 0 } });
      };
      var list = document.createElement("button"); list.type = "button"; list.className = "mwd-b";
      list.textContent = "📖 רשימת המילים שלי (" + keys().length + ")";
      list.onclick = function (e) { e.stopPropagation(); open(); };
      bar.appendChild(add); bar.appendChild(list); bar.appendChild(goLink("⭐ תרגול ב-Let's Learn", "games", "mwd-b go"));
    });
    if (document.getElementById("mwd-list")) draw();
  }

  function close() { var m = document.getElementById("mwd-list"); if (m) m.remove(); }
  function open() {
    style(document);
    var m = document.createElement("div"); m.id = "mwd-list";
    m.style.cssText = "position:fixed;inset:0;z-index:2147483000;background:rgba(10,20,35,.55);display:flex;align-items:center;justify-content:center;padding:14px";
    m.onclick = function (e) { if (e.target === m) close(); };
    close(); document.body.appendChild(m); draw();
  }
  function draw() {
    var m = document.getElementById("mwd-list"), list = keys();
    var sig = list.join("|") + "#" + link;
    if (m.getAttribute("data-sig") === sig) return; // only redraw when something changed, or taps get lost
    m.setAttribute("data-sig", sig);
    m.innerHTML = '<div role="dialog" aria-modal="true" dir="rtl" style="background:#fff;color:#14324f;border-radius:22px;width:100%;max-width:460px;max-height:86vh;overflow:auto;padding:20px;font-family:system-ui,Arial,sans-serif">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h2 style="margin:0;font-size:22px">⭐ המילים שלי (' + list.length + ')</h2><button type="button" class="mwd-b" data-x>סגירה</button></div>' +
      (list.length ? "" : '<p>עוד אין מילים שמורות. אפשר להתחיל מהמילה של היום.</p>') +
      list.map(function (k) {
        var o = words[k];
        return '<div style="display:flex;gap:10px;align-items:center;border-bottom:1px solid #e3ebf3;padding:10px 0"><div dir="ltr" style="flex:1;text-align:left"><b style="font-size:18px">' + esc(o.w) + '</b>' +
          (o.h ? ' <span dir="rtl" lang="he">' + esc(o.h) + "</span>" : "") + (o.df ? '<div style="font-size:13px;color:#5b6675">' + esc(o.df) + "</div>" : "") +
          '</div><button type="button" class="mwd-b" data-del="' + esc(k) + '" aria-label="הסרה">✕</button></div>';
      }).join("") + '<div class="mwd-bar" data-foot></div></div>';
    m.querySelector("[data-x]").onclick = close;
    var foot = m.querySelector("[data-foot]");
    foot.appendChild(goLink("📖 פתיחה ב-Let's Learn", "list", "mwd-b go"));
    foot.appendChild(goLink("🎮 משחקים", "games", "mwd-b"));
    [].forEach.call(m.querySelectorAll("[data-del]"), function (b) {
      b.onclick = function () { var k = b.getAttribute("data-del"); change(k, { w: words[k].w, d: 1, u: Date.now() }); };
    });
  }

  // The desk builds its panels as you open them, so keep an eye out.
  setInterval(function () { connect(); paint(); }, 600);
})();
