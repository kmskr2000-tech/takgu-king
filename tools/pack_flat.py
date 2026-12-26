"""4번 화풍(납작한 도트)의 배경 조각을 시안 그림에서 뽑아 proto/flat/set.png 한 장으로 묶는다.
사용: python3 tools/pack_flat.py <시안 폴더(lobby.png, match.png)>
시안을 가로 360점으로 줄이고 색을 묶은 뒤, 건물과 소품을 오려 바탕을 비운다. 자리표는 proto/flat/set.js 로 나온다."""
import json, sys
from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image

SRC, OUT = Path(sys.argv[1]), Path(__file__).parent.parent / 'proto/flat'
W = 360


def shrink(name):
    im = Image.open(SRC / name).convert('RGB'); f = np.array(im); H = round(im.height * W / im.width); out = np.zeros((H, W, 3), np.uint8)
    for j in range(H):
        y = int((j + .5) * im.height / H - 1)
        for i in range(W):
            x = int((i + .5) * im.width / W - 1); p = f[max(0, y):y + 2, max(0, x):x + 2].reshape(-1, 3); out[j, i] = p[np.argsort(p.astype(int).sum(1))[len(p) // 2 - 1]]
    return out


def group(a, n, seed=3):
    """많이 쓴 색에 끌려가지 않게 제곱근 무게로 묶는다"""
    u, c = np.unique(a.reshape(-1, 3) // 6 * 6 + 3, axis=0, return_counts=True); u = u.astype(float); w = np.sqrt(c); rng = np.random.default_rng(seed); C = [u[c.argmax()]]
    for _ in range(n - 1): d = np.min([((u - k) ** 2).sum(1) for k in C], 0); C.append(u[(d * w).argmax()])
    C = np.array(C)
    for _ in range(12):
        k = ((u[:, None] - C[None]) ** 2).sum(-1).argmin(1)
        for i in range(n):
            if (k == i).any(): C[i] = np.average(u[k == i], axis=0, weights=w[k == i])
    d = ((a.reshape(-1, 1, 3).astype(float) - C[None]) ** 2).sum(-1).argmin(1); return C[d].round().astype(np.uint8).reshape(a.shape)


def cut(a, tol=26, seeds=None):
    """가장자리에서 이어진 바탕을 비운다"""
    h, w = a.shape[:2]; bg = {tuple(a[y, x]) for y, x in (seeds or [(0, 0), (0, w - 1), (h - 1, 0), (h - 1, w - 1)])}; B = np.array(list(bg), float); near = (np.abs(a[:, :, None].astype(float) - B).max(-1) <= tol).any(-1)
    seen = np.zeros((h, w), bool); Q = deque([(y, x) for y in range(h) for x in range(w) if (y in (0, h - 1) or x in (0, w - 1)) and near[y, x]])
    for p in Q: seen[p] = True
    while Q:
        y, x = Q.popleft()
        for b, c in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= b < h and 0 <= c < w and near[b, c] and not seen[b, c]: seen[b, c] = True; Q.append((b, c))
    return np.dstack([a, np.where(seen, 0, 255).astype(np.uint8)])


L, M = shrink('lobby.png'), shrink('match.png')
L[372:467, 112:267] = L[372:467, 272:273]  # 탁구대와 사람을 지운다. 게임이 그 자리에 직접 그린다
L = group(L[:470], 26); M = group(M[:236], 24)
shop = cut(L[81:465, 36:360], 14, [(0, 0), (200, 0)]); shop[(np.abs(shop[..., :3].astype(int) - shop[0, 0, :3]).max(-1) < 24) & (np.arange(324) > 286)[None], 3] = 0  # 가로등과 건물 사이
shop[376:, :5, 3] = 0; shop[376:, 287:291, 3] = 0; shop[376:, 308:, 3] = 0
bench = M[194:229, 269:357]; flags = M[60:101].copy(); flags[36:, 150:210] = flags[0, 200]
bench = cut(bench, 20, [(0, 0), (34, 60), (30, 1)]); bench[(np.abs(bench[..., :3].astype(int) - bench[0, 0, :3]).max(-1) < 24) | (np.abs(bench[..., :3].astype(int) - bench[34, 60, :3]).max(-1) < 24) | (np.abs(bench[..., :3].astype(int) - bench[30, 1, :3]).max(-1) < 24), 3] = 0
S = {
    'shop': shop, 'win': cut(L[217:267, 103:152], 14), 'post1': cut(L[325:369, 131:169], 14), 'post2': cut(L[325:369, 198:236], 14),
    'flags': cut(flags, 20, [(0, 200)]), 'clock': cut(M[97:141, 159:203], 20), 'frame1': cut(M[117:173, 85:127], 20), 'frame2': cut(M[117:173, 236:278], 20), 'vend': cut(M[133:229, 3:67], 20), 'bench': bench,
}
x = y = row = 0; at = {}; sheet = Image.new('RGBA', (420, 560))
for n, a in sorted(S.items(), key=lambda t: -t[1].shape[0]):
    im = Image.fromarray(a); b = im.getbbox(); im = im.crop(b)
    if x + im.width > sheet.width: x, y, row = 0, y + row + 1, 0
    sheet.paste(im, (x, y)); at[n] = [x, y, im.width, im.height]; x += im.width + 1; row = max(row, im.height)
sheet = sheet.crop((0, 0, 420, y + row)); sheet.quantize(64, Image.FASTOCTREE, dither=0).save(OUT / 'set.png')
(OUT / 'set.js').write_text(f'// 자동 생성(tools/pack_flat.py). set.png 안의 자리 [x, y, 폭, 높이]\nexport const AT = {json.dumps(at)};\n')
print(at)
