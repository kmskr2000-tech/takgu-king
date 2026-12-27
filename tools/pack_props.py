"""만화 속 물품을 proto/flat/props.png 한 장으로 묶는다. 전부 제미나이 원본이다.
사용: python3 tools/pack_props.py <원본 폴더(sheet-b, c, d .png 와 cut/물품.png)>
sheet 은 초록 바탕에 여섯 개씩 그린 장이라 도트 하나를 점 하나로 되돌리고 초록을 지운다. cut 은 이미 그렇게 오려 둔 것이다.
물품마다 색을 마흔여덟 안으로 줄인다. 자리표는 proto/flat/props.js 로 나온다."""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image

OUT, SRC = Path(__file__).parent.parent / 'proto/flat', Path(sys.argv[1])
# 원본: (도트 하나의 화소 수, 왼쪽 위부터의 이름. None 은 안 쓰는 칸)
SHEETS = {
    'sheet-b': (9, [None, None, 'leaf', None, None, None]),
    'sheet-c': (4.5, ['patch', None, None, None, None, None]),
    'sheet-d': (4.5, [None, 'mask', None, None, None, None]),
}
CUT = 'ship wreck world slab bricks broom relic cup report stack clock ball bucket pan meal hole'.split()


def dots(f, p):
    """도트 한가운데 화소들의 중간값을 뽑는다"""
    a = np.asarray(Image.open(f).convert('RGB')); H, W = (round(n / p) for n in a.shape[:2]); o = np.zeros((H, W, 4), 'uint8'); m = p * 0.3
    for y in range(H):
        for x in range(W):
            y0, x0 = int(y * p + m), int(x * p + m); c = a[y0:max(y0 + 1, int((y + 1) * p - m)), x0:max(x0 + 1, int((x + 1) * p - m))].reshape(-1, 3)
            o[y, x, :3] = np.median(c, 0); o[y, x, 3] = 255
    r, g, b = (o[..., i].astype(int) for i in range(3)); o[g > np.maximum(r, b) + 45] = 0
    return o


def clean(im, all_edge=False):
    """가장자리 점에 비친 초록을 테두리 색으로 바꾼다"""
    a = np.array(im.convert('RGBA')); on = np.pad(a[..., 3] > 0, 1); edge = on[1:-1, 1:-1] & ~(on[:-2, 1:-1] & on[2:, 1:-1] & on[1:-1, :-2] & on[1:-1, 2:]); top = np.maximum(a[..., 0], a[..., 2]); a[edge & (all_edge | (a[..., 1].astype(int) > top.astype(int) + 6)), :3] = (58, 37, 64)
    a[..., 3] = np.where(a[..., 3] > 127, 255, 0); return Image.fromarray(a)


def few(im, n=48):
    """색을 줄인다. 비치는 점은 그대로 둔다"""
    a = np.array(im); on = a[..., 3] > 0; line = Image.fromarray(a[on][None, :, :3]); a[on, :3] = np.asarray(line.quantize(n, Image.MEDIANCUT, kmeans=4, dither=0).convert('RGB'))[0]
    return Image.fromarray(a)


S = {}
for f, (p, names) in SHEETS.items():
    a = dots(SRC / f'{f}.png', p); H, W = a.shape[:2]
    for i, n in enumerate(names):
        if n: c = Image.fromarray(a[i // 3 * H // 2:(i // 3 + 1) * H // 2, i % 3 * W // 3:(i % 3 + 1) * W // 3]); S[n] = few(clean(c.crop(c.getbbox())))
for n in CUT: c = clean(Image.open(SRC / f'cut/{n}.png'), n == 'report'); S[n] = few(c.crop(c.getbbox()))
x = y = row = 0; at = {}; out = Image.new('RGBA', (360, 900))
for n, im in sorted(S.items(), key=lambda t: -t[1].height):
    if x + im.width > out.width: x, y, row = 0, y + row + 1, 0
    out.paste(im, (x, y)); at[n] = [x, y, im.width, im.height]; x += im.width + 1; row = max(row, im.height)
out.crop((0, 0, 360, y + row)).save(OUT / 'props.png', optimize=True)
(OUT / 'props.js').write_text(f'// 자동 생성(tools/pack_props.py). props.png 안의 자리 [x, y, 폭, 높이]\nexport const AT = {json.dumps(at)};\n')
print(at)
