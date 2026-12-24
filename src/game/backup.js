// 저장 백업: 이 기기의 진행 상황을 글자 코드로 내보내고 다시 불러온다 (기기 변경·앱 재설치 대비).
// 멀티 닉네임(tabgu-king-nick…)은 기기마다 다른 익명 로그인에 묶여 있어 옮기지 않는다.
const PREFIX = 'tabgu-king-'; const SKIP = 'tabgu-king-nick'; const HEAD = 'TK1.';
const usable = (k) => typeof k === 'string' && k.startsWith(PREFIX) && !k.startsWith(SKIP);

export function exportBackup(storage = globalThis.localStorage) {
  const data = {};
  for (let i = 0; i < storage.length; i++) { const k = storage.key(i); if (usable(k)) data[k] = storage.getItem(k); }
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  let s = ''; for (const b of bytes) s += String.fromCharCode(b);
  return HEAD + btoa(s);
}

/** 코드 → { 키: 값 }. 깨진 코드면 null (저장소는 건드리지 않는다) */
export function parseBackup(code) {
  try {
    const t = String(code).replace(/\s+/g, '');
    if (!t.startsWith(HEAD)) return null;
    const data = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.slice(HEAD.length)), (c) => c.charCodeAt(0))));
    const out = {};
    for (const [k, v] of Object.entries(data)) { if (!usable(k) || typeof v !== 'string') return null; JSON.parse(v); out[k] = v; }
    return Object.keys(out).length ? out : null;
  } catch { return null; }
}

export function importBackup(code, storage = globalThis.localStorage) {
  const data = parseBackup(code);
  if (!data) return false;
  const before = {};
  for (let i = 0; i < storage.length; i++) { const k = storage.key(i); if (usable(k)) before[k] = storage.getItem(k); }
  try {
    for (const k of Object.keys(before)) storage.removeItem(k);
    for (const [k, v] of Object.entries(data)) storage.setItem(k, v);
    return true;
  } catch { // 저장 공간 부족 등: 원래 저장으로 되돌린다
    try { for (const k of Object.keys(data)) storage.removeItem(k); for (const [k, v] of Object.entries(before)) storage.setItem(k, v); } catch { /* 무시 */ }
    return false;
  }
}
