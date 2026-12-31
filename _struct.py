#!/usr/bin/env python3
"""Structural sanity for a StudySaathi single-file build.
Usage: _struct.py <index.html>  — writes extracted app script to /tmp/_chk_app.js"""
import re, sys

p = sys.argv[1]
s = open(p, encoding='utf8', errors='replace').read()

bad = re.findall(r'<script[^>]*(?:src="https?://|/cdn-cgi/|rocket-loader|type="[0-9a-f-]+-text/javascript")', s)
if bad:
    print('[struct] FATAL: external/Cloudflare script artifacts:', bad[:3]); sys.exit(2)
if '<link rel="manifest"' not in s:
    print('[struct] FATAL: manifest link missing'); sys.exit(2)
scripts = re.findall(r'<script>(.*?)</script>', s, re.S)
if len(scripts) != 1:
    print('[struct] FATAL: expected exactly 1 inline <script>, got', len(scripts)); sys.exit(2)
if re.search(r'<link[^>]+href="https?://', s) or re.search(r'<script[^>]+src="', s):
    print('[struct] FATAL: external link/script present'); sys.exit(2)
open('/tmp/_chk_app.js', 'w', encoding='utf8').write(scripts[0])
emo = set(re.findall(r'[\U0001F000-\U0001FAFF]', s))
print(f'[struct] OK — single inline script ({len(scripts[0])} chars), no CDN/CF artifacts, manifest linked, raw emoji glyphs: {len(emo)}')
