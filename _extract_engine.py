#!/usr/bin/env python3
"""SS3D engine span extract karta hai (const SS3D ... GURU/glue marker se pehle tak).
Usage: _extract_engine.py <index.html> <out.js>"""
import re, sys
s = re.sub(r'data:(?:image/png|font/woff2);base64,[A-Za-z0-9+/=]+', 'BLOB',
           open(sys.argv[1], encoding='utf8', errors='replace').read())
i = s.find('const SS3D')
if i < 0:
    print('[extract] FATAL: const SS3D not found'); sys.exit(2)
ends = [p for p in (s.find('/* == GURU', i), s.find('/* =====', i), s.find('/* == SKULLY', i)) if p > i]
if not ends:
    print('[extract] FATAL: engine end marker not found'); sys.exit(2)
j = min(ends)
open(sys.argv[2], 'w', encoding='utf8').write(s[i:j])
print(f'[extract] SS3D engine {j - i} chars -> {sys.argv[2]}')
