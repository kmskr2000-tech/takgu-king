"""주인공 동작표(proto/cel/minku.webp)를 외계 정찰병으로 바꿔 proto/flat/minku.webp 로 만든다. 납작한 도트 화면만 쓴다.
사용: python3 tools/make_alien.py <제미나이 주인공 그림(raw.png)>
몸과 자세는 그대로 두고, 머리는 사용자가 고른 제미나이 그림(① 대놓고 외계인)의 앞뒤 머리로 바꾼다. 살빛과 옷 색도 그 그림에 맞춘다."""
import sys
from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).parent.parent / 'proto'
CW, CH, FOOT = 360, 340, 326
SKIN, DEEP = (127, 160, 136), (91, 138, 107)
WIDE = 94  # 머리 폭. 사람 머리(70)보다 크다
# 칸마다 머리: 정수리 가운데, 기울기(도). 몸을 날리거나 휘청이면 같이 눕는다
HEAD = {0: (171, 46, 0), 1: (155, 70, -4), 2: (171, 83, -6), 3: (165, 61, -4), 4: (183, 58, 0), 5: (161, 123, -4), 6: (193, 81, -6), 7: (226, 111, -24), 8: (124, 82, 16), 9: (167, 50, 0), 10: (190, 104, -62), 11: (171.5, 18, 0)}


def head(raw, box, keep):
    """그림에서 머리만 오린다. 바탕은 가장자리부터 비우고, keep 밖의 옷은 버린다"""
    a = np.array(raw.crop(box)).astype(int); h, w = a.shape[:2]; bg = a[2, 2]; near = np.abs(a - bg).max(-1) < 46; seen = np.zeros((h, w), bool); Q = deque((y, x) for y in range(h) for x in range(w) if (y in (0, h - 1) or x in (0, w - 1)) and near[y, x])
    for p in Q: seen[p] = True
    while Q:
        y, x = Q.popleft()
        for b, c in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= b < h and 0 <= c < w and near[b, c] and not seen[b, c]: seen[b, c] = True; Q.append((b, c))
    Y, X = np.mgrid[box[1]:box[3], box[0]:box[2]]; return Image.fromarray(np.dstack([a, np.where(seen | ~keep(X, Y), 0, 255)]).astype(np.uint8))


def dye(c):
    """살빛은 초록으로, 회색 후드는 밝은 회색으로. 라켓과 붉은 띠, 신발은 둔다"""
    f = c[..., :3].astype(float); r, g, b = f[..., 0], f[..., 1], f[..., 2]; L = f.sum(-1) / 3; o = c.copy(); on = c[..., 3] > 0
    m = on & (r > g * 1.08) & (g > b * 1.03) & (g > 88) & (r - b > 34); l = np.clip((L - 105) / 95, 0, 1)[..., None]; o[..., :3][m] = (np.array(DEEP) * (1 - l) + np.array(SKIN) * l)[m].astype(np.uint8)
    Y = np.mgrid[:c.shape[0], :c.shape[1]][0]; k = on & (np.ptp(f, -1) < 26) & (L > 70) & (L < 175) & (Y % CH < 262); t = np.clip((L - 88) / 40, 0, 1)[..., None]; o[..., :3][k] = (np.array((160, 148, 158)) * (1 - t) + np.array((214, 204, 206)) * t)[k].astype(np.uint8); return o


def rim(im, n=2):
    """오린 자리에 먹선을 두른다"""
    a = np.array(im); m = a[..., 3] > 120; g = m.copy()
    for _ in range(n): g = g | np.roll(g, 1, 0) | np.roll(g, -1, 0) | np.roll(g, 1, 1) | np.roll(g, -1, 1)
    o = np.zeros_like(a); o[g] = (58, 37, 64, 255); o[m] = a[m]; o[m, 3] = 255; return Image.fromarray(o)


raw = Image.open(sys.argv[1]).convert('RGB')
front = head(raw, (70, 60, 340, 330), lambda x, y: (y < 300) | ((y < 318) & (abs(x - 218) < 62 - (y - 300) * 1.6))), (218 - 70, 122 - 60, 316 - 60)
rear = head(raw, (70, 625, 340, 870), lambda x, y: (x < 326) & ((y < 780) | (((x - 220) / 104) ** 2 + ((y - 780) / 72) ** 2 < 1))), (220 - 70, 682 - 625, 852 - 625)
sheet = dye(np.array(Image.open(ROOT / 'cel/minku.webp').convert('RGBA'))); out = Image.new('RGBA', (CW * 4, CH * 3))
for n, (hx, hy, turn) in HEAD.items():
    x0, y0 = n % 4 * CW, n // 4 * CH; big = Image.new('RGBA', (CW, CH + 60)); big.paste(Image.fromarray(sheet[y0:y0 + CH, x0:x0 + CW]), (0, 60))
    im, (cx, top, low) = front if n == 11 else rear; s = WIDE / 198; im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS); im = rim(im) if n != 11 else im; cx, top, low = cx * s, top * s, low * s
    px, py = cx, low - 32  # 목 가까이를 축으로 돌린다
    r = Image.new('RGBA', (240, 240)); r.paste(im, (round(120 - px), round(120 - py))); r = r.rotate(turn, Image.BICUBIC); at = (hx, hy + 60 + 62 - 32)
    big.alpha_composite(r, (round(at[0] - 120), max(0, round(at[1] - 120))), (0, max(0, -round(at[1] - 120))))
    b = big.getbbox(); k = min(1, (FOOT + 60 - 4) / (FOOT + 60 - b[1]) if b[1] < 62 else 1); k = min(1, (FOOT - 4) / (FOOT + 60 - b[1]))
    im = big.resize((round(CW * k), round((CH + 60) * k)), Image.LANCZOS); cell = Image.new('RGBA', (CW, CH)); cell.paste(im, (round(CW / 2 * (1 - k)), round(FOOT - (FOOT + 60) * k))); out.paste(cell, (x0, y0)); print(n, round(k, 3), end=' ')
out.save(ROOT / 'flat/minku.webp', quality=90, method=5)
