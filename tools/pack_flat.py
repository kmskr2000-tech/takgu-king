"""4번 화풍(납작한 도트)의 배경과 소품을 proto/flat/set.png 한 장으로 묶는다. 전부 제미나이 원본이다.
사용: python3 tools/pack_flat.py <제미나이 폴더(facade_alpha, hall, arena, world, room, props_alpha)>
원본은 도트 하나가 4~8화소라, 도트마다 점 하나로 되돌려 담는다. 자리표는 proto/flat/set.js 로 나온다."""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image

OUT = Path(__file__).parent.parent / 'proto/flat'


S = {}

# 도트 하나를 점 하나로 되돌려 담고, 게임이 정수 배로 키운다
GEM = Path(sys.argv[1])


def dots(name, k): im = Image.open(GEM / name).convert('RGBA'); return np.array(im)[k // 2::k, k // 2::k]


def widen(a, n, side):
    """양옆을 n점씩 잇는다. side: 바깥으로 갈수록 볼 칸들"""
    return np.concatenate([a[:, [side(i - n)]] for i in range(a.shape[1] + 2 * n)], 1)


def fold(w): return lambda x: -x - 1 if x < 0 else 2 * w - 1 - x if x >= w else x


A, B, R = dots('arena.png', 6), dots('world.png', 8), dots('room.png', 8)
S['arena'] = widen(A[:99], 15, fold(180)); S['world'] = widen(B[:81], 33, fold(144))
S['room'] = widen(R[:213], 33, lambda x: x if 0 <= x < 144 else (143 - (-x - 1) % 40 if x < 0 else 143 - (x - 144) % 40))
HALL = dots('hall.png', 8)[:81]; S['hall'] = widen(HALL, 33, lambda x: x if 0 <= x < 144 else 1 if x < 0 else 142)
S['hall'][:16] = widen(HALL[:16], 33, lambda x: x if 0 <= x < 144 else x % 48)  # 깃발은 마흔여덟 점마다 되풀이된다
S['shop'] = dots('facade_alpha.png', 4)
for n, x in (('post1', 21), ('post2', 100)): S[n] = HALL[22:50, x:x + 23].repeat(2, 0).repeat(2, 1)
print('바닥 색', [tuple(int(v) for v in q[-3, 5, :3]) for q in (A, B, R)], '벽 맨 위', [tuple(int(v) for v in q[0, 60, :3]) for q in (A, B, R)])
P = dots('props_alpha.png', 8)
BLOCK = {'coffee': 2, 'chair': 1.5, 'lamp': 2, 'stove': 1.75, 'plant': 1.5, 'basket': 1, 'bag': 1.25, 'desk': 2, 'bench': 2, 'board': 1.5, 'score': 1.25, 'photo': 1.75}  # 원본의 도트 하나가 화면에서 몇 점인가
for i, n in enumerate(BLOCK):
    im = Image.fromarray(P[i // 4 * 64:i // 4 * 64 + 64, i % 4 * 64:i % 4 * 64 + 64]); im = im.crop(im.getbbox()); S['p_' + n] = np.array(im.resize((round(im.width * BLOCK[n]), round(im.height * BLOCK[n])), Image.NEAREST))

x = y = row = 0; at = {}; sheet = Image.new('RGBA', (420, 1100))
for n, a in sorted(S.items(), key=lambda t: -t[1].shape[0]):
    im = Image.fromarray(a); b = im.getbbox(); im = im.crop(b)
    if x + im.width > sheet.width: x, y, row = 0, y + row + 1, 0
    sheet.paste(im, (x, y)); at[n] = [x, y, im.width, im.height]; x += im.width + 1; row = max(row, im.height)
sheet = sheet.crop((0, 0, 420, y + row)); sheet.quantize(128, Image.FASTOCTREE, dither=0).save(OUT / 'set.png')
(OUT / 'set.js').write_text(f'// 자동 생성(tools/pack_flat.py). set.png 안의 자리 [x, y, 폭, 높이]\nexport const AT = {json.dumps(at)};\n')
print(at)
