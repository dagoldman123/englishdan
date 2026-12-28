# Signed: Claude, for Dan Goldman, 28 Dec 2026.
# What: checks every menu and page link, and that the menu is the same on every page.
# How:  python tools/check-links.py   (GitHub also runs it after every publish)
import glob,os,re,sys
bad=[];menus={}
for f in glob.glob("**/*.html",recursive=True):
    if f.startswith(("desk","shawn","gta","preview","myboys","google")): continue
    t=open(f,encoding="utf8").read()
    nav=re.search(r'<nav class="tabs".*?</nav>',t,re.S)
    if nav: menus[f]=tuple(re.sub("<[^>]+>","",x) for x in re.findall(r"<a [^>]*>(.*?)</a>",nav.group(0),re.S))
    for h in re.findall(r'<a [^>]*?href="([^"]*)"',t):
        if h in ("","#"): bad.append(f+": empty link"); continue
        if h.startswith(("http","mailto:","tel:","#")): continue
        p=h.split("#")[0].split("?")[0]
        if not p: continue
        x=os.path.normpath(os.path.join("." if p.startswith("/") else os.path.dirname(f) or ".",p.lstrip("/")))
        if os.path.isdir(x): x=os.path.join(x,"index.html")
        if not os.path.exists(x): bad.append(f+": broken link "+h)
if len(set(menus.values()))>1: bad.append("Menu order differs between pages")
print("\n".join(bad) or "All links OK, menu identical on %d pages"%len(menus))
sys.exit(1 if bad else 0)
