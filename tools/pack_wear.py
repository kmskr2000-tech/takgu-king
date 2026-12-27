"""상대에게 받는 모자와 탁구채를 proto/flat/wear.png 한 장으로 묶는다. 제미나이 원본이다.
사용: python3 tools/pack_wear.py <모자.png> <탁구채.png> <도트 하나의 화소 수>
초록 바탕에 가로 넷, 세로 셋으로 그린 장이다. 자리표는 proto/flat/wear.js 로 나온다."""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image

OUT, P = Path(__file__).parent.parent / 'proto/flat', float(sys.argv[3])
SHEETS = ['tie cap helmet scholar rider gat cone fur horn beret wrap'.split(), 'fish clip calc phone watch ladle coco steam rule pizza tambo'.split()]
PLUM = (58, 37, 64)


def dots(f):
    """도트 한가운데 화소들의 중간값을 뽑고 초록을 지운다"""
    a = np.asarray(Image.open(f).convert('RGB')); H, W = (round(n / P) for n in a.shape[:2]); o = np.zeros((H, W, 4), 'uint8'); m = P * 0.3
    for y in range(H):
        for x in range(W):
            y0, x0 = int(y * P + m), int(x * P + m); c = a[y0:max(y0 + 1, int((y + 1) * P - m)), x0:max(x0 + 1, int((x + 1) * P - m))].reshape(-1, 3)
            o[y, x, :3] = np.median(c, 0); o[y, x, 3] = 255
    r, g, b = (o[..., i].astype(int) for i in range(3)); o[g > np.maximum(r, b) + 45] = 0
    o[(o[..., 3] > 0) & (o[..., 1].astype(int) > np.maximum(o[..., 0], o[..., 2]).astype(int) + 34), :3] = PLUM
    return o


S = {}
for f, names in zip(sys.argv[1:3], SHEETS):
    o = dots(f); H, W = o.shape[:2]
    for i, n in enumerate(names):
        c = o[i // 4 * H // 3:(i // 4 + 1) * H // 3, i % 4 * W // 4:(i % 4 + 1) * W // 4]; ys, xs = np.where(c[..., 3] > 0); c = c[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy()
        if n == 'cone': c = c[:28]  # 턱끈은 얼굴을 가려서 뺀다
        if n == 'cap': c[..., :3] = c[..., :3] * (0.62, 0.74, 0.7)  # 외계인 얼굴빛과 겹쳐 짙게 한다
        if n == 'rider': c = c[:33]; v = c[..., :3].astype(int); c[(v[..., 0] > v[..., 2] + 14) & (v.max(2) < 128) & (v[..., 0] > 80)] = 0  # 얼굴이 보이게 안쪽을 비운다
        on = c[..., 3] > 0
        line = Image.fromarray(c[on][None, :, :3].copy()); c[on, :3] = np.asarray(line.quantize(14, Image.MEDIANCUT, kmeans=4, dither=0).convert('RGB'))[0]; S[n] = Image.fromarray(c)
x = y = row = 0; at = {}; out = Image.new('RGBA', (256, 400))
for n, s in S.items():
    if x + s.width > 256: x, y, row = 0, y + row + 1, 0
    out.paste(s, (x, y)); at[n] = [x, y, s.width, s.height]; x += s.width + 1; row = max(row, s.height)
out.crop((0, 0, 256, y + row)).save(OUT / 'wear.png', optimize=True)
(OUT / 'wear.js').write_text(f'// 자동 생성(tools/pack_wear.py). wear.png 안의 자리 [x, y, 폭, 높이]\nexport const AT = {json.dumps(at)};\n')
print(at)
