// 배포 준비: 캐시 버전(?v=…)을 한 번에 올리고 오프라인용 sw.js 를 다시 만든다.
// 사용: node tools/release.mjs [버전]   /   node tools/release.mjs --check (버전 섞임·sw.js 누락 점검만)
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const walk = (d) => readdirSync(join(root, d)).flatMap((f) => { const p = d ? `${d}/${f}` : f; return statSync(join(root, p)).isDirectory() ? walk(p) : [p]; });
const artList = () => `// 자동 생성: node tools/release.mjs (assets/art 에 실제로 있는 그림 목록)\nexport const ART_FILES = ${JSON.stringify(walk('assets/art').map((f) => f.slice('assets/art/'.length)).sort(), null, 1)};\n`;
const artFile = join(root, 'src/ui/artFiles.js');
if (process.argv[2] !== '--check') writeFileSync(artFile, artList()); // 아래 src 목록보다 먼저 만든다
const src = walk('src').filter((f) => f.endsWith('.js'));
const cur = JSON.parse(readFileSync(join(root, 'assets/version.json'), 'utf8')).v;

const swFor = (v) => {
  const list = ['index.html', 'manifest.webmanifest', `style.css?v=${v}`, ...src.map((f) => `${f}?v=${v}`), ...walk('assets')].sort();
  return readFileSync(join(root, 'tools/sw.template.js'), 'utf8').replace('__VERSION__', v).replace('__FILES__', JSON.stringify(list, null, 1));
};

if (process.argv[2] === '--check') {
  const bad = [];
  for (const f of ['index.html', ...src]) for (const m of readFileSync(join(root, f), 'utf8').matchAll(/(?:\?v=|__V=")(\d+)/g)) if (m[1] !== cur) bad.push(`${f}: ${m[1]}`);
  for (const f of src) for (const m of readFileSync(join(root, f), 'utf8').matchAll(/(?:from|import)\s+'(\.[^']+)'/g)) if (!m[1].includes('?v=')) bad.push(`${f}: 버전 없는 import ${m[1]}`);
  if (!existsSync(join(root, 'sw.js')) || readFileSync(join(root, 'sw.js'), 'utf8') !== swFor(cur)) bad.push('sw.js 가 현재 파일 목록과 다름 → node tools/release.mjs');
  if (!existsSync(artFile) || readFileSync(artFile, 'utf8') !== artList()) bad.push('artFiles.js 가 assets/art 와 다름 → node tools/release.mjs');
  console.log(bad.length ? bad.join('\n') : `정상: 버전 ${cur}, 모듈 ${src.length}개`);
  process.exit(bad.length ? 1 : 0);
}

const next = process.argv[2] ?? String(Math.floor(Date.now() / 1000));
if (!/^\d+$/.test(next)) throw new Error('버전은 숫자만');
for (const f of ['index.html', 'assets/version.json', ...src]) {
  const p = join(root, f); const s = readFileSync(p, 'utf8'); const t = s.replaceAll(cur, next);
  if (t !== s) writeFileSync(p, t);
}
writeFileSync(join(root, 'sw.js'), swFor(next));
console.log(`버전 ${cur} → ${next}`);
