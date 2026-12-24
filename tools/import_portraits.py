"""제미나이가 그린 초상 시트(격자)를 잘라 assets/art/portraits/<id>.png 로 저장한다.

사용: python3 tools/import_portraits.py <시트 이미지> <열> <행> <id,id,...>   (왼쪽 위부터 가로 순서, 비울 칸은 -)
게임에 보이려면 src/ui/art.js 의 PORTRAITS 에 이름 → id 를 추가한다.
"""
import sys
from pathlib import Path
from PIL import Image

SIZE = 256   # 저장 최대 크기(정사각). 원본 칸이 더 작으면 원본 크기 그대로 둔다
COLORS = 64  # 도트 느낌을 유지하고 용량을 줄이는 팔레트 수

sheet, cols, rows, ids = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4].split(',')
im = Image.open(sheet).convert('RGB')
W, H = im.size
out = Path(__file__).resolve().parent.parent / 'assets/art/portraits'
out.mkdir(parents=True, exist_ok=True)
assert len(ids) == cols * rows, f'칸 {cols * rows}개인데 id 는 {len(ids)}개'
for i, pid in enumerate(ids):
    if pid == '-':
        continue
    x, y = i % cols, i // cols
    pad = max(1, W // cols // 100)  # 옆 칸 색이 새지 않게 가장자리를 조금 깎는다
    box = (round(x * W / cols) + pad, round(y * H / rows) + pad, round((x + 1) * W / cols) - pad, round((y + 1) * H / rows) - pad)
    c = im.crop(box)
    s = min(c.size)
    c = c.crop(((c.width - s) // 2, 0, (c.width - s) // 2 + s, s))
    if s > SIZE:
        c = c.resize((SIZE, SIZE), Image.LANCZOS)
    c.quantize(COLORS, kmeans=2, dither=0).save(out / f'{pid}.png')
    print(pid, c.size)
