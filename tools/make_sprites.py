"""제미나이 시트를 게임용 도트 시트로 바꾼다. 사용: python3 tools/make_sprites.py <원본 폴더>
초록 바탕을 지우고, 원본의 도트 격자를 찾아 한 칸을 한 점으로 줄이고, 색을 줄이고, 발 기준선을 맞춘다."""
import json, sys
import numpy as np
from PIL import Image

SRC, OUT = sys.argv[1], 'proto/img'
CW, CH, FOOT = 176, 176, 148  # 인물 한 칸. 게임의 FW·FH·FOOT 의 두 배

def grid(a):
    """축마다 격자 간격과 시작점. 색이 바뀌는 자리가 가장 규칙적으로 모이는 간격을 고른다"""
    r = []
    for ax in (1, 0):
        d = np.abs(np.diff(a, axis=ax)).sum(2).mean(1 - ax); d = np.minimum(d, np.percentile(d, 97)); x = np.arange(len(d)) + 1
        ps = np.arange(2.6, 6.2, .002); z = np.array([(d * np.exp(-2j * np.pi * x / p)).sum() for p in ps]); i = np.abs(z).argmax()
        r.append((ps[i], (np.angle(z[i]) / (-2 * np.pi) * ps[i]) % ps[i]))
    return r

def shrink(a):
    (px, ox), (py, oy) = grid(a); H, W = a.shape[:2]
    nx, ny = int((W - ox) / px), int((H - oy) / py)
    f = lambda o, p, n: [np.unique(np.clip(np.round(o + (i + np.array([.3, .5, .7])) * p - .5).astype(int), 0, None)) for i in range(n)]
    X, Y = f(ox, px, nx), f(oy, py, ny); o = np.zeros((ny, nx, 3))
    for j in range(ny):
        for i in range(nx): o[j, i] = np.median(a[np.ix_(np.minimum(Y[j], H - 1), np.minimum(X[i], W - 1))].reshape(-1, 3), axis=0)
    return o, px

def key(o):
    r, g, b = o[..., 0], o[..., 1], o[..., 2]; bg = (g > 110) & (g - np.maximum(r, b) > 60); al = ~bg
    spill = al & (g > np.maximum(r, b) + 14) & near(bg); o = o.copy(); o[..., 1] = np.where(spill, np.maximum(r, b), g)
    return o, al

def near(m):
    p = np.pad(m, 1); return p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]

def blobs(al):
    """8방향으로 이어진 덩어리 번호"""
    lab = np.zeros(al.shape, int); n = 0
    for s in zip(*np.nonzero(al)):
        if lab[s]: continue
        n += 1; st = [s]; lab[s] = n
        while st:
            y, x = st.pop()
            for j in range(max(0, y - 1), min(al.shape[0], y + 2)):
                for i in range(max(0, x - 1), min(al.shape[1], x + 2)):
                    if al[j, i] and not lab[j, i]: lab[j, i] = n; st.append((j, i))
    return lab, n

def scale2x(im):
    """점 하나를 넷으로. 모서리만 다듬어 계단을 줄인다"""
    p = np.pad(im, ((1, 1), (1, 1), (0, 0)), mode='edge').astype(int); P = p[1:-1, 1:-1]; A, D, C, B = p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]
    eq = lambda u, v: (np.abs(u - v).sum(2) < 24)[..., None]; o = np.zeros((im.shape[0] * 2, im.shape[1] * 2, 4), np.uint8)
    ok = ~eq(C, B) & ~eq(A, D)
    o[::2, ::2] = np.where(ok & eq(C, A), A, P); o[::2, 1::2] = np.where(ok & eq(A, B), B, P); o[1::2, ::2] = np.where(ok & eq(D, C), C, P); o[1::2, 1::2] = np.where(ok & eq(B, D), D, P)
    return o

def quant(im, n):
    a = im.copy(); al = a[..., 3] > 0; px = Image.fromarray(a[al][:, :3].reshape(-1, 1, 3)); q = px.quantize(n, method=Image.Quantize.MEDIANCUT, dither=0).convert('RGB'); a[al, :3] = np.asarray(q).reshape(-1, 3); a[~al] = 0; return a

def load(name):
    a = np.asarray(Image.open(f'{SRC}/{name}.png').convert('RGB')).astype(float); o, p = shrink(a); o, al = key(o)
    im = np.zeros((*al.shape, 4), np.uint8); im[..., :3] = np.clip(o, 0, 255); im[..., 3] = al * 255; im[~al] = 0
    if name == 'kids':  # 앞줄에 서므로 어른과 나란히 보이게 1.25배로 키운다
        b = scale2x(scale2x(im)); k = 4 / 1.25; f = lambda n: np.minimum(((np.arange(int(n / k)) + .5) * k).astype(int), n - 1); return b[np.ix_(f(b.shape[0]), f(b.shape[1]))], p
    return (scale2x(im) if p > 4 else im), p

def people(name, cols=4, rows=2, cw=CW, ch=CH, foot=FOOT, tall=None):
    im, p = load(name); H, W = im.shape[:2]; lab, n = blobs(im[..., 3] > 0); cells = [[] for _ in range(cols * rows)]
    for k in range(1, n + 1):
        y, x = np.nonzero(lab == k); w, h = np.ptp(x) + 1, np.ptp(y) + 1
        if len(y) < 40 or len(y) < .09 * w * h and max(w, h) > 90 or w > W * .5: continue  # 부스러기와 칸막이 줄
        cells[min(rows - 1, int((y.min() + y.max()) / 2 / H * rows)) * cols + min(cols - 1, int((x.min() + x.max()) / 2 / W * cols))].append(k)
    sheet = np.zeros((ch * rows, cw * cols, 4), np.uint8); info = []
    for c, ks in enumerate(cells):
        m = np.isin(lab, ks); y, x = np.nonzero(m); y0, y1 = y.min(), y.max(); t = (y > y1 - 12)
        body = y < y0 + (y1 - y0) * .62; cx = int(round(np.median(x[body]) * .5 + (x[t].min() + x[t].max()) / 2 * .5))  # 몸통과 발의 가운데
        X, Y = x - cx + cw // 2 + c % cols * cw, y - y1 + foot - 1 + c // cols * ch; ok = (X >= c % cols * cw) & (X < (c % cols + 1) * cw) & (Y >= c // cols * ch); sheet[Y[ok], X[ok]] = im[y[ok], x[ok]]; info.append((int(y1 - y0 + 1), int(x.max() - x.min() + 1), int((~ok).sum())))
    if name == 'haneul': sheet = thin(np.asarray(sheet))
    Image.fromarray(quant(sheet, 40)).save(f'{OUT}/{name}.png', optimize=True); print(name, round(p, 2), info)

def thin(s):
    """두 겹인 검은 테두리의 바깥 한 겹을 걷어 다른 인물과 선 굵기를 맞춘다"""
    al = s[..., 3] > 0; dark = al & (s[..., :3].max(-1) < 60); p = np.pad(al, 1); edge = al & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]); core = np.pad(dark & ~edge, 1)
    s = s.copy(); s[edge & dark & (core[:-2, 1:-1] | core[2:, 1:-1] | core[1:-1, :-2] | core[1:-1, 2:])] = 0
    touch = lambda m: (lambda p: p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:])(np.pad(m, 1))
    al = s[..., 3] > 0; s[al & ~touch(al)] = 0; al = s[..., 3] > 0; ink = al & (s[..., :3].max(-1) < 60); s[~al & touch(al & ~ink)] = (16, 14, 26, 255); return s

def props():
    im, p = load('props'); lab, n = blobs(im[..., 3] > 0); L = []
    for k in range(1, n + 1):
        y, x = np.nonzero(lab == k)
        if len(y) >= 60: L.append((y.min(), x.min(), y.max() + 1, x.max() + 1, k))
    H = im.shape[0]; L.sort(key=lambda b: (int((b[0] + b[2]) / 2 / H * 3), b[1])); names = ['coffee', 'chair', 'lamp', 'stove', 'stove2', 'plant', 'basket', 'bag', 'case', 'desk', 'bench', 'board', 'score', 'photo']; print(len(L), [(int(b[3] - b[1]), int(b[2] - b[0])) for b in L]); assert len(L) == len(names)
    keep = [(n_, b) for n_, b in zip(names, L) if n_ not in ('stove', 'case')]; W = sum(b[3] - b[1] + 2 for _, b in keep); H2 = max(b[2] - b[0] for _, b in keep); s = np.zeros((H2, W, 4), np.uint8); at = {}; x = 0
    for n_, b in keep:
        c = im[b[0]:b[2], b[1]:b[3]].copy(); c[lab[b[0]:b[2], b[1]:b[3]] != b[4]] = 0; s[:c.shape[0], x:x + c.shape[1]] = c; at['stove' if n_ == 'stove2' else n_] = [int(x), 0, int(c.shape[1]), int(c.shape[0])]; x += c.shape[1] + 2
    a = s[..., 3] > 0; c = s[..., :3].astype(float); g = c.mean(2, keepdims=True); c = (g + (c - g) * .74) * np.array([.90, .86, .90]); dark = (g[..., 0] < 46) & a  # 소품은 색을 가라앉히고 검은 선을 풀어 인물보다 뒤에 둔다
    c[dark] = c[dark] * .5 + np.array([58, 36, 34]) * .5; s[..., :3] = np.where(a[..., None], np.clip(c, 0, 255), 0).astype(np.uint8)
    Image.fromarray(quant(s, 96)).save(f'{OUT}/props.png', optimize=True); print(json.dumps(at))

def room():
    """방: 주황빛을 누르고 아래로 갈수록 어둡게 해서 인물과 단추가 떠 보이게 한다"""
    a = np.asarray(Image.open(f'{SRC}/bg.png').convert('RGB')).astype(float); o, _ = shrink(a); h, w = o.shape[:2]; y, x = np.mgrid[0:h, 0:w]; y = y / h; x = x / w
    blue = (o[..., 2] > o[..., 0])[..., None]; g = o.mean(2, keepdims=True); warm = (g + (o - g) * .70) * np.array([.74, .69, .84]); o = np.where(blue, o * .95, warm)
    o *= (1 - .42 * np.clip((y - .60) / .40, 0, 1) ** 1.2 - .22 * np.clip((.16 - y) / .16, 0, 1))[..., None]; o = np.clip(o, 0, 255).astype(np.uint8)
    o = np.asarray(Image.fromarray(o).quantize(72, dither=0).convert('RGBA')); o = scale2x(o)[..., :3]
    Image.fromarray(o).quantize(72, dither=0).save(f'{OUT}/room.png', optimize=True); print('room', o.shape)

if __name__ == '__main__':
    import os; os.makedirs(OUT, exist_ok=True)
    for w in ('minku', 'sunja', 'haneul', 'docheol', 'yuna', 'xeno'): people(w)
    people('kids', 6, 2, 84, 104, 96); props(); room()
