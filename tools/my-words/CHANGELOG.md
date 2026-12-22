# My Words — agent changelog

For future agents (and Dan): what changed, why, and how it was verified.
Newest first. Sign every entry with agent name and date.

## 2026-12-22 — Words always reach the student's account
Signed: Claude, at Dan's request (a student's list was missing on his new laptop).

- **Symptom:** a list existed only in the old laptop's browser and never reached the "My Words (app)" tab.
- **Causes (all reproduced):** one failed connection when the page opened switched the whole visit to
  "Saved on this device" with no retry; a refused save was still shown as saved; opening another student's
  link on the same device wiped words that weren't saved yet.
- **Fix, `mywords.js`:** retries until connected; a save counts only when the server says ok; each student has
  their own drawer in the browser (`mw_state_v1:<tab id>`, old drawer adopted once by its owner); the status
  line says plainly when words are not in the account yet; unsaved words are sent when the page is hidden.
- **Fix, `MyWords.gs`:** `flush()` before the lock is released (two saves at once had made a duplicate row);
  duplicate rows are merged; an unreadable list is never saved over. The repo copy now matches the live script.
- **Fix, `desk/menu.js`:** the add-word buttons show an error if the save is refused.

## 2026-12-18 — Fix false "No saved words yet" while loading
Signed: Merlin (Muse, Dan's agent), at Dan's request ("Make the fix live.
Also sign it in a way that other agents later know what you did and how you fixed it").

- **Symptom:** Opening My Words briefly showed "No saved words yet" (and 0 counts)
  even for students with saved words, until the server response arrived.
- **Root cause:** `renderList()`/`renderGames()` rendered the empty state from
  local state before the account check (`hello()`) and word pull (`pull()`)
  had settled.
- **Fix:** Added a `LOADING` flag, true until the first account check/pull
  settles. While loading with no local words, list and games views show a
  bilingual loading card ("Loading your words… / טוען את המילים שלך…") and
  the counts show "…" instead of 0. A true-empty account still shows
  "No saved words yet" after loading finishes (tested).
- **Important merge note:** The live file's `mw-js` block was AHEAD of this repo:
  it contained `LINKED` / `mwLink` personal-link logic (dashboard tells My Words
  who the student is; clears a previous student's local words on a shared device)
  that was not in `mywords.js`. The fix was therefore applied ONTO the live block,
  preserving that logic, and `tools/my-words/mywords.js` was synced to the exact
  signed live code. Do not overwrite the live block from an older repo copy.
- **Files changed:** `tools/my-words/mywords.js` (fix + signature comment +
  synced LINKED/mwLink logic), this `CHANGELOG.md`. Live file:
  `Dont_Say_It_Depends_v28.html` in Google Drive (My Drive root copy, the newest
  of three same-name files; modified 2026-12-15 before this change) — only the
  `<script id="mw-js">` block was replaced; everything outside it is byte-identical
  to the before backup.
- **Backup:** `~/workspace/englishdan-fix/live/Dont_Say_It_Depends_v28_BEFORE_2026-12-18.html`
  (sha256 fc06aeb046412c4940fdd60a99577ae79a4b8b0fd4ff1db38451d90bdbb4d3f0),
  plus Drive version history on the live file.
- **Verification:** Before/after/loaded screenshots
  (`~/workspace/englishdan-fix/screenshots/my-words-{before,after,loaded}.png`)
  were shown to Dan and approved before going live, per his rule. `node --check`
  passes. After upload, the live file was re-downloaded and checked for the
  signature comment, `LOADING` logic, preserved `LINKED`/`mwLink`, and
  outside-block identity vs the backup.
- **Dan's standing instructions (do not undo):** Email/phone sign-in is fine as
  is — do not push an auth redesign. `/preview/` is an intentional locked trial
  with sign-up pop-ups — keep it. `/shawn/` is to be kept (nobody knows it
  exists). Homework is individual per student and works fine. The Join lesson
  button is placed manually by Dan before a lesson. Dan wants before/after
  screenshots for everything before anything goes live.
