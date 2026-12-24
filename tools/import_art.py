"""받은 그림 폴더를 검사하고 게임 크기로 줄여 assets/art 에 넣는다. 파일명과 크기는 docs/image-spec.md.

사용: python3 tools/import_art.py <받은 폴더>          넣고, 아직 없는 그림을 알려준다
      python3 tools/import_art.py --missing            아직 없는 그림만 알려준다
그 다음 node tools/release.mjs 를 돌리면 게임에 보인다.
"""
import re
import sys
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parent.parent
art = root / 'assets/art'
LEAGUES = ['amateur', 'third', 'second', 'first', 'world']
js = (root / 'src/ui/art.js').read_text(encoding='utf-8')
block = js[js.index('PORTRAITS = '):js.index(']));')]
people = sorted(set(re.findall(r"'([a-z]+)'", block)))

# 받는 이름(확장자 제외) → (넣을 경로, 크기, 색 수: PNG 팔레트 / None 이면 JPG)
SPEC = {f'portraits/{p}': (f'portraits/{p}.png', (256, 256), 64) for p in people}
SPEC |= {f'arenas/{lg}': (f'arenas/{lg}.png', (160, 112), 64) for lg in LEAGUES}
SPEC |= {f'story/{s}': (f'story/{s}.jpg', (960, 540), None) for s in [*LEAGUES, 'ending']}
SPEC['title'] = ('title.jpg', (1080, 1920), None)

errors = []
if sys.argv[1:] != ['--missing']:
    src = Path(sys.argv[1])
    for f in sorted(p for p in src.rglob('*') if p.suffix.lower() in ('.png', '.jpg', '.jpeg', '.webp')):
        key = f.relative_to(src).with_suffix('').as_posix()
        if key not in SPEC:
            errors.append(f'{key}: 명세에 없는 이름이라 건너뜀')
            continue
        out, (w, h), colors = SPEC[key]
        im = Image.open(f).convert('RGB')
        if im.width < w or im.height < h:
            errors.append(f'{key}: {im.width}x{im.height} 는 너무 작음 (최소 {w}x{h})')
            continue
        if abs(im.width / im.height - w / h) > 0.03 * w / h:
            errors.append(f'{key}: 비율 {im.width}x{im.height} 이 {w}:{h} 와 달라 가운데를 기준으로 잘림')
        s = max(w / im.width, h / im.height)  # 꽉 채우고 넘치는 부분은 자른다
        im = im.resize((max(w, round(im.width * s)), max(h, round(im.height * s))), Image.LANCZOS)
        x = (im.width - w) // 2
        y = 0 if key.startswith(('portraits', 'title')) else (im.height - h) // 2
        im = im.crop((x, y, x + w, y + h))
        dst = art / out
        dst.parent.mkdir(parents=True, exist_ok=True)
        if colors:
            im.quantize(colors, kmeans=2, dither=0).save(dst)
        else:
            im.save(dst, quality=88)
        print('넣음', out)
missing = [out for out, _, _ in SPEC.values() if not (art / out).exists()]
print(f'\n전체 {len(SPEC)}장 중 {len(SPEC) - len(missing)}장 있음')
for m in missing:
    print('없음', m)
for e in errors:
    print('확인', e)
sys.exit(1 if errors else 0)
