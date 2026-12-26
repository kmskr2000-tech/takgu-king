"""글꼴은 게임에 쓰는 글자만 추려 woff2 로, 아이콘은 path 한 줄씩 js 로. python3 tools/pack_cel_text.py <글꼴 폴더> <아이콘 폴더...>
새 글자를 쓰면 다시 돌린다. 빠진 글자는 기기 글꼴로 나온다."""
import sys, re, glob, json, os, subprocess
F, DIRS = sys.argv[1], sys.argv[2:]
chars = {c for p in glob.glob('proto/*.js') if not p.endswith('font.js') for c in open(p, encoding='utf8').read() if ord(c) >= 32} | {chr(i) for i in range(32, 127)}
open('/tmp/chars.txt', 'w').write(''.join(sorted(chars)))
for src, out in [('DoHyeon_400Regular', 'title'), ('GothicA1_700Bold', 'body')]:
    subprocess.run(['pyftsubset', f'{F}/{src}.ttf', '--text-file=/tmp/chars.txt', '--flavor=woff2', '--layout-features=', f'--output-file=proto/cel/{out}.woff2'], check=True)
NAMES = {'note': 'notebook', 'bat': 'ping-pong-bat', 'ladder': 'trophy-cup', 'gear': 'cog', 'coin': 'two-coins', 'lock': 'padlock', 'ledger': 'sofa', 'shelf': 't-shirt', 'league': 'flying-flag', 'king': 'trophy', 'ball': 'striking-balls', 'road': 'podium', 'medal': 'medal',
  'float': 'lob-arrow', 'riposte': 'shield-reflect', 'color': 'palette', 'chain': 'linked-rings', 'rush': 'sprint', 'corner': 'convergence-target', 'jab': 'fist', 'beat': 'clockwise-rotation', 'serve': 'stopwatch', 'shake': 'big-wave', 'feint': 'split-arrows', 'finish': 'bullseye'}
out = {}
for k, n in NAMES.items():
    p = next(q for d in DIRS for q in [f'{d}/{n}.svg'] if os.path.exists(q)); out[k] = ' '.join(re.findall(r'\sd="([^"]+)"', open(p).read()))
open('proto/cel/icons.js', 'w').write('// game-icons.net, CC BY 3.0. 만든 이는 cel/CREDITS.md\nexport const PATHS = ' + json.dumps(out) + ';\n')
