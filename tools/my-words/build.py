#!/usr/bin/env python3
"""Adds My Words to a Let's Learn HTML file: build.py IN.html OUT.html"""
import sys, os
src = os.path.dirname(os.path.abspath(__file__))
inp, out = sys.argv[1], sys.argv[2]
s = open(inp, encoding='utf-8').read()
if 'id="mw-js"' in s:
    sys.exit('already has My Words: ' + inp)
gf = "/* ---------- routing: wrap the site's go() ---------- */"
if gf in s:
    s = s.replace(gf, "window.GF_DATA={U,L,LHE}; /* read by My Words */\n" + gf, 1)
else:
    print('note: Grammar Foundations hook not found')
ce = "window.CE_ROUTE=route;"
if ce in s:
    s = s.replace(ce, ce + "window.CE_DATA=CAREERS; /* read by My Words */", 1)
else:
    print('note: Career English hook not found')
css = open(os.path.join(src, 'mywords.css'), encoding='utf-8').read()
js = open(os.path.join(src, 'mywords.js'), encoding='utf-8').read()
block = '<style id="mw-css">\n' + css + '</style>\n<script id="mw-js">\n' + js + '</script>\n'
i = s.rfind('</body>')
s = s[:i] + block + s[i:]
open(out, 'w', encoding='utf-8').write(s)
print('wrote', out, len(s))
