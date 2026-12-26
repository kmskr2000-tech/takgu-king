#!/usr/bin/env python3
"""모나12 굵은체(OFL 1.1)를 납작한 도트 화면의 본문 글자(proto/font-text.js)로 굽는다.
사용: python3 tools/bake_proto_text.py <mona-font 저장소의 web/Mona12TextKR-Bold.woff2>   (pip install fonttools brotli pillow)
KS X 1001 한글 2,350자와 아스키, 그리고 proto/ 가 쓰는 글자를 모두 넣으므로 문구를 고칠 때마다 다시 구울 필요는 없다."""
import glob, json, os, sys, tempfile
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

PX = 12
proto = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../proto')
used = ''.join(open(f, encoding='utf8').read() for f in glob.glob(proto + '/*.js') if not os.path.basename(f).startswith('font'))
ks = [bytes([a, b]).decode('euc-kr') for a in range(0xB0, 0xC9) for b in range(0xA1, 0xFF)]
want = sorted({c for c in used if c > ' '} | {chr(i) for i in range(33, 127)} | set(ks))
font = TTFont(sys.argv[1]); font.flavor = None; cmap = font.getBestCmap(); upm = font['head'].unitsPerEm
with tempfile.TemporaryDirectory() as tmp:
    font.save(tmp + '/t.ttf'); face = ImageFont.truetype(tmp + '/t.ttf', PX); out = {}
    for c in want:
        if ord(c) not in cmap: print('없는 글자:', c); continue
        im = Image.new('1', (40, 40), 0); d = ImageDraw.Draw(im); d.fontmode = '1'; d.text((10, 24), c, font=face, fill=1, anchor='ls'); box = im.getbbox()
        if not box: continue
        x0, y0, x1, y1 = box  # font.js 와 같은 꼴: [너비, 가로, 세로, 왼쪽, 바닥, 줄마다 16진수 넷]
        rows = ''.join('%04X' % sum(1 << (15 - i) for i in range(x1 - x0) if im.getpixel((x0 + i, y))) for y in range(y0, y1))
        out[c] = [round(font['hmtx'][cmap[ord(c)]][0] * PX / upm), x1 - x0, y1 - y0, x0 - 10, 24 - y1, rows]
with open(proto + '/font-text.js', 'w', encoding='utf8') as f:
    f.write('// 자동 생성(tools/bake_proto_text.py). Mona12 Bold 를 점으로 옮긴 것, SIL OFL 1.1 — OFL-text.txt\nexport const TEXT = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(out), '자')
