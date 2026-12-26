// 공 치는 소리는 전부 그 자리에서 만든다. 박수·책장·분필·나무 소리만 카툰판에서 녹음 파일(cel/snd, CC0)을 쓴다
let base = null; const bank = {};
/** 카툰판이 켜질 때 한 번 부른다. 파일이 없거나 늦으면 그 소리만 빠진다 */
export function useSamples(dir) { base = dir; if (ac) loadSamples(); }
function loadSamples() { for (const n of ['clap', 'cheer', 'page', 'chalk', 'knock']) fetch(new URL(`${base}/${n}.mp3`, import.meta.url)).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject())).then((b) => ac.decodeAudioData(b)).then((b) => { bank[n] = b; }).catch(() => {}); }
function sample(n, vol, at = 0) { if (!ac || !bank[n]) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = bank[n]; g.gain.value = vol; s.connect(g).connect(out); s.start(ac.currentTime + at); }
let ac = null, out = null, noise = null, on = true;
export function setSound(v) { on = v; if (out) out.gain.value = on ? 0.5 : 0; }
export function unlock() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  ac = new C(); out = ac.createGain(); out.gain.value = on ? 0.5 : 0; out.connect(ac.destination);
  noise = ac.createBuffer(1, ac.sampleRate * 0.3, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  if (base) loadSamples();
}
function tone(f, f2, len, vol, type = 'square', at = 0) {
  if (!ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len);
}
function hiss(len, vol, f, at = 0) {
  if (!ac) return; const t = ac.currentTime + at, s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noise; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = 1.2; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
  s.connect(q).connect(g).connect(out); s.start(t); s.stop(t + len);
}
export const sfx = {
  hit(grade, streak = 0) { const up = 2 ** (Math.min(streak, 12) / 12); if (grade === 0) { tone(980 * up, 520 * up, 0.07, 0.5, 'triangle'); hiss(0.05, 0.6, 3600); tone(1960 * up, 1900 * up, 0.12, 0.09); } else if (grade === 1) { tone(620, 380, 0.06, 0.4, 'triangle'); hiss(0.04, 0.3, 2400); } else { tone(260, 150, 0.09, 0.4, 'triangle'); hiss(0.07, 0.3, 700); } },
  opp() { tone(520, 330, 0.05, 0.25, 'triangle'); hiss(0.03, 0.15, 2000); },
  bounce() { tone(420, 300, 0.035, 0.14, 'sine'); },
  tap(n) { tone(150 + n * 20, 60, 0.09, 0.7, 'triangle'); hiss(0.03, 0.35, 500); },
  read() { tone(880, 440, 0.12, 0.16); tone(440, 220, 0.2, 0.16, 'square', 0.1); },
  whiff() { hiss(0.18, 0.4, 900); },
  fuse() { tone(220, 880, 0.16, 0.2, 'triangle'); tone(880, 880, 0.12, 0.12, 'square', 0.12); tone(1320, 1320, 0.26, 0.12, 'square', 0.2); },
  chance() { tone(660, 660, 0.09, 0.14); tone(990, 990, 0.18, 0.14, 'square', 0.09); },
  finish() { tone(180, 40, 0.5, 0.8, 'triangle'); hiss(0.3, 0.8, 1400); tone(1400, 300, 0.25, 0.2); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.16, 0.13, 'square', i * 0.09)); },
  lose() { tone(330, 311, 0.25, 0.12); tone(247, 220, 0.5, 0.12, 'square', 0.22); },
  lamp() { hiss(0.03, 0.5, 1200); tone(120, 80, 0.04, 0.4, 'triangle'); },
  ui() { tone(700, 900, 0.05, 0.12); },
  clap(big) { sample(big ? 'cheer' : 'clap', big ? 0.9 : 0.6, 0.15); },
  page() { sample('page', 0.7); },
  chalk() { sample('chalk', 0.6); },
  knock() { sample('knock', 0.9); },
};
