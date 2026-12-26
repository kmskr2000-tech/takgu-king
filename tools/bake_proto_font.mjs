// 갈무리(OFL 1.1) BDF 에서 proto/ 가 실제로 쓰는 글자만 뽑아 proto/font.js 로 굽는다.
// 사용: node tools/bake_proto_font.mjs <galmuri 패키지의 dist 폴더>  (npm pack galmuri 로 받는다)
import fs from 'node:fs';
import path from 'node:path';
const dist = process.argv[2];
const dir = path.join(import.meta.dirname, '../proto');
const text = fs.readdirSync(dir).filter((f) => f.endsWith('.js') && !f.startsWith('font')).map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('');
const want = new Set([...text].filter((c) => c > ' '));
for (let i = 33; i < 127; i++) want.add(String.fromCharCode(i));
const bake = (file) => {
  const out = {};
  for (const b of fs.readFileSync(path.join(dist, file), 'utf8').split('STARTCHAR').slice(1)) {
    const cp = +/ENCODING (-?\d+)/.exec(b)[1];
    if (cp < 33 || !want.has(String.fromCodePoint(cp))) continue;
    const adv = +/DWIDTH (\d+)/.exec(b)[1];
    const [, w, h, x, y] = /BBX (-?\d+) (-?\d+) (-?\d+) (-?\d+)/.exec(b).map(Number);
    const rows = b.split('BITMAP')[1].trim().split(/\s+/).slice(0, h);
    out[String.fromCodePoint(cp)] = [adv, w, h, x, y, rows.map((r) => r.padStart(4, '0').length > 4 ? r : r.padEnd(4, '0')).join('')];
  }
  return out;
};
const F = { r: bake('Galmuri11.bdf'), b: bake('Galmuri11-Bold.bdf'), s: bake('Galmuri9.bdf'), f: bake('Galmuri14.bdf') };
fs.writeFileSync(path.join(dir, 'font.js'), `// 자동 생성(tools/bake_proto_font.mjs). Galmuri, SIL OFL 1.1 — OFL-Galmuri.md\nexport const FONT = ${JSON.stringify(F)};\n`);
console.log(Object.values(F).map((f) => Object.keys(f).length).join(' '), 'glyphs');
