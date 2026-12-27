"""경기 중 표시에 쓰는 작은 아이콘을 proto/flat/signs.png 한 장으로 묶는다. 제미나이 원본이다.
사용: python3 tools/pack_signs.py <원본.png> <도트 하나의 화소 수>
초록 바탕에 가로 넷, 세로 셋으로 그린 장이다. 자리표는 proto/flat/signs.js 로 나온다."""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image

OUT, P = Path(__file__).parent.parent / 'proto/flat', float(sys.argv[2])
NAMES = 'wind sun drop watch breath mirror ruler rock burst shield note'.split()
PLUM = (58, 37, 64)

a = np.asarray(Image.open(sys.argv[1]).convert('RGB')); H, W = (round(n / P) for n in a.shape[:2]); o = np.zeros((H, W, 4), 'uint8'); m = P * 0.3
for y in range(H):
    for x in range(W):
        y0, x0 = int(y * P + m), int(x * P + m); c = a[y0:max(y0 + 1, int((y + 1) * P - m)), x0:max(x0 + 1, int((x + 1) * P - m))].reshape(-1, 3)
        o[y, x, :3] = np.median(c, 0); o[y, x, 3] = 255
r, g, b = (o[..., i].astype(int) for i in range(3)); o[g > np.maximum(r, b) + 45] = 0
o[(o[..., 3] > 0) & (o[..., 1].astype(int) > np.maximum(o[..., 0], o[..., 2]).astype(int) + 12), :3] = PLUM
S = {}
for i, n in enumerate(NAMES):
    c = o[i // 4 * H // 3:(i // 4 + 1) * H // 3, i % 4 * W // 4:(i % 4 + 1) * W // 4]; ys, xs = np.where(c[..., 3] > 0); c = c[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy(); on = c[..., 3] > 0
    line = Image.fromarray(c[on][None, :, :3].copy()); c[on, :3] = np.asarray(line.quantize(8, Image.MEDIANCUT, kmeans=4, dither=0).convert('RGB'))[0]; S[n] = Image.fromarray(c)
x, at = 0, {}; out = Image.new('RGBA', (sum(s.width + 1 for s in S.values()), max(s.height for s in S.values())))
for n, s in S.items(): out.paste(s, (x, 0)); at[n] = [x, 0, s.width, s.height]; x += s.width + 1
out.save(OUT / 'signs.png', optimize=True)
(OUT / 'signs.js').write_text(f'// 자동 생성(tools/pack_signs.py). signs.png 안의 자리 [x, y, 폭, 높이]\nexport const AT = {json.dumps(at)};\n')
print(at)
