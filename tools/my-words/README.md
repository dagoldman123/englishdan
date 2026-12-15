# My Words (Let's Learn)

Source for the **My Words** tab in Let's Learn. The live app is one big HTML file in Google Drive
(`Dont_Say_It_Depends_v28.html`), served by the student dashboard's Apps Script; it is not in this repo.

- `mywords.js`, `mywords.css`: the tab itself. Adds "☆ Add to My Words" to every vocab card
  (In Class Work, 12 tenses, Grammar Foundations, English+, Career English, Shark Tank), six games
  (memory, connect to Hebrew, connect to a sentence, quick quiz, listen and spell, unscramble),
  mastery tracking, and a glossary of saved words sorted A–Z, by lesson or by topic.
- `build.py IN.html OUT.html`: injects the two files into a Let's Learn HTML file and exposes the
  Grammar Foundations and Career English data the word index needs.
- `MyWords.gs`: add to the dashboard Apps Script project, next to `Code.gs`. Saves each student's
  words in their account and gives the teacher a view of every student's words plus "assign words".
  Without it, words are kept on the student's device only.
- `mock-server.js`: test-only fake backend used to check `MyWords.gs` in a browser.

`preview/index.html` is built with `build.py` (device-only saving, since the preview has no backend).
