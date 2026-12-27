# Signed: Claude, for Dan Goldman, 27 Dec 2026.
# What: refuses to pass while a legal page still has a blank or an unapproved suggestion.
# How:  run "python tools/check-before-live.py" in the site folder before publishing.
import glob, re, sys
left = 0
for f in glob.glob("**/*.html", recursive=True):
    t = open(f, encoding="utf8").read()
    for m in re.findall(r'<mark class="(?:ask|todo)">.*?</mark>', t):
        left += 1; print(f, m)
print("Ready" if not left else f"{left} blanks or suggestions left: do not publish")
sys.exit(1 if left else 0)
