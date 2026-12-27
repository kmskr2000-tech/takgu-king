"""야외 경기장 세 장(제주 바닷가, 처마 골목, 브라질 해변)을 proto/flat/out.png 한 장으로 묶는다. 전부 제미나이 원본이다.
사용: python3 tools/pack_out.py <원본 폴더(shore.png, alley.png, beach.png)>
원본은 도트 하나가 5.25화소라 도트마다 점 하나로 되돌리고, 오른쪽 아래의 제미나이 표시를 지우고, 색을 스물네 가지로 추린다.
한 장이 256x143 이고 위에서부터 shore, alley, beach 순서로 쌓는다(proto/flat.js 의 OUT)."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

SRC, P, W, H = Path(sys.argv[1]), 5.25, 256, 143
MARK = (slice(116, 126), slice(227, 239))  # 제미나이 표시가 찍힌 칸


def dots(name):
    a = np.asarray(Image.open(SRC / name).convert('RGB')).astype(int); r = np.zeros((H, W, 3))
    for j in range(H):
        for i in range(W):
            y, x = j * P, i * P; r[j, i] = np.median(a[int(y + 1.6):int(y + P), int(x + 1.6):int(x + P)].reshape(-1, 3), 0)
    return r


def clean(a, name):
    m = a[MARK]
    if name == 'shore':  # 풀과 돌 위에 옅게 얹혀 있어 흰빛만 걷어 낸다
        yy, xx = np.mgrid[116:126, 227:239]; on = (np.abs(yy - 120.5) + np.abs(xx - 233)) < 4.6; m[on] = np.clip((m[on] - 255 * 0.3) / 0.7, 0, 255); return
    base = np.median(a[108:114, 229:234].reshape(-1, 3), 0); far = np.abs(m - base).sum(2); m[(far > 8) & (far < 130) & (m.min(2) > 95)] = base
    if name == 'beach':
        a[121, 236] = a[120, 236]


def thin(a, k):
    px = a.reshape(-1, 3); rng = np.random.default_rng(3); u = np.unique((px // 12).astype(int), axis=0) * 12 + 6; c = [px[0]]
    for _ in range(k - 1): c.append(u[np.argmax(np.min([((u - q) ** 2).sum(1) for q in c], 0))])
    c = np.array(c, float)
    for _ in range(12):
        n = ((px[:, None] - c[None]) ** 2).sum(2).argmin(1)
        for i in range(k):
            if (n == i).any(): c[i] = np.median(px[n == i], 0)
    return c[((px[:, None] - c[None]) ** 2).sum(2).argmin(1)].reshape(a.shape)


out = []
for n in ('shore', 'alley', 'beach'):
    a = dots(n + '.png'); clean(a, n); out.append(thin(a, 24).round().astype(np.uint8)); print(n, '맨 위', out[-1][0, 128], '맨 아래', out[-1][-1, 5])
Image.fromarray(np.concatenate(out)).quantize(96, Image.MEDIANCUT, dither=0).save(Path(__file__).parent.parent / 'proto/flat/out.png')
