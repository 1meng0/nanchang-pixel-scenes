#!/usr/bin/env python3
"""把 dist/partN.js 里的 gzip+base64 场景数据还原成可读源码。

- part1..6  —— 16 景旧版分片（其中 part2 为内联 base64；part1/3/4/5/6 为
  XHR 加载器，会读取 dist/chunks/pN-k.b64，若这些块不在本地则跳过旧版）。
- part7..   —— 19 景增量分片（内联 window.NC_GZ2.push("...")，内容是：
  scenePaint 补丁 + 新 3 景 scene11/12/13 + crowd.js + sound.js + 分隔符 + tail.js）。

输出：
- dist/legacy16.bundle.js      旧版 16 景 bundle（需要旧块齐全）
- dist/delta19.js              19 景增量代码（补丁 + 新3景 + crowd + sound）
- dist/tail.js                 画廊外壳脚本（人群/音效开关、灯箱、放大镜）
- dist/nanchang-scenes.bundle.js  旧版 + 增量拼接（需要旧块齐全）
"""
import base64, gzip, os, re, sys

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dist = os.path.join(root, 'dist')
K = '/*@@TAIL@@*/'


def gunzip_b64(b64s):
    return gzip.decompress(base64.b64decode(b64s)).decode('utf-8')


MIRROR = 'https://raw.githubusercontent.com/1meng0/1meng0.github.io/main/nanchang-pixel-scenes/dist/'


def fetch_missing_parts():
    """19 景增量分片 part7..14 在主仓库里可能缺失：自动从镜像仓库（GitHub Pages）补齐。"""
    import urllib.request
    have = {int(re.search(r'\d+', f).group(0)) for f in os.listdir(dist) if re.fullmatch(r'part\d+\.js', f)}
    for n in range(7, 15):
        if n in have:
            continue
        try:
            data = urllib.request.urlopen(MIRROR + f'part{n}.js', timeout=15).read()
            open(os.path.join(dist, f'part{n}.js'), 'wb').write(data)
            print(f'[fetch] dist/part{n}.js ← 镜像仓库')
        except Exception as e:
            print(f'[warn] 无法获取 part{n}.js: {e}')


def main():
    fetch_missing_parts()
    legacy_b64, delta_b64 = '', ''
    part_files = [f for f in os.listdir(dist) if re.fullmatch(r'part\d+\.js', f)]
    part_files.sort(key=lambda f: int(re.search(r'\d+', f).group(0)))
    for f in part_files:
        s = open(os.path.join(dist, f), encoding='utf-8').read()
        m2 = re.search(r'NC_GZ2\.push\("([^"]+)"\)', s)
        m1 = re.search(r'NC_GZ\.push\("([^"]+)"\)', s)
        if m2:
            delta_b64 += m2.group(1)
        elif m1:
            legacy_b64 += m1.group(1)
        else:
            m = re.search(r"chunks/(p(\d+)-)'\+k\+'\.b64'", s)
            mn = re.search(r'n=(\d+)', s)
            if m and mn:
                prefix, idx, n = m.group(1), m.group(2), int(mn.group(1))
                chunks = [os.path.join(dist, 'chunks', f'{prefix}{k}.b64') for k in range(1, n + 1)]
                if all(os.path.exists(c) for c in chunks):
                    for c in chunks:
                        legacy_b64 += open(c, encoding='utf-8').read().strip()
                else:
                    print(f'[skip] {f}: 缺少 dist/chunks/{prefix}1..{n}.b64（旧版 16 景分片）')
            else:
                print(f'[skip] {f}: 未识别的分片格式')

    legacy = None
    if legacy_b64:
        legacy = gunzip_b64(legacy_b64)
        open(os.path.join(dist, 'legacy16.bundle.js'), 'w', encoding='utf-8').write(legacy)
        print('wrote dist/legacy16.bundle.js', len(legacy), 'chars')

    if delta_b64:
        # 修正 dist/part10.js 里 1 个字符的笔误（正确为 P，即 chr(80)；远端曾误为 chr(79)）
        delta_b64 = delta_b64.replace('u/u/' + chr(79) + 'ahyIf', 'u/u/' + chr(80) + 'ahyIf')
        delta_tail = gunzip_b64(delta_b64)
        ix = delta_tail.index(K)
        delta, tail = delta_tail[:ix], delta_tail[ix + len(K):]
        open(os.path.join(dist, 'delta19.js'), 'w', encoding='utf-8').write(delta)
        open(os.path.join(dist, 'tail.js'), 'w', encoding='utf-8').write(tail)
        print('wrote dist/delta19.js', len(delta), 'chars; dist/tail.js', len(tail), 'chars')
        if legacy is not None:
            out = os.path.join(dist, 'nanchang-scenes.bundle.js')
            open(out, 'w', encoding='utf-8').write(legacy + '\n' + delta)
            print('wrote dist/nanchang-scenes.bundle.js', len(legacy) + 1 + len(delta), 'chars')
        else:
            print('提示：旧版分片不全，未生成完整 bundle；可用增量 delta19.js（含新 3 景 / 人群 / 音效）。')
    else:
        print('未找到 NC_GZ2 增量分片（part7+）。')


if __name__ == '__main__':
    main()
