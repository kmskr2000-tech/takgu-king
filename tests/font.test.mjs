import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { FONT } from '../proto/font.js';
import { TEXT } from '../proto/font-text.js';

test('화면에 나오는 한글은 제목 글꼴과 본문 글꼴에 모두 있다', () => {
  const dir = new URL('../proto/', import.meta.url), used = new Set(fs.readdirSync(dir).filter((f) => f.endsWith('.js') && !f.startsWith('font')).flatMap((f) => fs.readFileSync(new URL(f, dir), 'utf8').match(/[가-힣]/g) ?? []));
  assert.deepEqual([...used].filter((c) => !FONT.b[c]), [], 'node tools/bake_proto_font.mjs 로 다시 굽는다'); assert.deepEqual([...used].filter((c) => !TEXT[c]), [], 'python3 tools/bake_proto_text.py 로 다시 굽는다');
});
