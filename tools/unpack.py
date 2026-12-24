#!/usr/bin/env python3
"""把 dist/part1.js … part6.js 里的 gzip+base64 场景数据还原成可读的 bundle 源码。"""
import base64, gzip, os, re, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
parts = sorted(f for f in os.listdir(os.path.join(root, 'dist')) if re.fullmatch(r'part\d+\.js', f))
b64 = ''
for f in parts:
    s = open(os.path.join(root, 'dist', f), encoding='utf-8').read()
    m = re.search(r'push\("([^"]+)"\)', s)
    if not m:
        sys.exit('bad part: ' + f)
    b64 += m.group(1)
raw = gzip.decompress(base64.b64decode(b64))
out = os.path.join(root, 'dist', 'nanchang-scenes.bundle.js')
open(out, 'wb').write(raw)
print('wrote', out, len(raw), 'bytes')
