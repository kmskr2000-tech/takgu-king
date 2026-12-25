"""준비 자세 한 장에서 치는 동작을 만든다. 사용: python3 tools/make_swings.py (make_sprites.py 다음에)
라켓 팔을 떼어 낸 몸에 팔과 라켓을 새로 그리고, 윗몸을 기울여 여섯 칸을 만든다.
시트 아래 두 줄(8~15번 칸): 8 준비, 9 뒤로 빼기, 10 맞는 순간, 11 앞으로 뻗어 올리기, 12 머리 옆으로 들기, 13 아래로 깎기, 14 끌어 올린 마무리, 15 발 구르기"""
import math, sys
import numpy as np
from PIL import Image

C, FOOT, INK = 176, 148, (16, 14, 26)
hx = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))
# s: 어깨, up·fo: 위팔과 아래팔(어두운·가운데·밝은 색), r: 굵기, skin: 손, line: 소매 줄
P = {
    'minku': dict(s=(100, 75), up=('#4b525e', '#6d757f', '#868d95'), r=(5.4, 4.4), skin=('#b98d75', '#dcb49c', '#ecc9b2')),
    'sunja': dict(s=(75, 77), up=('#4f1f74', '#7a3398', '#9447b0'), r=(6.2, 5.2), skin=('#c08a5e', '#f0b987', '#ffcf9f')),
    'haneul': dict(s=(76, 76), up=('#a9bddc', '#f4f7ff', '#ffffff'), fo=('#e07f54', '#f7a878', '#ffc396'), r=(5.6, 4), skin=('#e07f54', '#f7a878', '#ffc396')),
    'docheol': dict(s=(73, 74), up=('#7c0f22', '#b8161f', '#d92a2a'), r=(6.4, 5.2), skin=('#c08048', '#eaaa6c', '#fcc488'), line='#f2e4dc'),
    'yuna': dict(s=(79, 82), up=('#a81f58', '#ee4c92', '#ff72ac'), fo=('#dc9468', '#fbbf92', '#ffd2aa'), r=(5, 3.7), skin=('#dc9468', '#fbbf92', '#ffd2aa')),
    'xeno': dict(s=(76, 73), up=('#a7aed0', '#dfe3f4', '#fbfbff'), r=(5.4, 4.4), skin=('#cfa27c', '#f3cfa8', '#ffe2c2'), line='#d9b562'),
}
# 팔꿈치, 손, 손에서 라켓 가운데까지(모두 어깨 기준), 엉덩이·머리가 앞으로 나간 정도, 낮추기
ARM = {8: ((-8, 12), (7, 19), (9, -10), 0, 0, 0), 9: ((-11, 9), (-20, 18), (-13, 3), -3, -5, 2), 10: ((10, 10), (24, 8), (9, -10), 2, 2, 1), 11: ((15, 4), (30, -5), (6, -13), 4, 5, -1),
       12: ((-13, -2), (-12, -16), (-5, -13), -2, -4, 0), 13: ((9, 13), (22, 19), (13, 1), 3, 3, 3), 14: ((17, -2), (31, -15), (4, -13), 3, 3, -2), 15: ((-8, 12), (7, 19), (9, -10), 0, 0, -3)}
BACK = {8: ((7, 11), (16, 14), (7, -12), 0, 0, 0), 9: ((11, 8), (23, 15), (13, 3), 2, 3, 2), 10: ((12, 0), (21, -8), (6, -13), 0, 0, 1), 11: ((11, -3), (15, -15), (4, -13), -1, -1, -1),
        12: ((12, -3), (17, -17), (6, -13), 1, 2, 0), 13: ((9, 11), (15, 21), (13, 4), -1, -2, 3), 14: ((10, -8), (11, -22), (-2, -13), -2, -3, -2), 15: ((7, 11), (16, 14), (7, -12), 0, 0, -3)}

def fill(a, y0, y1, left, right, c, zip_=None):
    """팔을 걷어 낸 옷을 메운다. left·right 는 (위, 아래) x. 왼쪽 끝은 테두리와 그늘"""
    for y in range(y0, y1 + 1):
        k = (y - y0) / max(1, y1 - y0); L = round(left[0] + (left[1] - left[0]) * k); R = round(right[0] + (right[1] - right[0]) * k)
        a[y, :L] = 0; a[y, L] = (*INK, 255)
        for x in range(L + 1, R + 1): a[y, x] = (*(c[0] if x < L + 4 else c[1]), 255)
        if zip_: x = round(zip_[0] + (zip_[1] - zip_[0]) * k); a[y, x] = (*zip_[2], 255)

def ball(a, x, y, r, c):
    for j in range(int(y - r - 2), int(y + r + 3)):
        for i in range(int(x - r - 2), int(x + r + 3)):
            d = math.hypot(i - x, j - y)
            if d <= r + 1: a[j, i] = (*(INK if d > r else c[2] if i - x + j - y < -r * .7 else c[0] if i - x + j - y > r * .8 else c[1]), 255)

def limb(a, p, q, r0, r1, c, line=None):
    """굵은 선. 빛은 왼쪽 위에서 온다"""
    (x0, y0), (x1, y1) = p, q; dx, dy = x1 - x0, y1 - y0; n = math.hypot(dx, dy) or 1; b = []
    for j in range(int(min(y0, y1) - r0 - 3), int(max(y0, y1) + r0 + 4)):
        for i in range(int(min(x0, x1) - r0 - 3), int(max(x0, x1) + r0 + 4)):
            t = max(0, min(1, ((i - x0) * dx + (j - y0) * dy) / n ** 2)); r = r0 + (r1 - r0) * t; ex, ey = i - x0 - dx * t, j - y0 - dy * t; d = math.hypot(ex, ey)
            if d <= r + 1: b.append((i, j, INK if d > r else c[2] if ex + ey < -r * .75 else c[0] if ex + ey > r * .55 else c[1])); 
            if line and d <= r and abs((ex * dy - ey * dx) / n + r * .25) < .75: b.append((i, j, line))
    for i, j, s in b: a[j, i] = (*s, 255)

def bat(a, h, v):
    x, y = h[0] + v[0], h[1] + v[1]; limb(a, h, (h[0] + v[0] * .45, h[1] + v[1] * .45), 1.6, 1.6, [hx(s) for s in ('#6b3d22', '#a8683a', '#d99a5b')]); ball(a, x, y, 8.6, [hx(s) for s in ('#8f1522', '#c41c26', '#d8323a')])

def strip(name, a):
    """라켓 팔을 뗀 몸"""
    a = a.copy(); k = P[name]; c = [hx(s) for s in k['up']]; skin = [hx(s) for s in k['skin']]
    if name == 'minku':
        for y in range(66, 97): a[y, 97 + (y < 72):] = 0; a[y, 97 + (y < 72)] = (*INK, 255)
    if name == 'sunja': fill(a, 76, 104, (72, 71), (83, 83), c); [a.__setitem__((slice(y, y + 1), slice(83, 101)), (*c[1], 255)) for y in range(79, 101)]; [a.__setitem__((y, slice(98, 101)), (*c[0], 255)) for y in range(79, 101)]; [a.__setitem__((y, round(92 - (y - 72) * .07)), (*hx('#d9a878'), 255)) for y in range(72, 104)]
    if name == 'haneul':
        d = [hx(s) for s in ('#123f8c', '#1c62b8')]; fill(a, 77, 94, (80, 76), (91, 91), d); a[60:97, 113:] = 0; ball(a, 110, 90, 3.6, skin)
    if name == 'docheol': fill(a, 72, 97, (71, 68), (87, 87), c); a[60:102, 119:] = 0; ball(a, 116, 90, 4.4, skin)
    if name == 'yuna':
        fill(a, 84, 101, (78, 74), (97, 95), c); a[70:104, 101:] = 0; far = a.copy(); limb(far, (98, 87), (108, 92), 3.4, 3, [hx(s) for s in k['fo']]); ball(far, 109, 92, 3, skin); m = np.zeros(a.shape[:2], bool); m[:, 97:] = True; a[m] = far[m]; a[80:102, 96] = (*INK, 255)
    if name == 'xeno': fill(a, 74, 95, (77, 74), (100, 97), c, (95, 92, hx('#c9a04e'))); a[72:90, 101:107] = 0; limb(a, (101, 80), (107, 85), 4.4, 4, c)
    return a

def cell(name, body, n):
    k = P[name]; back = name == 'minku'; el, ha, v, hip, head, dip = (BACK if back else ARM)[n]; s = k['s']; at = lambda p: (s[0] + p[0], s[1] + p[1]); c = [hx(x) for x in k['up']]; f = [hx(x) for x in k.get('fo', k['up'])]; skin = [hx(x) for x in k['skin']]; r0, r1 = k['r']; line = k.get('line') and hx(k['line'])
    arm = np.zeros_like(body); E, H = at(el), at(ha); bat(arm, H, v); short = 'fo' in k
    if short: limb(arm, E, H, r1, r1 - .6, f); limb(arm, s, E, r1 + .2, r1, f); limb(arm, s, (s[0] + el[0] * .55, s[1] + el[1] * .55), r0, r0, c)
    else: limb(arm, E, H, r1, r1 - .8, c, line); limb(arm, s, E, r0, r1, c, line)
    ball(arm, H[0], H[1], 3.4 if short else 3.8, skin); m = arm[..., 3] > 0; o = body.copy()
    if back and n in (11, 14, 10, 12): m &= ~(body[..., 3] > 0) | (np.arange(C)[:, None] > 68) & (np.arange(C)[None] > 95) # 앞으로 뻗은 팔은 몸 뒤로 간다
    o[m] = arm[m]; r = np.zeros_like(o); hy = 104  # 엉덩이 높이
    for y in range(C):
        dx = hip * min(1, max(0, (FOOT - 6 - y) / (FOOT - 6 - hy))) + head * max(0, hy - y) / 60; dy = dip if y < hy else round(dip * (FOOT - 6 - y) / (FOOT - 6 - hy)) if y < FOOT - 6 else 0
        if n == 15: dy = dip if y < FOOT + 2 else 0
        src = o[y]; Y = y + dy
        if 0 <= Y < C: t = np.roll(src, round(dx), 0); w = t[..., 3] > 0; r[Y][w] = t[w]
    if dip < 0 and n != 15:  # 몸을 세울 때 벌어진 줄을 메운다
        for y in range(hy - 6, FOOT - 2):
            g = (r[y, :, 3] == 0) & (r[y - 1, :, 3] > 0) & (r[y + 1, :, 3] > 0); r[y][g] = r[y - 1][g]
    return r

def main():
    for name in P:
        p = f'proto/img/{name}.png'; sh = np.asarray(Image.open(p).convert('RGBA')).copy()[:C * 2]; body = strip(name, sh[:C, C:C * 2]); out = np.zeros((C * 4, C * 4, 4), np.uint8); out[:C * 2] = sh
        for n in range(8, 16): out[n // 4 * C:(n // 4 + 1) * C, n % 4 * C:(n % 4 + 1) * C] = cell(name, body, n)
        Image.fromarray(out).save(p, optimize=True)

if __name__ == '__main__': main()
