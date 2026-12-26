"""카툰 원본(4×3 동작표)을 게임에 넣을 webp 로 묶는다. python3 tools/pack_cel.py <원본 폴더> proto/cel
한 칸 360×340, 발 기준선 y=326. 이웃 칸으로 삐져나온 팔다리는 덩어리째 제 칸으로 옮긴다."""
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
SRC, OUT = sys.argv[1], sys.argv[2]
CW, CH, FOOT = 360, 340, 326
PEOPLE = 'minku sunja haneul docheol yuna xeno lee byeol bae eunha jihun yuseong malja jo gyesan han'.split()

def cells(name, n=12):
    im = np.array(Image.open(f'{SRC}/{name}.png').convert('RGBA')); H, W = im.shape[:2]; cw, ch = W // 4, H // 3
    im[..., 3][im[..., 3] < 20] = 0
    lab, k = nd.label(im[..., 3] > 60, np.ones((3, 3))); size = nd.sum(im[..., 3] > 60, lab, range(1, k + 1)); mid = nd.center_of_mass(im[..., 3] > 60, lab, range(1, k + 1))
    big = {i + 1: int(mid[i][0] // ch) * 4 + int(mid[i][1] // cw) for i in range(k) if size[i] > 60}
    home = np.full(k + 1, -1); [home.__setitem__(a, b) for a, b in big.items()]
    near = nd.distance_transform_edt(home[lab] < 0, return_distances=False, return_indices=True); own = home[lab][near[0], near[1]]; dist = nd.distance_transform_edt(home[lab] < 0)
    out = []
    for c in range(n):
        m = (own == c) & (dist < 3); a = im.copy(); a[..., 3] = np.where(m, a[..., 3], 0); ys, xs = np.where(a[..., 3] > 60)
        out.append((a, ys.min(), ys.max(), xs.min(), xs.max(), (c % 4) * cw + cw // 2))
    return out

meta = {}
for p in PEOPLE:
    sheet = Image.new('RGBA', (CW * 4, CH * 3)); C = cells(p); meta[p] = int(C[0][2] - C[0][1])
    for i, (a, y0, y1, x0, x1, mx) in enumerate(C):
        ox = mx - CW // 2; ox = min(ox, x0 - 1) if x0 < ox else max(ox, x1 - CW + 2)
        piece = Image.fromarray(a).crop((ox, y1 - FOOT, ox + CW, y1 - FOOT + CH)); sheet.paste(piece, ((i % 4) * CW, (i // 4) * CH))
    sheet.save(f'{OUT}/{p}.webp', quality=84, method=5)
# 소품: 한 줄로
props, x, P = [], 0, {}
for n, (a, y0, y1, x0, x1, _) in zip('coffee chair lamp stove plant basket bag desk bench board score photo'.split(), cells('props')):
    c = Image.fromarray(a).crop((x0 - 1, y0 - 1, x1 + 2, y1 + 2)); c = c.resize((round(c.width * .8), round(c.height * .8)), Image.LANCZOS); P[n] = [x, c.width, c.height]; props.append((c, x)); x += c.width + 2
s = Image.new('RGBA', (x, max(c.height for c, _ in props))); [s.paste(c, (X, 0)) for c, X in props]; s.save(f'{OUT}/props.webp', quality=86, method=5)
s = Image.new('RGBA', (200 * 12, 220))
for i, (a, y0, y1, x0, x1, mx) in enumerate(cells('kids')):
    c = Image.fromarray(a).crop((mx - 160, y1 - 319, mx + 160, y1 + 1)).resize((216, 216), Image.LANCZOS); s.paste(c.crop((8, 0, 208, 216)), (200 * i, 2))
s.save(f'{OUT}/kids.webp', quality=84, method=5)
h = Image.open(f'{SRC}/hero.png').convert('RGBA'); h = h.crop(h.getbbox()); h.resize((round(h.width * 1300 / h.height), 1300), Image.LANCZOS).save(f'{OUT}/hero.webp', quality=86, method=5)
for a, b in [('room2', 'room'), ('gym', 'gym'), ('arena', 'arena')]: Image.open(f'{SRC}/{a}.png').convert('RGB').save(f'{OUT}/{b}.webp', quality=84, method=5)
print(json.dumps({'stand': meta, 'props': P}))
