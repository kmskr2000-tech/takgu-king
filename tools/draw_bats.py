"""상대에게 받는 탁구채 열한 자루를 게임 색 도트로 그려 pack_wear.py 가 읽는 장(가로 넷, 세로 셋, 초록 바탕)으로 낸다.
사용: python3 tools/draw_bats.py <나올.png>
제미나이 그림이 생기면 이 장 대신 그 장을 pack_wear.py 에 주면 된다. 손잡이는 늘 아래쪽이다."""
import sys
import numpy as np
from PIL import Image, ImageDraw

K, W, H, P = 8, 64, 64, 4.5
INK, RED, WINE, CREAM, SAND, GOLD, OCHRE, WOOD, BARK, BLUE, NAVY, LEAF, MOSS, STEEL, SLATE, ORANGE = ('#3a2540 #d8434a #a8364a #f3ead6 #d8cdbd #e9bf62 #c79547 #c69a6e #7d5a52 #5b80b8 #47659a #7fa088 #46705a #b9b8c6 #74738a #e08a52').split()


class Pen:
    """도트 단위로 그리는 붓. 원점은 칸 가운데"""
    def __init__(s): s.i = Image.new('RGBA', (W * K, H * K)); s.d = ImageDraw.Draw(s.i)
    def p(s, L): return [((x + W / 2) * K, (y + H / 2) * K) for x, y in L]
    def oval(s, x, y, a, b, c): s.d.ellipse(s.p([(x - a, y - b), (x + a, y + b)]), c)
    def box(s, x0, y0, x1, y1, c): s.d.rectangle([v - (i > 1) for i, v in enumerate(sum(map(list, s.p([(x0, y0), (x1, y1)])), []))], c)
    def poly(s, c, *L): s.d.polygon(s.p(L), c)
    def pie(s, x, y, a, b, t0, t1, c): s.d.pieslice(s.p([(x - a, y - b), (x + a, y + b)]), t0, t1, c)
    def arc(s, x, y, a, b, t0, t1, w, c): s.d.arc(s.p([(x - a, y - b), (x + a, y + b)]), t0, t1, c, round(w * K))
    def line(s, c, w, *L): s.d.line(s.p(L), c, round(w * K), 'curve')
    def dots(s):
        """도트마다 가운데 색 하나, 바깥에 자두색 한 줄"""
        a = np.asarray(s.i)[K // 2::K, K // 2::K].copy(); on = a[..., 3] > 0; e = np.zeros_like(on); e[1:] |= on[:-1]; e[:-1] |= on[1:]; e[:, 1:] |= on[:, :-1]; e[:, :-1] |= on[:, 1:]
        a[e & ~on] = (58, 37, 64, 255); return a


def fish(q):
    q.poly(BLUE, (-2, 7), (2, 7), (7, 15), (0, 12), (-7, 15)); q.oval(0, -3, 7.5, 13, STEEL); q.pie(0, -3, 7.5, 13, 90, 270, BLUE); q.oval(1.5, -2, 5, 10.5, CREAM); q.poly(NAVY, (-7, -4), (-11, 1), (-6, 3)); q.poly(NAVY, (6, -1), (10, 3), (5, 5))
    q.arc(0, -8, 7, 4, 10, 170, 1, SLATE); q.box(-3, -12, -1, -10, INK); q.box(2, -12, 4, -10, INK)
    for y in (0, 3, 6): q.box(-1, y, 1, y + 1, STEEL); q.box(2, y - 1, 4, y, STEEL)


def clip(q):
    q.box(-10, -13, 10, 11, WOOD); q.box(-10, 9, 10, 11, BARK); q.box(-3, 11, 3, 16, BARK); q.box(-8, -10, 8, 8, CREAM); q.box(6, -10, 8, 8, SAND); q.box(-4, -15, 4, -10, STEEL); q.box(-4, -11, 4, -10, SLATE); q.box(-1, -14, 1, -13, INK)
    for y, w in ((-7, 10), (-4, 8), (-1, 10)): q.box(-6, y, -6 + w, y + 1, SLATE)
    q.oval(3, 4.5, 3, 3, RED); q.oval(3, 4.5, 1.4, 1.4, CREAM)


def calc(q):
    q.box(-9, -15, 9, 12, CREAM); q.box(7, -15, 9, 12, SAND); q.box(-9, 10, 9, 12, SAND); q.box(-3, 12, 3, 16, SLATE); q.box(-7, -13, 6, -7, MOSS); q.box(1, -12, 2, -8, CREAM); q.box(3, -12, 5, -8, CREAM); q.box(3, -11, 4, -9, MOSS)
    for j in range(4):
        for i in range(4): x, y = -7 + i * 3.4, -5 + j * 3.8; q.box(round(x), round(y), round(x) + 2, round(y) + 2, RED if (i, j) == (3, 3) else ORANGE if i == 3 else SLATE)


def phone(q):
    q.box(-4, -9, 2, 12, RED); q.box(-4, -9, -2, 12, WINE); q.poly(RED, (-4, -15), (6, -15), (9, -12), (9, -7), (4, -6), (-4, -6)); q.poly(RED, (-4, 7), (4, 7), (9, 8), (9, 13), (6, 16), (-4, 16)); q.box(8, -13, 10, -7, INK); q.box(8, 8, 10, 14, INK); q.box(-1, -13, 5, -12, '#f0808a'); q.box(-1, -5, 0, 6, '#f0808a'); q.poly(WINE, (-4, 13), (7, 14), (6, 16), (-4, 16))


def watch(q):
    q.box(-2, -16, 2, -12, OCHRE); q.box(-4, -17, 4, -15, GOLD); q.poly(OCHRE, (7, -12), (10, -9), (8, -7), (5, -10)); q.oval(0, -2, 11, 11, GOLD); q.arc(0, -2, 11, 11, 20, 120, 2, OCHRE); q.oval(0, -2, 8, 8, CREAM); q.box(-1, -2, 1, 0, INK); q.line(RED, 1.4, (0, -1.5), (4, -6)); q.box(0, -8, 1, -2, INK)
    for x, y in ((-7, -2), (6, -2), (0, 4)): q.box(x, y, x + 1, y + 1, SLATE)
    q.box(-3, 9, 3, 16, NAVY); q.box(-3, 9, -1, 16, BLUE)


def ladle(q):
    q.box(-2, 2, 2, 16, STEEL); q.box(0, 2, 2, 16, SLATE); q.box(-2, 11, 2, 16, BARK); q.oval(0, -6, 11, 10, STEEL); q.pie(0, -6, 11, 10, 0, 180, SLATE); q.oval(0, -8, 8.5, 6.5, RED); q.oval(-1, -9, 6.5, 4.5, ORANGE); q.box(-4, -11, -1, -9, CREAM); q.box(2, -8, 4, -6, LEAF); q.box(-2, -7, 0, -6, LEAF)


def coco(q):
    q.box(-3, 8, 3, 16, OCHRE); q.box(1, 8, 3, 16, BARK); q.oval(0, -4, 13, 13, BARK); q.pie(0, -4, 13, 13, 200, 340, WOOD); q.oval(0, -4, 10, 10, CREAM); q.oval(0.5, -3.5, 7, 7, SAND); q.oval(0, -4, 6, 6, '#cfe0dd'); q.box(-4, -8, -1, -6, CREAM); q.line(RED, 1.6, (3, -4), (9, -16)); q.box(8, -17, 12, -15, RED)


def steam(q):
    q.box(-3, 10, 3, 16, BARK); q.oval(0, -2, 13, 13, OCHRE); q.oval(0, -2, 11, 11, WOOD); q.oval(0, -2, 9.5, 9.5, GOLD)
    for v in (-6, -2, 2, 6): q.line(OCHRE, 1, (v, -2 - (90 - v * v) ** .5), (v, -2 + (90 - v * v) ** .5)); q.line(WOOD, 1, (-(90 - v * v) ** .5, v - 2), ((90 - v * v) ** .5, v - 2))
    q.oval(0, -2, 3, 3, BARK); q.oval(0, -2, 1.5, 1.5, CREAM)


def rule(q):
    q.box(-5, -17, 5, 16, GOLD); q.box(3, -17, 5, 16, OCHRE); q.oval(0, 13, 1.3, 1.3, INK)
    for i, y in enumerate(range(-15, 10, 3)): q.box(-5, y, 0 if i % 2 == 0 else -2, y + 1, INK)
    q.box(-5, 3, 5, 4, RED)


def pizza(q):
    q.poly(GOLD, (-12, -10), (12, -10), (0, 16)); q.poly(ORANGE, (9, -10), (12, -10), (0, 16), (0, 11)); q.oval(0, -11, 13, 4.5, OCHRE); q.oval(0, -12.5, 11, 2.5, WOOD)
    for x, y, r in ((-5, -4, 2.8), (4, -3, 2.8), (0, 5, 2.6)): q.oval(x, y, r, r, RED); q.oval(x - .5, y - .5, r - 1.4, r - 1.4, '#f0808a')
    for x, y in ((0, -6), (-3, 2), (3, 2), (7, -7)): q.box(x, y, x + 2, y + 1, MOSS)


def tambo(q):
    q.oval(0, 0, 14, 14, RED); q.arc(0, 0, 14, 14, 20, 160, 2, WINE); q.oval(0, 0, 10.5, 10.5, CREAM); q.arc(0, 0, 10.5, 10.5, 20, 130, 1.5, SAND)
    for t in range(0, 360, 60): a = np.radians(t + 30); q.oval(12.2 * np.cos(a), 12.2 * np.sin(a), 2.3, 2.3, GOLD); q.oval(12.2 * np.cos(a), 12.2 * np.sin(a), .8, .8, OCHRE)
    for t in range(5): a = np.radians(t * 72 - 90); q.poly(BLUE, (4.5 * np.cos(a), 4.5 * np.sin(a)), (2.6 * np.cos(a + 1.3), 2.6 * np.sin(a + 1.3)), (2.6 * np.cos(a - 1.3), 2.6 * np.sin(a - 1.3)))


o = np.zeros((H * 3, W * 4, 3), 'uint8'); o[:] = (0, 255, 0)
for i, f in enumerate((fish, clip, calc, phone, watch, ladle, coco, steam, rule, pizza, tambo)):
    q = Pen(); f(q); a = q.dots(); c = o[i // 4 * H:(i // 4 + 1) * H, i % 4 * W:(i % 4 + 1) * W]; c[a[..., 3] > 0] = a[a[..., 3] > 0][:, :3]
Image.fromarray(o).resize((round(W * 4 * P), round(H * 3 * P)), Image.NEAREST).save(sys.argv[1])
