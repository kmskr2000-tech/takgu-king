// 벽치기 시제품: 화면·입력·연출. 규칙은 전부 sim.js 에 있다.
import * as WARM from './warm.js?v=42';
import { ballX, COUNTER, createMatch, flown, DT, FUSE, KING, kingMatch, LANES, NIGHTS, REACH, RIVALS, SERIOUS, SHOTS, stageOf, STOP_BEFORE } from './sim.js?v=42';
import { Cam } from './cam.js?v=42';
import { HD } from './hd.js?v=42';
import * as TN from './toon.js?v=42';
import { ART, child, loadArt, prop, propSize } from './art.js?v=42';
import { canvasOf, col, drawFigure, HDS, panel, rect, text, textW } from './gfx.js?v=42';
import * as LG from './league.js?v=42';
import { bakeHall, drawNet, NEAR, project, setNear } from './scene.js?v=42';
import { POSES } from './sprites.js?v=42';
import { setSound, sfx, unlock, useSamples } from './audio.js?v=42';
import * as FLOW from './flow.js?v=42';
import { backdrop, board, howto, icon as uiIcon, pingpong, racket, RUG, signed, swatch, table } from './ui.js?v=42';
import * as GYM from './gym.js?v=42';
import { BASE as CAMP, levelOf, nextBase } from './base.js?v=42';
import { deal, FUSES, HANDS, ICON, nameOf, nightTune, SLOTS } from './hands.js?v=42';
import * as PL from './ploy.js?v=42';
import { cue, giver, LEARN, MASTER, mastered, record } from './learn.js?v=42';
import { LADDER, NEED } from './flow.js?v=42';
import { newCareer, openSeason, slotsOf, thaw, yearOf } from './career.js?v=42';
import { AIR, FOES, PLOY, TYPES } from './foes.js?v=42';
import { lookOf as faceOf, makeSeason } from './season.js?v=42';
import * as PZ from './prize.js?v=42';
import { endScene, mark as taughtNow, OLD, WEAR } from './story.js?v=42';
import * as COMIC from './comic.js?v=42';
import { prop as storyProp, load as loadProps } from './props.js?v=42';
import * as GOAL from './road.js?v=42';
import * as SG from './sign.js?v=42';
import * as CL from './closet.js?v=42';
import { makeLobby } from './lobby.js?v=42';
import { makeFlatLobby } from './flatlobby.js?v=42';

if (/[?&]full\b/.test(location.search)) { loadProps(); SG.load(); }
const cv = document.getElementById('c'), ui = cv.getContext('2d'); let q = ui;
// 입체 도트 화면(?hd=1). 배경과 인물은 뒤의 WebGL 판이, 글자와 단추는 앞의 판이 그린다. 못 켜는 기기는 원래 화면으로 간다
let hd = null; const { TOON } = TN;
if (/[?&]full\b/.test(location.search) && !/[?&]style=dot\b/.test(location.search)) try { await TN.loadToon(42, !/[?&]style=toon\b/.test(location.search)); useSamples('cel/snd'); const g = document.getElementById('g'); hd = new TN.ToonView(g); if (!TOON.flat) for (const c of [g, cv]) c.style.imageRendering = 'auto'; else document.body.style.background = '#cbc5c2'; g.style.display = 'block'; ART.on = HDS.on = true; setNear(60); } catch (e) { console.warn('toon', e.message); TOON.on = false; hd = null; } // 전체판은 납작한 도트 화면. ?full=1&style=toon 은 카툰 화면, &style=dot 은 옛 도트 화면 그대로
if (!hd && /[?&](hd|full)\b/.test(location.search)) try { const g = document.getElementById('g'); hd = new HD(g); g.style.display = 'block'; if (sessionStorage.getItem('takgu.nohd')) throw new Error('lost'); g.addEventListener('webglcontextlost', () => { sessionStorage.setItem('takgu.nohd', '1'); location.reload(); }); HDS.on = true; HDS.cast = (x, y) => hd.figs.push([x, y, 11, 0]); } catch (e) { console.warn('hd', e); hd = null; }
if (hd && !TOON.on) try { await loadArt(28); } catch (e) { console.warn('art', e.message); }
let U = hd ? 2 : 1, tilt = [0, 0];
const base = () => { if (TOON.on && q === hd.q) { over(0); return; } q.setTransform(U, 0, 0, U, tilt[0] * U, tilt[1] * U); };
/** 방을 깐다. 이 뒤로 그리는 것은 인물 층에 올라간다 */
function room(kind, img, look = 0) { if (!hd) { if (look) { q.drawImage(img, 0, 0, W, look + 2, 0, 0, W, look + 2); q.drawImage(img, 0, look); } else q.drawImage(img, 0, 0); return; } hd.kind = kind; hd.look = look; hd.glow = lookNow('light'); q = hd.q; base(); if (TOON.on) { const t = { brick: lookNow('table'), hall: 'blue', gym: 'blue', arena: 'green', world: 'wine', shore: 'green', alley: 'black', beach: 'blue' }[kind]; if (TOON.flat && t) { hd.room(kind, { hall: 'green', gym: 'green', arena: 'black' }[kind] ?? t); return; } hd.room(kind, t); } }
/** 글자 밑에 까는 어두운 띠 */
function plate(x, y, w, h) { if (ART.on) { board(q, x - 1, y - 1, w + 2, h + 2, 'wood', { depth: 1, quiet: true, plain: true }); return; } if (!hd) { rect(q, x, y, w, h, 'k'); return; } x = Math.round(x); w = Math.round(w); q.fillStyle = '#0b0d18'; q.globalAlpha = 0.74; q.fillRect(x + 1, y, w - 2, h); q.fillRect(x, y + 1, 1, h - 2); q.fillRect(x + w - 1, y + 1, 1, h - 2); q.globalAlpha = 0.45; q.fillStyle = '#c9a26a'; q.fillRect(x + 1, y + h - 0.5, w - 2, 0.5); q.globalAlpha = 1; }
const cam = new Cam(); cam.flat = TOON.on; let shotId = '', aimed = false, frameDt = 0;
/** 방의 자리를 화면 자리로. 앞 판에 그리는 말풍선, 글자가 인물을 따라가게 한다 */
const at2 = (x, y) => (hd ? cam.at(x, y) : [x, y]);
/** 앞 판에 그리되 카메라를 따라 움직인다. y: 그 물건의 자리 */
const over = (y) => { if (!hd) return; if (TOON.flat) { if (y) q = hd.q; q.setTransform(U, 0, 0, U, 0, 0); return; } if (!TOON.on || y) q = ui; const c = cam.view, k = U * c.z; q.setTransform(k, 0, 0, k, (W / 2 - (c.x + c.t / cam.depth(y)) * c.z + tilt[0]) * U, (H / 2 - c.y * c.z + tilt[1]) * U); };
const camOn = () => save.opt.cam ?? !matchMedia('(prefers-reduced-motion: reduce)').matches;
/** 이번 장면의 카메라를 정한다. id 가 바뀌면 from 자리로 장면을 자르고, 그 뒤로 to 로 다가간다. 방을 그리기 전에 부른다 */
function aim(id, to = {}, w = 4, from = null) {
  if (!hd) return; aimed = true; cam.set(W, H, oy, m?.R.wall || screen !== 'match' ? 1.752 : 1.924); if (!camOn()) { cam.cut(); return; }
  if (id !== shotId) { shotId = id; if (from) cam.cut(from); } cam.to(to, w, frameDt);
}
/** 인물 층으로 돌아간다 */
const stage = () => { if (hd) { q = hd.q; base(); } };
/** 경기 카메라: 공과 민구를 따라 흐르고, 기회에 다가가고, 점수가 나면 이긴 쪽을 잡는다 */
function matchCam() {
  const b = m.ball, live = b && m.phase !== 'point', px = m.R.wall ? ox : ox + project(m.oppX, 1.08)[0], hx = ox + project(m.heroX, HIT_Y)[0], t = (m.heroX - 50) * 0.055 + (live ? (ballX(b) - 50) * 0.03 : 0), id = `m${mode.serial}`, from = m.R.wall || introT > 0 ? null : { z: 1.75, x: px, y: oy + 96 };
  if (introT > 0) return aim('card', {}, 9, {});
  if (m.over) return overT < 1.1 ? aim(id, m.winner === 'me' ? { z: 1.55, x: hx - 6, y: oy + 250 } : { z: 1.6, x: px, y: oy + 108 }, 5) : aim('end', {}, 9, {});
  if (m.phase === 'point' && !m.R.wall && m.timer < 1.36 && m.timer > 0.42) return aim(id, mode.took === 'me' ? { z: 1.3, x: hx * 0.6 + ox * 0.4, y: oy + 236 } : { z: 1.34, x: px * 0.6 + ox * 0.4, y: oy + 112 }, 5.5);
  if (m.chance && !m.R.wall) return aim(id, { z: 1.15, x: px * 0.3 + ox * 0.7, y: oy + 158, t: t * 1.2 }, 6);
  const close = m.to && Math.max(m.score.me, m.score.opp) >= m.to - 1 && !m.R.wall ? 0.025 : 0;
  aim(id, { z: (m.phase === 'out' ? 1.085 : 1.055) + close, y: oy + 160 + (m.phase === 'out' ? -5 : 4), t }, 4.2, from);
}
/** 여기부터는 조명을 받지 않는 앞 판 */
const front = () => { if (hd) { q = ui; base(); } };
let W = 180, H = 320, S = 2, ox = 90, oy = 0, brick = null, alley = null;
const halls = new Map(), PLACE = 'hall';
let hdK = +new URLSearchParams(location.search).get('hd') || 4; const hdAuto = hdK < 2; if (hdAuto) hdK = 4;
/** 느린 기기에서는 배경 화질을 한 단계씩 낮춘다 */
const pace = { n: 0, sum: 0 }; function keepPace(ms) { if (TOON.flat) return; if (TOON.on) { if (ms > 250 || toonK <= 3) return; pace.n += 1; pace.sum += ms; if (pace.n < 120) return; if (pace.sum / pace.n > 24) { toonK = Math.max(3, Math.min(toonK, U) - 1); layout(); } pace.n = 0; pace.sum = 0; return; } if (!hdAuto || ART.on || hdK <= 2 || ms > 250) return; pace.n += 1; pace.sum += ms; if (pace.n < 90) return; if (pace.sum / pace.n > 21) { hdK = Math.min(hdK, S) - 1; layout(); } pace.n = 0; pace.sum = 0; }
const hallKey = (r) => mode?.place ?? PLACE;
const hallOf = (r) => { if (hd) return null; const k = hallKey(r); if (!halls.has(k)) halls.set(k, bakeHall(W, H, ox, oy, { theme: k })); return halls.get(k); };
let toonK = 6; // 카툰 화면의 한 칸은 많아야 화소 여섯 개. 느린 기기에서는 줄인다
function layout() {
  const dpr = window.devicePixelRatio || 1, dw = innerWidth * dpr, dh = innerHeight * dpr;
  S = Math.max(1, Math.floor(Math.min(dw / 180, dh / 320)));
  if (TOON.flat) { S = Math.min(dw / 180, dh / 320); /* 정수 배로 화면이 많이 비면 꽉 채우는 쪽 */ const e = Math.floor(S / 2) * 2; if (Math.min(1, 240 * e / dw) * Math.min(1, 420 * e / dh) > 0.7) S = e; } else if (TOON.on) S = Math.min(dw / 180, dh / 320, 8); else if (ART.on && S > 1) S -= S % 2; // 점 하나가 언제나 정수 화소가 되게
  W = Math.min(240, Math.max(180, Math.floor(dw / S))); H = Math.min(420, Math.max(320, Math.floor(dh / S)));
  if (TOON.flat) U = 2; else if (TOON.on) U = Math.min(S, toonK); cv.width = Math.round(W * U); cv.height = Math.round(H * U); cv.style.width = `${W * S / dpr}px`; cv.style.height = `${H * S / dpr}px`;
  ox = Math.floor(W / 2); oy = Math.floor((H - 320) * 0.5); ui.imageSmoothingEnabled = false; if (hd) { hd.size(W, H, ox, oy, TOON.on ? U : ART.on ? S : Math.min(S, hdK)); HDS.layer = hd.q; HDS.ui = ui; for (const k of ['width', 'height']) hd.cv.style[k] = cv.style[k]; return; }
  halls.clear(); brick = bakeHall(W, H, ox, oy, { wall: true }); alley = bakeHall(W, H, ox, oy, { wall: true, table: false });
}

// ── 저장 ─────────────────────────────────────────────
const PARAM = new URLSearchParams(location.search), TEST_LEAGUE = PARAM.has('league'), TEST_KING = PARAM.has('king'), FULL = PARAM.has('full'), TEST_GROW = !FULL && PARAM.has('hand'), TEST_NIGHT = !FULL && (TEST_GROW || TEST_LEAGUE || TEST_KING || PARAM.has('night')); // full 은 처음부터 끝까지 이어지는 전체판, 나머지는 밤이나 왕 자리를 바로 열어 보는 시험 주소. 본 저장과 따로 둔다
const KEY = FULL ? 'takgu.wall.career' : TEST_GROW ? 'takgu.wall.hand' : TEST_LEAGUE ? 'takgu.wall.league' : TEST_KING ? 'takgu.wall.king' : TEST_NIGHT ? 'takgu.wall.night' : 'takgu.wall.v1';
const BASE = TEST_NIGHT ? { tut: true, tech: ['cut', 'drive', 'jab', 'read'], wins: { sunja: 1, haneul: 1, docheol: 1, yuna: 1, xeno: 1 }, ...(TEST_LEAGUE ? { hung: ['sunja', 'haneul'] } : TEST_KING ? { hung: ['sunja'] } : {}) } : {};
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const save = FLOW.load(read(KEY), FULL ? FLOW.newCareerSave(read('takgu.wall.full')) : BASE); // 전체판은 승급 리그다. 앞선 판의 저장은 지우지 않고 탁구장과 설정만 가져온다
if (FULL) { GYM.careerItems(); thaw(save.career); PZ.backfill(save); } // 시 리그가 없던 때의 '준비 중' 저장을 풀어 준다
if (FULL && !read(KEY)?.scout) { save.scout = 1; if (save.tut && save.wins.sunja) save.recap = true; } // 주인공이 외계 정찰병이 되기 전의 저장에 한 번만 알린다
const LATE = TEST_GROW ? ['dues', 'ending', 'finale'].filter((id) => !save.seen.includes(id) || id === 'ending' && !save.ended) : []; save.ended = true; // 이 셋은 시험 주소에서도 때가 되면 한 번 보여준다. 'ending' 은 예전 저장에 본 것으로 잘못 적혀 있어 한 번 지운다
if (TEST_NIGHT) { save.seen = ['intro', ...FLOW.SCENES.map((c) => c.id).filter((c) => !LATE.includes(c))]; save.used = Object.keys(FLOW.THINGS); } // 시험 주소는 장면을 건너뛴다
if (TEST_GROW || FULL) save.gym ??= GYM.newGym({ ...save, wins: {} }); // 한 수와 자라는 탁구장은 시험 주소에서 먼저 켠다
const HANDY = TEST_GROW || FULL, own = (id) => GYM.owns(save.gym, id), seenItem = (id) => GYM.shown(save.gym, id);
const PACES = [['느리게', 1.16], ['보통', 1.08], ['빠르게', 1]], paceNow = () => (HANDY ? save.opt.pace ?? 1 : 2); // 상대 공 빠르기
let trial = null; // 꾸미기에서 대 보고 있는 것 [종류, 이름]
function lookNow(kind) { return trial?.[0] === kind ? trial[1] : GYM.lookOf(save.gym, kind); }
setSound(save.opt.snd); const buzz = (ms) => { if (save.opt.vib) navigator.vibrate?.(ms); };
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* 저장 못 해도 진행 */ } };

const SAY = {
  sunja: { intro: '사람 공은 벽하고 달라.', loss: '네트에 다 걸리지? 다시 와.', win: '십 년 키운 보람 있네.', hint: '깔린 공은 늦게 온다. 보고 떼.' },
  haneul: { intro: '3초면 끝나요.', loss: '근데 왜 웃어요?', win: '…다시 해요. 다시!', hint: '빠른 공은 커트로 띄운 뒤 구석.' },
  docheol: { intro: '셋에 칠 것 같죠? 난 둘에요.', loss: '식기 전에 한 잔 하시죠.', win: '이 기분, 7년 만이에요.', hint: '쫓지 말고 발소리를 들어요.' },
  yuna: { intro: '당신 데이터는 다 있어요.', loss: '예측대로네요.', win: '…노트에 없는 공이었어요.', hint: '한쪽으로 쌓았다가, 반대로.' },
  xeno: { intro: '제발, 끝까지 넘겨 줘요.', loss: '…여기까지군요.', win: '…저기, 한 판 더. 다시요.', hint: '커트엔 드라이브, 드라이브엔 커트.' },
};
const TECH = { cut: { name: '커트', how: '떼면서 아래로 튕기기', from: 'sunja' }, drive: { name: '드라이브', how: '떼면서 위로 튕기기', from: 'haneul' },
  jab: { name: '찌르기', how: '몸쪽에 딱 맞히면 다음 공이 느려진다', from: 'docheol' }, read: { name: '읽기', how: '다음 공이 올 자리가 미리 보인다', from: 'yuna' } };
const isOpen = (r) => FLOW.isOpen(save, r);
const STUDY = { cut: 0, drive: 0, jab: 1, read: 1 }; // 이 판정까지 '잘 받아냈다'로 친다. 드물게 오는 공은 너그럽게
const techOf = (r) => (RIVALS[r].tech === undefined ? RIVALS[r].sig : RIVALS[r].tech); // 이 상대에게서 베낄 기술. 제노에게는 없다
const techNow = () => (mode.foe ? TYPES[mode.foe.type].tech : techOf(mode.rival));
// 상대마다 다른 규칙 두 줄, 띠 색 둘
const RULE = {
  sunja: ['느리게 깔리는 커트를 보고 뗀다.', '먼 구석으로 뛰게 하면 흔들린다.'], haneul: ['빠른 공이 구석으로 온다.', '커트로 띄우면 기회가 온다.'],
  docheol: ['발 구르기: 1번 빠름, 3번 느림.', '빨간 공은 옆으로 비켜서 친다.'], yuna: ['내가 자주 보낸 쪽으로 미리 뛴다.', '노트에 불 켜진 칸을 피해 친다.'],
  xeno: ['방향도 기술도 그대로 돌아온다.', '상성을 이어 템포를 채우면 뚫린다.'],
};
const BAND = { sunja: ['P', 'p'], haneul: ['U', 'u'], docheol: ['R', 'r'], yuna: ['p', 'q'], xeno: ['n', 'y'] };
const FRAME = { sunja: 'q', haneul: 'v', docheol: 'O', yuna: 'a', xeno: 'g' };
// 라켓: 그냥 뗐을 때 나가는 타구가 다르다
const RACKET = {
  minku: { name: '민구의 라켓', base: 'wall', c: ['r', 'R'], say: ['그냥 떼면 벽 리턴.', '넉넉한 박자로 받아 넘긴다.'] },
  haneul: { name: '하늘의 라켓', base: 'drive', c: ['u', 'U'], say: ['그냥 떼도 드라이브. 세다.', '박자가 좁고 어긋나면 실점.'] },
  ...(FULL ? { sunja: { name: '순자의 라켓', base: 'cut', c: ['p', 'P'], say: ['그냥 떼도 커트.', '파란 공에 강하다.'] },
    docheol: { name: '도철의 라켓', base: 'wall', hand: 'serve', c: ['O', 'R'], say: ['그냥 떼면 벽 리턴.', '박자 서브가 붙어 있다.'] }, yuna: { name: '유나의 라켓', base: 'cut', hand: 'shake', c: ['q', 'p'], say: ['그냥 떼도 커트.', '흔들기가 붙어 있다.'] },
    xeno: { name: '제노의 라켓', base: 'drive', hand: 'chain', c: ['y', 'o'], say: ['그냥 떼도 드라이브.', '정타 사슬이 붙어 있다.'] } } : {}),
};
const PEG = { sunja: ['p', 'P'], docheol: ['O', 'R'], yuna: ['q', 'p'], xeno: ['y', 'o'], ...Object.fromEntries(Object.entries(RACKET).map(([k, v]) => [k, v.c])) };
const DEEP = { // 진심일 때의 대사와 규칙
  sunja: { intro: '십 년 만에 제대로 친다.', hint: '색부터 봐. 그다음에 쳐.', rule: ['커트 사이에 드라이브를 섞는다.', '공 색을 보고 맞는 기술로 받는다.'] },
  haneul: { intro: '이제 완급도 있어요.', hint: '하얀 공은 한 박자 늦어요.', rule: ['느린 하얀 공을 섞는다.', '박자 말고 공을 보고 뗀다.'] },
  docheol: { intro: '발소리는 없습니다.', hint: '튀는 순간 색을 봐요.', rule: ['발을 구르지 않는다.', '공 색은 튄 뒤에만 보인다.'] },
  yuna: { intro: '노트는 덮었어요. 외웠거든요.', hint: '두 번 쌓고, 반대로.', rule: ['노트를 보여 주지 않는다.', '최근 세 공으로 미리 뛴다.'] },
  xeno: { intro: '한 박자 늦게 돌려줄게요.', hint: '두 공 전에 뭘 쳤죠?', rule: ['방금 말고 그 앞 공이 돌아온다.', '커트 둘, 드라이브 둘로 이어 친다.'] },
};
/** 그 대회 주인의 한마디, 자기 대회가 아닌 사람의 한마디, 진심으로 치고 진 사람의 한마디 */
const BET_SAY = { sunja: '삼십 년, 내 대회다.', haneul: '시에서는 완급도 써요.', docheol: '전국은 발소리 없이.', yuna: '노트는 외우고 왔어요.', xeno: '타이틀, 걸고 칠게요.' };
const WARM_SAY = { haneul: '오늘은 몸만 풀게요.', docheol: '저는 아직 구경꾼입니다.', yuna: '오늘은 적기만 할게요.', xeno: '결승에서 기다릴게요.' };
const LOST_SAY = { sunja: '…그래. 이 맛이었지.', haneul: '아, 진짜! …한 번만 더요.', docheol: '박자를 뺏겼군요.', yuna: '외운 것도 소용없네요.', xeno: '…졌네요.' };
// 사인볼: 왕 자리에서만 얻는다. 하나에 차림이나 탁구장 물건이 하나씩 열린다
const BALLS = {
  wall: { name: '벽만으로', from: 'sunja', c: 'a', how: '커트와 드라이브 없이 이긴다', gift: '보라 조끼', wear: ['top', 'purple'] },
  fast: { name: '더 빠르게', from: 'haneul', c: 'v', how: '세 점 모두 드라이브로 끝낸다', gift: '파란 저지', wear: ['top', 'blue'] },
  aside: { name: '비켜서기', from: 'docheol', c: 'r', how: '몸쪽 공 두 번을 비켜 치고 이긴다', gift: '빨간 운동복', wear: ['top', 'red'] },
  blank: { name: '노트 밖', from: 'yuna', c: 'q', how: '한 번도 안 읽히고 이긴다', gift: '분홍 저지', wear: ['top', 'pink'] },
  mirror: { name: '거울 깨기', from: 'xeno', c: 'w', how: '첫 바퀴에서 3 대 0으로 이긴다', gift: '흰 유니폼', wear: ['top', 'white'] },
  fresh: { name: '새 공 그대로', c: 'O', how: '공을 안 깨고 5명을 돌려보낸다', gift: '금색 머리띠', wear: ['band', 'gold'] },
  six: { name: '여섯 번의 딱', c: 'O', how: '한 랠리에서 딱을 여섯 번 잇는다', gift: '금색 고무', wear: ['rubber', 'gold'] },
  lap1: { name: '한 바퀴', c: 'y', how: '한 번에 5명을 돌려보낸다', gift: '기록 칠판' },
  lap2: { name: '두 바퀴', c: 'y', how: '한 번에 10명을 돌려보낸다', gift: '손님들의 박수' },
  lap3: { name: '세 바퀴', c: 'y', how: '한 번에 15명을 돌려보낸다', gift: '나무 현판' },
  mask: { name: '사람 가면', c: 'l', gift: '사람 가면', wear: ['face', 'human'] }, // 전체판의 납작한 도트에서만. 나머지 화풍의 주인공은 처음부터 사람이다
};
const BALL_IDS = FULL ? Object.keys(WEAR).filter((id) => id !== 'mask' || TOON.flat) : Object.keys(BALLS), has = (b) => (FULL ? !!WEAR[b]?.[0](save) : save.balls.includes(b));
const plain = (v) => (v && (TOON.flat || !CL.GOODS[v]) ? v : ''); // 새 옷은 납작한 도트에만 있다. 나머지 화풍은 예전 것만 입는다
const heroKey = (w = save.wear) => ['minku', plain(w.top), plain(w.band), plain(w.rubber), ...(TOON.flat && (w.face || w.pants) ? [w.face ?? '', w.pants ?? ''] : [])].join(':');
/** 지금 쓴 것의 효과. 새 물건은 납작한 도트에만 있으니 나머지 화풍에서는 없다 */
const gearOf = (slot) => (FULL && TOON.flat && CL.GEAR[save.wear[slot]]) || null;
const hitFx = () => (TOON.flat && CL.FX[save.wear.fx] ? save.wear.fx : null);

// ── 상태 ─────────────────────────────────────────────
let screen = TEST_NIGHT ? 'gym' : 'title', mode = null, m = null, now = 0, stopT = 0, shake = 0, sil = 0, overT = 0, introT = 0, paused = false;
let hero = { a: 'idle', t: 0, len: 0 }, opp = { a: 'idle', t: 0, len: 0, face: null };
let parts = [], pops = [], trail = [], marks = [], buttons = [], drill = null, netSway = 0, lastPoise = 1, flash = 0;
const play = (who, a, len) => { who.a = a; who.t = 0; who.len = len; };

// 화면 넘기기: 검은 띠가 덮고, 바꾸고, 걷힌다. to 는 화면 이름이나 할 일
let serial = 0, wipe = null, scene = null, setup = 0, introC = null;
const WIPE = 0.12;
const go = (to) => { if (to === 'guide') toast = null; if (!wipe) wipe = { t: 0, to: typeof to === 'function' ? to : () => { screen = to; m = null; } }; };
/** 탁구장에 들어온다. 기다리는 장면이 있으면 하나만 보여 준다 */
function beginScene(c) { scene = { ...c, t: 0, i: -1, bt: 0, clock: 0, came: {}, beats: FLOW.linesOf(c, save) }; if (!FULLPAGE.includes(scene.beats[0][0])) scene.beats = [['#walk'], ...scene.beats]; nextBeat(); c.take?.(save); if (!c.told && !c.replay) save.seen.push(c.id); if (c.id === 'moved') save.moved = 2; store(); }
/** 새 사람이 오는 장면이 줄줄이 밀려 있어도, 탁구장이 바뀐 것(회비, 공책, 선반)은 그 뒤에 하나씩 이어서 보여준다. 안 그러면 꾸미기가 한참 뒤에야 열린다 */
function sceneDone() { const was = scene; scene = null; if (was.after) { was.after(); return; } if (was.told) { save.career.told = was.told; store(); const c = FLOW.nextScene(save); if (c) beginScene(c); return; } if (was.to) { go(() => SEASON.open(was.to)); return; } const c = FLOW.nextScene(save); if (c && (c.must || was.must)) beginScene(c); }
function enterGym() { screen = 'gym'; trial = null; m = null; drill = null; relay = null; pick = null; paused = false; scene = null; const c = FLOW.nextScene(save); if (c && !save.recap) beginScene(c); }
const toGym = () => go(enterGym);
function runTask({ go: [kind, arg] }, quick = false) {
  const S = { pick: () => SEASON.open('pick'), cup: () => SEASON.open('cup'), final: () => SEASON.open('final'), table: () => SEASON.open('table'), cplay: SEASON.resume, reopen: SEASON.reopen, show: SEASON.show3, lesson: () => startLesson(arg) }[kind]; if (S) { S(); return; }
  if (kind === 'intro') { screen = 'intro'; introC = { i: 0, t: 0, n: 0 }; } else if (kind === 'drill') startDrill(arg); else if (kind === 'match') start(arg, { quick }); else if (kind === 'league') leagueOpenScreen(); else { screen = kind; m = null; }
}
/** 한 판이 끝난 뒤: 새로 온 사람이 있으면 탁구장, 아니면 바로 다음 할 일 */
const onward = () => (FLOW.mustSee(save) ? { label: '탁구장으로', run: toGym } : ((t) => ({ label: t.label, why: t.why, kind: t.go[0], run: () => go(() => runTask(t)) }))(FLOW.nextTask(save)));
function introEnd() { if (!save.seen.includes('intro')) save.seen.push('intro'); store(); startDrill('tutorial'); }

/** 지난 만화와 수첩, 결말을 다시 본다. 본 것으로 적지 않고, 끝나면 after */
function replay(lines, after, c = {}) { screen = 'gym'; m = null; beginScene({ id: 'replay', cast: {}, ...c, lines, replay: true, after }); }
const showEnding = (id) => { const c = endScene(id); replay(c.lines, () => go(enterGym), c); };

const introLen = (r) => (save.wins[r] || save.losses[r] ? 1.6 : 3.2); // 처음 만나는 상대는 규칙을 읽을 시간을 준다
const isDeep = () => !!mode?.deep || !!mode?.spar && !mode.foe || !!mode?.king?.deep || !!mode?.night && NIGHTS[save.night?.stage ?? 0].serious.includes(mode.rival);
function startNight(quick = false) {
  const stage = stageOf(save.hung); save.night ??= { stage, racket: save.racket, balls: NIGHTS[stage].balls, i: 0, score: null, ...(HANDY ? { seed: Date.now() >>> 0, hands: [], gone: [], shown: [], offer: null } : {}) }; store();
  const n = save.night, r = LADDER[n.i]; if (n.offer) { screen = 'hands'; m = null; card = null; drop = null; return; } start(r, { night: true, quick, place: FLOW.PLACES[n.stage], hands: n.hands, tune: nightTune(n.stage, r, n.hands), base: RACKET[n.racket].base, score: n.score });
}
// 왕 자리: 이긴 사람이 남고 도전자가 줄을 선다. run = 지금 도는 한 번(중간 저장 없음)
let run = null;
function kingNext(fresh = false) {
  if (fresh) run = { i: 0, n: 0, balls: KING.balls, got: [], before: save.king };
  const k = kingMatch(run.i, save.hung); start(k.rival, { king: k, tune: k.tune, base: RACKET[save.racket].base, score: k.score, to: k.to, cap: k.cap });
  introT = run.i === 0 ? 2.6 : 1.7;
}
function award(id) { if (has(id)) return; save.balls.push(id); run.got.push(id); mode.got.push(id); }
/** 이 판에서 한 일을 센다. 사인볼 조건은 전부 여기서 본다 */
function feat(e) {
  const f = mode.feat; if (e.type === 'hit') { if (e.shot !== 'wall') f.tech += 1; if (e.finish && e.shot === 'drive') f.drive += 1; if (e.streak >= 6) award('six'); } else if (e.type === 'oppHit' && e.kind === 'jam') f.jam += 1; else if (e.type === 'jammed') f.stuck += 1; else if (e.type === 'read') f.read += 1;
}
function kingEnd(win) {
  const f = mode.feat, r = mode.rival; mode.at = run.i; run.i += 1;
  if (win) {
    run.n += 1; save.king = Math.max(save.king, run.n);
    if (r === 'sunja' && !f.tech) award('wall'); if (r === 'haneul' && f.drive >= 3) award('fast'); if (r === 'docheol' && f.jam >= 2 && !f.stuck) award('aside'); if (r === 'yuna' && !f.read) award('blank'); if (r === 'xeno' && m.score.opp === 0) award('mirror');
    if (run.n >= 5 && run.balls === KING.balls) award('fresh'); if (run.n >= 5) award('lap1'); if (run.n >= 10) award('lap2'); if (run.n >= 15) award('lap3');
  } else run.balls -= 1;
  mode.over = run.balls <= 0;
}
// 리그
function leagueOpenScreen() { save.league ??= LG.newSeason(Date.now() >>> 0); store(); m = null; screen = save.league.tie ? 'board' : 'league'; }
let sel = null, relay = null;
function sendOut(who) {
  const L = save.league, p = LG.nowMan(L); L.tie.who = who; store(); sel = null;
  if (who === 'me') { const k = LG.matchFor(L.tie.foe, p); start(k.rival, { league: true, look: k.look, tune: k.tune, base: RACKET[save.racket].base, score: L.tie.score, place: [null, 'hall', 'gym', 'gym', 'arena'][L.tie.foe] }); } else { relay = { who, p, foe: L.tie.foe, even: LG.foresee(LG.MATES[who].style, p.style) === 'even', won: LG.mateWins(L, who), t: 0, rung: false }; screen = 'relay'; }
}
function leagueRecord(won) { const L = save.league, end = LG.record(L, won); if (L.done === 1) save.flags += 1; if (L.done && L.done <= FLOW.REP && !FLOW.repOK(save)) save.used.push('rep'); // 동네 대표
  store(); return end; }
const afterBoard = () => { m = null; screen = save.league.tie ? 'board' : 'tie'; };
function start(rival, opt = {}) {
  if (FULL && rival === 'sunja' && !save.wins.sunja && !opt.tune) opt = { ...opt, ...WARM.FIRST, tune: WARM.soften(RIVALS.sunja, WARM.levelOf(save)) }; /* 첫 판은 짧고 느긋하다 */
  drill = null; scene = null;
  why = learn = null; mode = { rival, ...opt, got: [], why: {}, feat: { tech: 0, drive: 0, jam: 0, stuck: 0, read: 0 } }; const wall = rival === 'wall';
  m = createMatch({ rival, ease: PACES[paceNow()][1], tune: opt.tune, base: opt.base, score: opt.score, hands: opt.hands ?? [], gear: wall ? {} : { ...gearOf('rubber'), ...(save.career?.cur?.lid && !opt.spar ? { lid: false } : {}) }, seed: (Date.now() ^ (save.marks * 2654435761)) >>> 0, techs: opt.techs ?? save.tech, first: wall ? 'opp' : 'me', ...(wall ? { to: 1e9, cap: 1e9 } : opt.to ? { to: opt.to, cap: opt.cap } : {}), ...(opt.seed ? { seed: opt.seed } : {}) });
  mode.serial = serial += 1; screen = 'match'; overT = 0; introT = wall || opt.quick ? 0 : opt.foe ? (opt.first ? 3.4 : 1.8) : introLen(rival); parts = []; pops = []; trail = []; paused = false; stopT = 0; sil = 0; lastPoise = 1;
  play(hero, 'idle', 0); play(opp, 'idle', 0); opp.face = null; ptr.id = null; ptr.release = null; ptr.fresh = true;
}
const DRILLS = { // who 가 벽 옆에 서서 말해 준다
  tutorial: [
    { need: 3, who: 'sunja', say: ['밀어서 따라가.', '꺾쇠 모이면 떼.'], thumb: 'drag', ok: (e) => e.type === 'hit' },
    { need: 3, who: 'sunja', target: true, say: ['뗄 때 옆으로 튕겨.', '표적 쪽으로.'], thumb: 'side', ok: (e) => e.type === 'mark' && e.on },
    { need: 2, who: 'sunja', say: ['이번엔 딱 맞게.', '딱 소리 나게.'], ok: (e) => e.type === 'hit' && e.grade === 0 },
  ],
  free: [{ need: Infinity, target: true, say: ['십 년을 친 벽. 표적을 맞혀 보자.'], ok: (e) => e.type === 'mark' && e.on }],
  cut: [{ need: 3, who: 'sunja', tech: 'cut', say: ['내 커트, 훔쳐 가.', '떼면서 아래로 튕겨.'], thumb: 'down', ok: (e) => e.type === 'hit' && e.shot === 'cut' && e.grade < 2 }],
  jab: [{ need: 3, who: 'docheol', target: true, say: ['몸쪽이 제일 아파요.', '표적을 맞혀 봐요.'], ok: (e) => e.type === 'mark' && e.on }],
  read: [{ need: 5, who: 'yuna', say: ['공은 정해진 데로 와요.', '초록 화살표를 봐요.'], ok: (e) => e.type === 'hit' && e.grade < 2 }],
  drive: [{ need: 3, who: 'haneul', tech: 'drive', say: ['따라 할 수 있어요?', '떼면서 위로 튕겨요.'], thumb: 'up', ok: (e) => e.type === 'hit' && e.shot === 'drive' && e.grade < 2 }],
};
const EASED = '다음 판은 공이 더 느리다';
const PRAISE = { tutorial: '됐다. 나랑 치자.', cut: '제법이네.', drive: '…어, 되네요.', jab: '아야. 그거예요.', read: '이제 보이죠?' };
const WALLBALL = { push: { T: 0.95, wide: 26 }, cut: { T: 1.03, wide: 26 }, drive: { T: 0.8, wide: 28 } };
const FEED = [{ name: '그냥' }, { name: '섞어', seq: ['cut', 'drive', 'push', 'drive', 'cut'] }, { name: '커트', seq: ['cut'] }, { name: '드라이브', seq: ['drive'] }];
/** 응용기 따라 치기 한 과. 가르쳐 주는 사람은 그 응용기를 보여 준 사람이다 */
function startLesson(id) {
  const L = LEARN[id]; start('wall', { drill: id, hands: [id], tune: L.tune?.(save) ?? null, techs: save.tech });
  drill = { name: id, i: 0, n: 0, target: L.target ? LANES[1] : LANES[2], done: 0, lesson: { ...L, who: giver(id), need: L.need ?? 3, target: !!(L.target || L.far), target_: L.target?.() } };
}
function startDrill(name) {
  const f = name === 'free' && own('basket') ? FEED[save.gym.feed] : null; start('wall', { drill: name, tune: f?.seq ? { seq: f.seq, balls: WALLBALL } : null, techs: TECH[name] ? [...save.tech, name] : save.tech });
  drill = { name, i: 0, n: 0, target: LANES[2], done: 0 };
}
const step = () => (drill ? drill.lesson ?? DRILLS[drill.name][drill.i] : null);
function learned() {
  const id = drill.name; drill.done = 2; pops.length = 0; sfx.win(); play(hero, 'fist', 1.4); if (!save.kit.includes(id)) { save.kit.push(id); taughtNow(save); } drill.put = !save.slot.includes(id) && save.slot.length < slotsOf(save.hung); if (drill.put) { save.slot.push(id); save.career?.cup?.base?.push(id); } store();
}
function drillEvent(e) {
  const s = step(); if (!s || drill.done || !s.ok(e)) return;
  drill.n += 1; sfx.ui(); if (drill.lesson) { if (s.target && !s.far) drill.target = s.target_[drill.n % 3]; if (drill.n >= s.need) learned(); return; } if (s.target) drill.target = LANES[[2, 0, 1, 0, 2, 1][drill.n % 6]];
  if (drill.n >= s.need) {
    if (drill.i + 1 < DRILLS[drill.name].length) { drill.i += 1; drill.n = 0; } else {
      drill.done = drill.name === 'tutorial' ? 2 : 1.6; sfx.win(); play(hero, 'fist', 1.4);
      if (drill.name === 'tutorial') save.tut = true;
      if (TECH[drill.name] && !save.tech.includes(drill.name)) { save.tech.push(drill.name); if (save.career) taughtNow(save); }
      store();
    }
  }
}

// ── 입력 ─────────────────────────────────────────────
const ptr = { id: null, x0: 0, hx0: 50, lane: 1, fromX: null, touch: false, x: 0, y: 0, hist: [], release: null, fresh: true };
const keys = new Set();
const toL = (e) => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height]; };
const hitButton = (x, y) => (wipe ? undefined : [...buttons].reverse().find((b) => x >= b.x - 2 && y >= b.y - 2 && x < b.x + b.w + 2 && y < b.y + b.h + 2));
addEventListener('pointerdown', (e) => {
  unlock(); ptr.touch = true; const [x, y] = toL(e), b = hitButton(x, y);
  if (b) { if (!ptr.btn) { b.down = true; ptr.btn = b; ptr.btnId = e.pointerId; } return; }
  if (ptr.id != null) return;
  Object.assign(ptr, { id: e.pointerId, x0: x, hx0: m ? m.heroX : 50, lane: 1, fromX: null, touch: true, x, y, hist: [[performance.now(), e.clientX, e.clientY, m ? m.heroX : 50]], fresh: false });
});
addEventListener('pointermove', (e) => { if (e.pointerId !== ptr.id) return; const [x, y] = toL(e); ptr.x = x; ptr.y = y; ptr.hist.push([performance.now(), e.clientX, e.clientY, m ? m.heroX : 50]); if (ptr.hist.length > 24) ptr.hist.shift(); });
const FLICK = 20, FLICK_MS = 90, GAIN = 1.25; // CSS px, ms, 손가락보다 민구가 조금 더 움직인다
const up = (e) => {
  if (ptr.btn && e.pointerId === ptr.btnId) { const [x, y] = toL(e), b = ptr.btn; ptr.btn = null; if (hitButton(x, y)?.id === b.id && e.type === 'pointerup') { sfx.ui(); b.go(); } return; }
  if (e.pointerId !== ptr.id) return; ptr.id = null;
  // 떼기 직전 90ms 의 손놀림이 스윙이다: 좌우로 튕기면 방향, 위아래로 튕기면 기술. 비스듬하면 둘 다
  const t = performance.now(), hist = ptr.hist, late = hist.findIndex((p) => t - p[0] <= FLICK_MS), h = late < 0 ? hist.at(-1) : hist[Math.max(0, late - 1)];
  const dx = e.clientX - h[1], dy = e.clientY - h[2], side = Math.abs(dx) >= FLICK && Math.abs(dx) > Math.abs(dy) * 0.45, tech = Math.abs(dy) >= FLICK && Math.abs(dy) > Math.abs(dx) * 0.45;
  ptr.lane = side ? (dx > 0 ? 2 : 0) : 1; ptr.fromX = side || tech ? h[3] : null;
  ptr.release = tech ? (dy > 0 ? 'cut' : 'drive') : 'wall';
};
addEventListener('pointerup', up); addEventListener('pointercancel', up);
addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('keydown', (e) => {
  if (e.repeat) return; unlock(); ptr.touch = false; keys.add(e.code);
  if (screen === 'match' && !m.over) { const r = { Space: 'wall', ArrowUp: 'drive', ArrowDown: 'cut' }[e.code]; if (r) { ptr.release = r; e.preventDefault(); } }
  if (e.code === 'Escape' && screen === 'match') paused = !paused;
  if (['Space', 'Enter'].includes(e.code) && !wipe) buttons.find((b) => b.main)?.go();
});
addEventListener('keyup', (e) => keys.delete(e.code));
const rest = () => { keys.clear(); if (screen === 'match' && !m.over && !window.__noPause) paused = true; };
addEventListener('blur', () => { if (!ptr.touch) rest(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) rest(); }); // 폰에서는 화면을 떠날 때만 쉰다

function input() {
  const i = {};
  const k = (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0);
  if (ptr.id != null) { i.held = true; i.target = ptr.hx0 + (ptr.x - ptr.x0) / 1.32 * GAIN; } else if (!ptr.touch) { i.held = true; if (k) i.move = k; }
  if (ptr.release) { i.lane = ptr.touch ? ptr.lane : 1 + k; if (ptr.touch && ptr.fromX != null) i.fromX = ptr.fromX; } // 키보드는 치는 순간 누르고 있는 화살표가 방향
  if (ptr.release) { i.release = ptr.release; ptr.release = null; }
  return i;
}

// ── 연출 ─────────────────────────────────────────────
const burst = (x, y, n, cols, sp = 70, fx = null) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = sp * (0.4 + Math.random()); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, t: 0, len: 0.18 + Math.random() * 0.25, c: cols[i % cols.length], fx, i }); } };
/** 경기 소식은 점수판 아래 띠 한 곳에 모은다. 띠가 없는 화면에서는 떠오르는 글자로 */
const tell = (say, c, pops) => { if (ART.on) why = { t: now, say, c, s: '' }; else pops(); };
const pop = (s, x, y, o = {}) => pops.push({ s, x, y, t: 0, len: 0.7, ...o });
const HIT_Y = -0.17;
function ballPos(b) {
  const k = b.t > b.T ? Math.min(1.25, b.t / b.T) : flown(b), x = ballX(b, k), bo = 0.66;
  let y, z; const inc = b.from === 'opp', y0 = inc ? 1.06 : HIT_Y, yb = inc ? 0.24 : 0.76, y1 = inc ? HIT_Y : 1.08;
  const lift = b.kind === 'chance' ? 44 : b.kind === 'cut' ? (inc ? 9 : 14) : b.kind === 'drive' || b.kind === 'kill' ? 10 : b.kind === 'finish' ? 4 : b.grade === 2 ? 34 : 19;
  if (k < bo) { const a = k / bo; y = y0 + (yb - y0) * a; z = 17 * (1 - a) + 4 * lift * a * (1 - a); } else { const a = (k - bo) / (1 - bo); y = yb + (y1 - yb) * a; z = (inc ? 15 : 17) * Math.min(1, a) + 4 * lift * 0.42 * a * (1 - Math.min(1, a)) - (a > 1 ? (a - 1) * 18 : 0); }
  const p = project(x, y, z), g = project(x, y, 0); return { x: p[0], y: p[1], f: p[2], gy: g[1], wy: y };
}
const CAUSE = { early: (v) => `${v}ms 일찍 뗐다`, late: (v) => `${v}ms 늦게 뗐다`, reach: () => '한 발 모자랐다', none: () => '떼지 않았다' };

/** 응용기에 입힌 효과. 손에 익은 것만 따로 입힐 수 있고, 안 입혔으면 고른 효과 하나를 같이 쓴다 */
const handFx = (id) => (TOON.flat && mastered(save, id) && CL.FX[save.skillFx?.[id]] ? save.skillFx[id] : null);
const oppAt = () => [ox + project(m.oppX, 1.08)[0], oy + project(m.oppX, 1.08, 30)[1]];
const splash = (fx, x, y, n = 10) => { parts.push({ flare: fx, x, y, t: 0, len: 0.34, k: 0.9 }); for (let i = 0; i < n; i++) parts.push({ x, y, vx: Math.cos(i * 0.63) * (40 + i * 6), vy: Math.sin(i * 0.63) * (40 + i * 6) - 30, t: 0, len: 0.5 + (i % 4) * 0.1, c: 'c', fx, i }); };
/** 이 공에 터진 응용기를 모두 센다. 열 번이면 손에 익는다 */
function bursts(ids) {
  if (m.R.wall) { mode.lit = { id: ids[0], t: now }; if (HANDS[ids[0]].pop) pop(HANDS[ids[0]].pop, ox, oy + 128, { color: 'y', font: 'b', k: 2, hot: true, len: 0.8 }); return; }
  for (const id of ids) {
    (mode.lits ??= {})[id] = now; if (!FULL || mode.spar) continue; const n = (save.skill?.[id] ?? 0) + (mode.bursts?.[id] ?? 0); (mode.bursts ??= {})[id] = (mode.bursts?.[id] ?? 0) + 1;
    if (n + 1 === MASTER) (mode.star ??= []).push(id); const fx = handFx(id); if (fx) splash(fx, ...oppAt());
  }
}
/** 합체기가 터졌다. 이름을 크게 부르고, 덤이 걸리면 한마디를 붙인다. 랠리는 멈추지 않는다 */
function fused(e) {
  const F = FUSES[e.id], ids = FUSE[e.id], first = FULL && !save.fuse?.[e.id] && !mode.found?.includes(e.id), [x, y] = oppAt(); (mode.rally ??= {})[e.id] = 1; mode.fuseLit = { ids, t: now }; for (const h of ids) (mode.lits ??= {})[h] = now;
  if (FULL && !mode.spar) { (mode.fuses ??= {})[e.id] = (mode.fuses?.[e.id] ?? 0) + 1; if (first) (mode.found ??= []).push(e.id); }
  why = null; pop(`${F.name}!`, ox, oy + 112, { color: 'y', font: 'b', k: 2, hot: true, len: 1.15, slow: true }); pop(first ? ids.map((h) => HANDS[h].name).join(' + ') : F.pop, ox, oy + 142, { len: 1.15, slow: true, note: true }); sfx.fuse(); shake = Math.max(shake, 3); cam.punch = Math.max(cam.punch, 0.03);
  const fx = [...new Set(ids.map(handFx).filter(Boolean))]; if (fx.length) fx.forEach((f, i) => splash(f, x + (i ? 8 : -8) * (fx.length - 1), y, 14)); else if (hitFx()) splash(hitFx(), x, y, 14); else burst(x, y, 18, ['y', 'c', 'O'], 110);
}
/** 랠리가 끝날 때마다 적어 둔다. 도중에 나가도 찾은 것은 남는다 */
function jot(end = false) {
  if (!FULL || mode.spar || m.R.wall) return; record(save, { bursts: mode.bursts, fuses: mode.fuses, foe: mode.foe?.id ?? mode.rival, ...(end ? { hands: mode.hands ?? [], base: RACKET[save.racket].base, end } : {}) });
  const say = mode.found?.length ? '합체기 발견!' : mode.star?.length ? `${nameOf(mode.star[0])}, 손에 익었다` : null; if (say) pop(say, ox, oy + 204, { len: 1.4, slow: true, box: true }); (mode.finds ??= []).push(...(mode.found ?? [])); mode.tot ??= {}; for (const id in mode.bursts ?? {}) mode.tot[id] = (mode.tot[id] ?? 0) + mode.bursts[id]; mode.bursts = {}; mode.fuses = {}; mode.found = []; mode.star = [];
}
function onEvent(e) {
  const HX = ox + project(m.heroX, HIT_Y)[0], HY = oy + project(50, HIT_Y)[1];
  if (e.type === 'hit') {
    study(e); play(hero, e.shot, 0.3); sfx.hit(e.grade, e.streak); const p = ballPos(m.ball), bx = ox + p.x, by = oy + p.y, fx = hitFx();
    if (e.grade === 0) { stopT = 0.066; buzz(12); shake = 2.2; if (fx && !e.finish) parts.push({ flare: fx, x: bx, y: by, t: 0, len: 0.2, k: 0.55 }); burst(bx, by, 12, ['c', 'y', 'O'], 70, fx); pop(e.shot === 'cut' ? '스윽!' : e.shot === 'drive' ? '쾅!' : '딱!', bx, by - 16, { color: 'y', font: 'b' }); if (m.streak >= 2) pop(`벽 ×${m.streak}`, HX, HY + 30, { color: 'O', font: 'b' }); } else if (e.grade === 1) { stopT = 0.02; burst(bx, by, 5, ['c', 'l'], 50, fx); pop('톡', bx, by - 14, { color: 'c' }); } else pop('빗맞음', bx, by - 14, { color: 'v' });
    if (e.mu === 'strong') { stopT += 0.04; burst(bx, by, 10, ['M', 'c'], 90); pop('상성!', bx, by - 32, { color: 'M', font: 'b', len: 0.9 }); } else if (e.mu === 'weak') pop('안 먹힌다', bx, by - 32, { color: 'l', len: 0.9 });
    if (e.grade === 0) cam.punch = Math.max(cam.punch, 0.018); if (e.finish) { cam.punch = 0.07; stopT = 0.12; sil = 0.17; shake = 6; sfx.finish(); if (fx) { parts.push({ flare: fx, x: bx, y: by, t: 0, len: 0.45 }); for (let i = 0; i < 14; i++) parts.push({ x: bx, y: by, vx: Math.cos(i * 0.45) * (50 + i * 5), vy: Math.sin(i * 0.45) * (50 + i * 5) - 30, t: 0, len: 0.7 + (i % 4) * 0.1, c: 'c', fx, i }); } play(opp, 'flail', 9); opp.face = 'hurt'; }
  } else if (e.type === 'serve') { play(hero, 'wall', 0.3); sfx.hit(e.grade); } else if (e.type === 'oppHit') {
    if (['breath', 'flip'].includes(e.move) && (e.move === 'breath' || !mode.flipT || now - mode.flipT > 9)) { mode.flipT = now; named(e.move); } sfx.opp(); if (!m.R.wall) { play(opp, m.chance ? 'flail' : e.veil ? 'wall' : e.kind === 'cut' || (e.kind === 'kill' && m.R.sig === 'cut') ? 'cut' : ['drive', 'kill', 'jam'].includes(e.kind) ? 'drive' : 'wall', m.chance ? 1.2 : 0.34); opp.face = m.chance ? 'hurt' : null; }
    if (['cut', 'drive', 'kill', 'jam', 'slow'].includes(e.kind) && !e.veil && !m.R.wall) { const p = project(m.oppX, 1.08); pop({ cut: '커트', drive: '드라이브', kill: '강타', jam: '몸쪽!', slow: '느린 공' }[e.kind], ART.on ? Math.min(W - 26, ox + p[0] + 40) : ox + p[0], oy + (m.R.rule === 'data' && !ART.on ? 124 : ART.on ? 104 : 72), { color: KIND[e.kind][0], len: 0.6, tag: ART.on }); }
    if (e.kind === 'chance') pop('찬스!', ox, oy + (mode.fuseLit && now - mode.fuseLit.t < 1 || now - (mode.roofT ?? -9) < 1.3 ? 176 : 150), { color: 'y', font: 'b', k: 2, len: 0.9 });
  } else if (e.type === 'tap') { sfx.tap(e.n); play(opp, 'step', 0.12); shake = Math.max(shake, 0.8);
  } else if (e.type === 'read') { sfx.read(); tell('읽혔다!', 'q', () => pop('읽혔다!', ox + project(m.oppX, 1.08)[0], oy + 56, { color: 'q', font: 'b', len: 0.9 }));
  } else if (e.type === 'ploy') { sfx.read(); named(e.id);
  } else if (e.type === 'broke') { sfx.chance(); tell(e.id === 'slide' ? '셋을 다 받았다!' : '한 수를 받아냈다!', 'M', () => pop('받아냈다!', HX, HY - 46, { color: 'M', font: 'b', len: 0.9 }));
  } else if (e.type === 'weather' || e.type === 'omen') { const s = m.sky, on = e.type === 'omen'; pop(s.dir ? (on ? '다음 점에 바람이 바뀐다' : '바람이 바뀌었다') : s.wet ? (on ? '다음 점에 한 칸 더 젖는다' : '젖은 칸이 둘이다') : on ? '다음 점에 자리를 바꾼다' : '자리를 바꿨다', ox, oy + 154, { len: 1.3, slow: true, note: true, icon: s.dir ? 'wind' : s.wet ? 'drop' : 'sun' });
  } else if (e.type === 'roof') { mode.roofT = now; sfx.fuse(); shake = Math.max(shake, 3); pop('지붕이 열린다!', ox, oy + 112, { color: 'y', font: 'b', k: 2, hot: true, len: 1.3, slow: true }); pop('바람과 해가 들어온다', ox, oy + 142, { len: 1.3, slow: true, note: true });
  } else if (e.type === 'jammed') { tell('몸에 붙었다', 'r', () => pop('몸에 붙었다', HX, HY - 46, { color: 'r', font: 'b', len: 0.9 }));
  } else if (e.type === 'hand') { mode.lit = { id: e.id, t: now }; (mode.rally ??= {})[e.id] = 1; if (HANDS[e.id].pop) tell(HANDS[e.id].pop, 'y', () => pop(HANDS[e.id].pop, ox + project(m.oppX, 1.08)[0], oy + 40, { color: 'y', font: 'b', len: 0.9 }));
  } else if (e.type === 'burst') bursts(e.ids);
  else if (e.type === 'fuse') fused(e);
  else if (e.type === 'dizzy') pop('어질어질', ox + project(m.oppX, 1.08)[0], oy + 104, { color: 'M', font: 'b', len: 0.8 });
  else if (e.type === 'guard' && e.gear) { sfx.knock(); shake = Math.max(shake, 1.5); if (mode.foe && !mode.spar && save.career.cur) { save.career.cur.lid = true; store(); } pop('막았다!', HX, HY - 62, { color: 'y', font: 'b', len: 1 });
  } else if (e.type === 'guard') { tell('버텼다!', 'M', () => pop('버텼다!', HX, HY - 46, { color: 'M', font: 'b', len: 0.9 }));
  } else if (e.type === 'jab') { tell('찔렀다!', 'M', () => pop('찔렀다!', ox + project(m.oppX, 1.08)[0], oy + (hd ? 128 : 56), { color: 'M', font: 'b', len: 0.8 }));
  } else if (e.type === 'tempo') { if (e.gain > 0) pop(e.gain > 1 ? '템포 +2' : '템포 +1', ox + project(m.oppX, 1.08)[0], oy + 56, { color: 'y', font: 'b' }); if (e.v >= 4) opp.face = 'hurt';
  } else if (e.type === 'bounce') { sfx.bounce(); const p = project(e.x, e.from === 'opp' ? 0.24 : 0.76); parts.push({ ring: true, x: ox + p[0], y: oy + p[1], t: 0, len: 0.25, f: p[2] }); if (e.wet) burst(ox + p[0], oy + p[1], 7, ['#a9c6e6', 'c'], 45); } else if (e.type === 'poise') { if (e.run && mode.hands?.includes('shake')) (mode.rally ??= {}).shake = 1; opp.face = null; shaken(e); if (e.dmg > 14) { play(opp, 'shake', 0.25); opp.face = 'hurt'; } } else if (e.type === 'chance') { sfx.chance(); stopT = 0.05; } else if (e.type === 'whiff') { sfx.whiff(); play(hero, 'whiff', 0.5); } else if (e.type === 'retoss') pop('다시 토스', HX, HY - 40, { color: 'l' });
  else if (e.type === 'point') {
    if (mode.won && e.who === 'me') for (const id in mode.rally ?? {}) mode.won[id] = (mode.won[id] ?? 0) + 1; mode.rally = {}; // 끼운 수가 터진 랠리를 딴 횟수
    jot(m.over); mode.took = e.who; const lost = e.who === 'opp'; if (mode.foe && !m.over && save.career.cur) { save.career.cur.score = [m.score.me, m.score.opp]; store(); } if (mode.night && !m.over) { save.night.score = [m.score.me, m.score.opp]; store(); } if (mode.league && !m.over) { save.league.tie.score = [m.score.me, m.score.opp]; store(); }
    if (!m.R.wall) {
      if (lost) { if (hero.a !== 'whiff') play(hero, 'whiff', 0.6); play(opp, 'fist', 1.2); opp.face = 'happy'; } else { play(hero, 'fist', 1.2); play(opp, e.cause.why === 'finish' ? 'kneel' : 'shake', 1.4); opp.face = e.cause.why === 'finish' ? 'down' : 'hurt'; if (e.cause.why === 'noTouch') pop('노터치!', ox, oy + 150, { color: 'y', font: 'b', k: 2, len: 1 }); }
      if (m.over) endMatch();
    }
    if (lost) mode.why[e.cause.why] = (mode.why[e.cause.why] ?? 0) + 1;
    if (lost) pop(CAUSE[e.cause.why]?.(e.cause.v) ?? '', ox, oy + 176, { color: 'c', len: 1.3, slow: true, box: true });
  }
}
/** 상대의 한 수 이름을 상대 머리 옆에 띄운다 */
function named(id) { const p = project(m.oppX, 1.08)[0]; pop(`${PLOY[id].name}!`, Math.max(34, ox + p - 40), oy + 76, { color: 'q', len: 0.9, tag: ART.on, font: 'b' }); }
function draw3(n, r, again = 0) { n.offer = deal(n.seed, n.i, r, { hands: n.hands, gone: n.gone, seen: n.shown, n: own('chair') ? 4 : 3, again }); n.from = r; }
/** 경기를 기록하고, 탁구장이 있으면 회비를 받는다 */
function endMatch() {
  const win = m.winner === 'me', r = mode.rival, first = !save.wins[r], fl = save.flags;
  if (mode.spar) { overT = 0.001; setTimeout(win ? sfx.win : sfx.lose, 350); return; }
  if (mode.foe) {
    overT = 0.001; setTimeout(win ? sfx.win : sfx.lose, 350); const sg = techNow(); if (win && sg && !save.tech.includes(sg)) save.note[sg] = NEED; if (!win) save.marks += 1; save.best = Math.max(save.best, m.best);
    mode.eased = mode.kind !== 'show' && WARM.learn(save, win, m.score.opp); const k = SEASON.settle(win, [m.score.me, m.score.opp]); if (win) setTimeout(() => sfx.clap(k.clear), 350); mode.pay = GYM.earn(save, { win, my: m.score.me, ...k }, gearOf('pants')?.dues); store(); return;
  }
  settle(); if (!save.gym) return;
  const L = save.league, tie = mode.league && !L.tie && L.last.us > L.last.them;
  mode.pay = GYM.earn(save, { kind: mode.night ? 'night' : mode.king ? 'king' : mode.league ? 'league' : 'ladder', win, my: m.score.me, first, lap: mode.king?.lap, clear: mode.done === 'clear', firstClear: !!mode.first, record: mode.king && mode.over && run.n > run.before, tie, champion: save.flags > fl }); store();
}
function settle() {
  const win = m.winner === 'me', r = mode.rival; overT = 0.001;
  if (mode.league) { leagueRecord(win); setTimeout(win ? sfx.win : sfx.lose, 350); save.best = Math.max(save.best, m.best); store(); return; }
  if (mode.king) { kingEnd(win); setTimeout(win ? sfx.win : sfx.lose, 350); if (!win) save.marks += 1; save.best = Math.max(save.best, m.best); store(); return; }
  if (FULL && !mode.night) mode.eased = WARM.learn(save, win, m.score.opp);
  if (win) { save.wins[r] = (save.wins[r] ?? 0) + 1; if (FULL && !save.career) { save.career = newCareer(Date.now() >>> 0); openSeason(save.career); } const sg = techOf(r); if (sg && !save.tech.includes(sg)) save.note[sg] = NEED; setTimeout(sfx.win, 350); } else { save.losses[r] = (save.losses[r] ?? 0) + 1; save.marks += 1; setTimeout(sfx.lose, 350); }
  if (mode.night) {
    const n = save.night; n.score = null; mode.at = n.i; if (win) n.i += 1; else n.balls -= 1; if (HANDY && win && n.i < LADDER.length) draw3(n, r); mode.balls = n.balls;
    mode.done = n.i >= LADDER.length ? 'clear' : n.balls <= 0 ? 'fail' : null;
    if (mode.done) {
      if (save.nlog && (save.nlog.stage ?? 0) !== n.stage) save.nlog = null; mode.stage = n.stage;
      if (!save.nlog || n.i > save.nlog.i || (n.i === save.nlog.i && n.balls > save.nlog.balls)) { save.nlog = { stage: n.stage, i: n.i, balls: n.balls, racket: n.racket }; mode.record = true; }
      if (mode.done === 'clear') { const g = NIGHTS[n.stage].guest; mode.guest = g; mode.first = !save.hung.includes(g); if (mode.first) save.hung.push(g); }
      save.night = null;
    }
  }
  save.best = Math.max(save.best, m.best); store();
}

// ── 갱신 ─────────────────────────────────────────────
let acc = 0;
function update(dt) {
  now += dt; visitT += dt; if (relay) relay.t += dt; if (wipe) { wipe.t += dt; if (wipe.to && wipe.t >= WIPE) { const f = wipe.to; wipe.to = null; f(); } if (wipe.t >= WIPE * 2) wipe = null; } if (!setup) { if (scene) sceneTick(dt); if (screen === 'intro') introTick(dt); } if (screen !== 'match' || paused) { ptr.release = null; return; }
  if (introT > 0) { introT -= dt; ptr.release = null; return; }
  flash = Math.max(0, flash - dt); shake = Math.max(0, shake - dt * 18); netSway = Math.max(0, netSway - dt * 2); sil = Math.max(0, sil - dt);
  for (const a of [parts, pops]) { for (const p of a) { p.t += dt; if (p.vx != null) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; } } for (let i = a.length - 1; i >= 0; i--) if (a[i].t >= a[i].len) a.splice(i, 1); }
  if (stopT > 0) { stopT -= dt; return; }
  hero.t += dt; opp.t += dt; walk(dt); if (m.over) { overT += dt; if (mode.king && !mode.over && overT > (mode.got.length ? 5 : 2.6)) { go(() => kingNext()); } }
  if (drill?.done) { drill.done -= dt; if (drill.done <= 0) { drill.done = 9; onward().run(); } }
  acc = Math.min(acc + dt, 0.1); let i = input();
  while (acc >= DT) {
    acc -= DT; const before = m.ball; m.step(i); delete i.release;
    if (mode.drill && before?.from === 'me' && m.ball !== before) { const on = Math.abs(before.x1 - drill.target) <= 13; marks.push({ x: before.x1, t: 0 }); if (marks.length > 14) marks.shift(); const p = project(before.x1, 1.04, 17); burst(ox + p[0], oy + p[1], 5, ['o', 'c', 'B'], 40); if (step()?.target && on) pop('명중', ox + p[0], oy + p[1] - 12, { color: 'y' }); drillEvent({ type: 'mark', on, grade: before.grade }); if (!drill) return; if (drill.lesson?.far) drill.target = m.oppX > 50 ? LANES[0] : LANES[2]; }
    for (const e of m.drain()) { if (mode.king) feat(e); onEvent(e); if (drill) drillEvent(e); }
    if (stopT > 0) break;
  }
  if (m.ball && m.phase !== 'point') { const p = ballPos(m.ball); trail.push([p.x, p.y, p.f]); if (trail.length > 7) trail.shift(); } else trail.length = 0;
}

// ── 그리기 ───────────────────────────────────────────
const btn = (id, x, y, w, h, label, go, o = {}) => {
  const d = ptr.btn?.id === id ? 1 : 0; buttons.push({ id, x, y, w, h, go, main: o.main });
  if (TOON.on && !o.skin) { TN.button(q, x, y, w, h, o.main, !!d); if (label) { const k = o.k ?? (o.main && textW(label, 'b') * 1.3 < w - 16 && h >= 30 ? 1.3 : 1); text(q, label, x + w / 2, y + d * 1.5 + (h - 1.7 - 11 * k) / 2, { align: 0.5, font: 'b', color: o.main ? TN.ONMAIN : 'c', k }); } return; }
  if (ART.on && !o.skin) { const v = label && h > 28 ? 26 : h; board(q, x, y + (h - v) / 2, w, v, o.main ? 'red' : 'wood', { down: !!d }); } else panel(q, x, y + d, w, h, { depth: d ? 0 : 3, ...(o.main ? { fill: 'r', hi: 'O', lo: 'R' } : { fill: 'N', hi: 'G', lo: 'n' }), ...o.skin });
  if (label) text(q, label, x + w / 2, y + d + (h - (ART.on ? 1 : 3) - 11 * (o.k ?? 1)) / 2, { align: 0.5, font: 'b', color: o.color ?? 'c', k: o.k ?? 1 });
};
function wrap(s, w, font = 'r') { const out = []; let cur = ''; for (const p of s.split(' ')) { if (cur && textW(`${cur} ${p}`, font) > w) { out.push(cur); cur = p; } else cur = cur ? `${cur} ${p}` : p; } out.push(cur); return out; }

function animOf(who, moving, base) {
  if (who.len && who.t < who.len) { const n = POSES[who.a].length; return [who.a, Math.min(n - 1, Math.floor((who.t / Math.min(who.len, who.len > 1 ? 0.45 : who.len)) * n))]; }
  if (moving) return ['step', Math.floor(now * 8) % 4];
  return [base, Math.floor(now * (base === 'idle' ? 1.8 : 4)) % 2];
}
/** 민구의 걸음(보이는 다리만). k: 8 토막이 한 걸음, v: 고르게 다듬은 속도, on: 걷는 중. 손가락 떨림이나 짧은 자리 고침에는 발을 떼지 않고, 방향은 두 발이 모이거나 벌어진 순간에만 바뀐다 */
const stride = { k: 0, right: true, v: 0, on: false }, GAIT = { ease: 12, go: 70, stay: 35, rate: 14, more: 0.03, end: 20 };
let cock = null; // cock: 라켓을 뒤로 뺀 공. 닿을 자리에 섰을 때만 빼고, 뺀 뒤에는 그 공이 끝날 때까지 그대로 둔다
function walk(dt) {
  const s = stride, was = s.on; s.v += ((m.over ? 0 : m.heroV) - s.v) * Math.min(1, dt * GAIT.ease); const v = Math.abs(s.v), p = s.k % 8;
  s.on = !m.over && v > (was ? GAIT.stay : GAIT.go);
  if (s.on) { if (!p) s.right = s.v > 0; const k = s.k + dt * (GAIT.rate + v * GAIT.more), half = Math.floor(k / 4) > Math.floor(s.k / 4); s.k = k; if (half) s.right = s.v > 0; return; }
  if (!p) return;
  if (p < 4) { s.k += 8 - 2 * Math.floor(p) - p % 1; s.right = !s.right; if (!(s.k % 8)) return; } /* 발을 모으다 멈추면 같은 그림에서 바로 벌린다 */
  s.k = Math.min(Math.ceil(s.k / 8) * 8, s.k + dt * GAIT.end);
}
function court() {
  const ink = sil > 0; if (hd) { room(m.R.wall ? 'brick' : hallKey(mode.rival)); hd.ink = ink; } else if (ink) rect(q, -20, -20, W + 40, H + 40, 'c'); else room('', m.R.wall ? brick : hallOf(mode.rival));
  const P = plays(); if (!ink) PL.behind(P, now - (mode.roofT ?? -9));
  const b = m.ball, showBall = b && (m.phase !== 'point' || b.t < b.T);
  // 상대
  const windup = ART.on && m.phase === 'out' && b && !m.chance && !(opp.t < opp.len) && b.T - b.t < 0.26; // 공이 닿기 전에 미리 라켓을 뺀다
  const [oa, of] = windup ? ['back', 0] : animOf(opp, m.phase === 'out' && Math.abs(m.oppTo - m.oppX) > 1.5, m.phase === 'out' || ART.on && m.phase !== 'point' ? 'ready' : 'idle');
  const gone = m.over && overT >= (mode.king ? 0.9 : 1.1); // 결과 화면은 인물을 따로 그린다
  if (m.R.wall) wallMarks(); else if (!gone) {
    const p = project(m.oppX, 1.08);
    q.save(); q.beginPath(); q.rect(0, 0, W, TOON.on ? oy + 121.5 : oy + project(0, 1.03)[1] + (ART.on ? 3 : 0)); q.clip();
    drawFigure(q, mode.look ?? mode.rival, oa, of, ox + p[0], oy + (TOON.on ? 139 : 131), { flip: true, face: opp.face, variant: ink ? 'ink' : null }); q.restore();
  }
  if (ink) for (let y = Math.round(project(0, 1)[1]); y < project(0, 0)[1]; y++) { const w = Math.round(NEAR * (y + 80) / 310); rect(q, ox - w, oy + y, w * 2, 1, 'k'); }
  if (!ink && !m.R.wall) { P.q = q; PL.onTable(P); PL.corner(P); }
  // 조준: 내 공이 떨어질 곳
  const HYs = oy + project(50, HIT_Y)[1];
  if (!ink && m.phase === 'in' && b) {
    // 바운드 자리
    if (!b.bounced) { const bx = ballX(b, 0.66), p = project(bx, 0.24); if (TOON.flat) { TN.FL.oval(q, ox + p[0], oy + p[1], 4, 2, TN.FL.CREAM); TN.FL.oval(q, ox + p[0], oy + p[1], 2.5, 1, TN.FL.MAUVE); } else if (TOON.on) { q.fillStyle = 'rgba(255,255,255,.85)'; q.beginPath(); q.ellipse(ox + p[0], oy + p[1], 4, 1.7, 0, 0, 7); q.fill(); q.fillStyle = TN.TEAL; q.beginPath(); q.ellipse(ox + p[0], oy + p[1], 2.4, 1, 0, 0, 7); q.fill(); } else rect(q, ox + p[0] - 4, oy + p[1], 9, 1, 'M'); if (!TOON.on) rect(q, ox + p[0] - 2, oy + p[1] - 1, 5, 3, 'M'); }
  }
  const pk = !ink && m.techs.has('read') ? m.peek() : null;
  if (pk != null) { const x = Math.round(ox + project(pk, HIT_Y)[0]), y = oy + 226 + Math.floor(now * 8) % 2; for (let j = 0; j < 6; j++) rect(q, x - 6 + j, y + j, 13 - j * 2, 1, j ? 'M' : 'k'); }
  if (!ink && m.R.rule === 'tempo' && m.taps && ['out', 'oppServe', 'in'].includes(m.phase) && !(b?.from === 'opp' && b.bounced)) { // 발 구른 수
    const x = Math.round(ox + project(m.oppX, 1.08)[0]); for (let i = 0; i < m.taps; i++) { const X = x + (m.oppX > 50 ? -32 : 24), Y = oy + 94 - i * 11; rect(q, X, Y, 9, 9, 'k'); rect(q, X + 1, Y + 1, 7, 7, 'y'); rect(q, X + 1, Y + 1, 7, 1, 'c'); }
  }
  if (!ink && b?.from === 'me' && b.t < 0.45 && m.phase !== 'point') lanePanel(m.lane, b.kind === 'finish' ? 'y' : 'c'); // 보낸 쪽
  if (!ink && !m.R.wall && !gone) PL.head(P);
  // 네트 앞뒤 순서
  const bp = showBall ? ballPos(b) : null, far = bp && bp.wy > 0.5;
  if (bp && far) drawBall(bp, ink);
  if (!m.R.wall && !ink && TOON.on) TN.net(q, ox, oy + project(0, 0.5)[1] + 2, 54, 13, netSway); else if (!m.R.wall && !ink) drawNet(q, ox, oy, netSway);
  if (!ink && !m.R.wall) PL.flag(P); if (bp && !far) drawBall(bp, ink);
  // 민구
  const hx = ox + project(m.heroX, HIT_Y)[0], fy = TOON.on ? Math.min(H - 14, oy + 306) : Math.min(H - 22, oy + 296);
  if (!ink && !(hd && (m.phase === 'point' || m.over))) {
    // 닿는 범위: 공이 들어오면 노란색. 양 끝 화살촉은 튕기는 방향
    const on = m.phase === 'in' && b && Math.abs(b.x1 - m.heroX) <= REACH, zw = Math.round(REACH * NEAR * 0.0218), y = oy + 238;
    if (TOON.on) TN.reach(q, hx, y, zw, on ? TN.SUN : '#9fb0cc'); else { rect(q, hx - zw - 1, y, zw * 2 + 3, 5, 'k'); rect(q, hx - zw, y + 1, zw * 2 + 1, 3, on ? 'y' : 'G');
    for (const e of [-1, 1]) for (let j = -4; j <= 4; j++) { const w = 5 - Math.abs(j), x = hx + e * (zw + 1); rect(q, e < 0 ? x - w : x, y + 2 + j, w + 1, 1, on ? 'y' : 'G'); } }
    if (!hd) { q.globalAlpha = 0.5; rect(q, hx - 30, fy - 2, 34, 5, 'k'); rect(q, hx - 26, fy + 3, 26, 1, 'k'); q.globalAlpha = 1; }
  }
  const lose = m.over && m.winner === 'opp', win = m.over && m.winner === 'me';
  let [ha, hf] = animOf(hero, stride.on, m.phase === 'in' || ART.on && m.phase !== 'point' ? 'ready' : 'idle');
  if (lose && overT > 0.7) { ha = 'again'; hf = Math.min(3, Math.floor((overT - 0.7) * 3.2)); } if (win && overT > 0.4) { ha = 'fist'; hf = 1 + Math.floor(now * 3) % 2; }
  if (ART.on && m.phase === 'in' && b && !(hero.t < hero.len) && b.T - b.t < 0.3 && (!TOON.flat || cock === b || Math.abs(b.x1 - m.heroX) <= REACH)) { cock = b; ha = 'back'; hf = 0; }
  if (m.phase === 'myServe') { ha = m.toss > 0.4 ? (ART.on ? 'back' : 'wall') : 'ready'; hf = 0; }
  if (!gone) drawFigure(q, heroKey(), ha, hf, hx - (TOON.on ? (['drive', 'wall'].includes(ha) ? 30 : 22) : 13), fy, { variant: ink ? 'ink' : null, size: 98, walk: stride.on || stride.k % 8 ? { step: Math.floor(stride.k % 8), right: stride.right } : null });
  if (m.phase === 'myServe') { const k = Math.min(1, m.toss / 1.1), z = Math.sin(k * Math.PI) * 30, x = hx + 2, y = oy + 236 - z; if (ART.on) pingpong(q, x, y, 4); else { rect(q, x - 3, y - 2, 7, 5, 'k'); rect(q, x - 2, y - 3, 5, 7, 'k'); rect(q, x - 2, y - 2, 5, 5, 'O'); rect(q, x - 1, y - 2, 2, 2, 'y'); } if (m.toss > 0) ring(x, oy + 206, 4 + Math.abs(m.toss - 0.55) * 40, Math.abs(m.toss - 0.55) < 0.06); }
  // 떼는 순간 고리
  if (!ink && m.phase === 'in' && b) {
    over(oy + 226); const left = b.T - b.t, p = ballPos({ ...b, t: b.T }), x = ox + p.x, y = oy + p.y, w = SHOTS.wall.win[1];
    if (left > -0.12) ring(x, y, 4 + Math.max(0, left) * 34, Math.abs(left) < SHOTS.wall.win[0], Math.abs(left) < w, KIND[lookOf(b)]?.[0]);
    // 가진 기술 중 이 공에 강한 것
    const c = COUNTER[lookOf(b)]; if (c && m.techs.has(c) && !m.chance && left > 0) counter(x + 14, y - 26, c);
  }
  over(oy + 226); for (const p of parts) if (p.flare) CL.flare(q, p.flare, p.x, p.y, (p.k ?? 1.2) * (1 + Math.floor(p.t / p.len * 4) * 0.3), p.t / p.len > 0.7 ? 0.5 : 1); else if (p.fx) CL.bit(q, p.fx, p.x, p.y, p.t / p.len < 0.5 ? 1.7 : 1, p.i); else if (TOON.on) { if (p.ring) TN.wave(q, p.x, p.y, (2 + p.t * 40) * p.f, 1 - p.t / p.len); else TN.spark(q, p.x, p.y, 2.4 * (1 - p.t / p.len) + 0.5, ink ? TN.INK : col(p.c), Math.atan2(p.vy ?? 1, p.vx ?? 1)); } else { if (p.ring) { const r = 2 + p.t * 40, n = 16; for (let i = 0; i < n; i++) rect(q, p.x + Math.cos(i / n * 6.283) * r * p.f, p.y + Math.sin(i / n * 6.283) * r * 0.4 * p.f, 1, 1, 'c'); } else { const s = p.t < p.len * 0.5 ? 2 : 1; rect(q, p.x, p.y, s, s, ink ? 'k' : p.c); } }
  if (!ink && !m.R.wall) { P.q = q; PL.inFront(P); }
  return ink;
}
/** 한 수와 날씨를 그리는 쪽(ploy.js)에 넘기는 것 */
const plays = () => ({ q, m, ox, oy, W, H, now, project, rect: (g, x, y, w, h, c) => rect(g, x, y, w, h, c), text, textW, board, stroke: (k, x, y, c, s = 0.9) => strokeIcon(k, x, y, c, s), flat: TOON.flat, lay: TOON.flat ? TN.FL.lay : null });
// 공의 구질: 색으로 읽는다
const lookOf = (b) => (b.veil && !b.bounced ? 'push' : b.kind); // 마도철의 공은 튀기 전까지 색을 숨긴다
const KIND = { slow: ['w', '#ffffff'], jam: ['r', '#ffb0a0'], push: ['O', '#ffc27a'], cut: ['a', '#e6d4ff'], drive: ['v', '#ffffff'], kill: ['q', '#ffffff'] };
/** 내 공이 떨어질 칸을 상대 코트에 점묘로 채운다 */
function lanePanel(i, c) {
  const y0 = project(0, 0.95)[1], y1 = project(0, 0.62)[1], x0 = [3, 35, 67][i], x1 = x0 + 30, on = Math.floor(now * 8) % 2;
  if (TOON.on) { const at = (l, y) => [ox + (l - 50) / 50 * NEAR * (y + 80) / 310, oy + y]; TN.lane(q, [at(x0, y0), at(x1, y0), at(x1, y1), at(x0, y1)], col(c), Math.sin(now * 20)); return; }
  for (let y = Math.round(y0); y < y1; y++) { const f = (y + 80) / 310, l = Math.round(ox + (x0 - 50) / 50 * NEAR * f), r = Math.round(ox + (x1 - 50) / 50 * NEAR * f), edge = y === Math.round(y0) || y >= y1 - 1; for (let x = l; x <= r; x++) if (edge || x === l || x === r || ((x + y + on) & 3) === 0) rect(q, x, oy + y, 1, 1, c); }
}
function counter(x, y, t) {
  if (TOON.flat) { const b = SG.tag(plays(), x, y + 1, [[TECH[t].name, SG.SUN]], { extra: 7, pad: 8 }); for (let i = 0; i < 4; i++) rect(q, b.at + 3.5 - i, y + (t === 'drive' ? 5 + i : 8.5 - i), i * 2 + 1, 1, SG.CREAM); return; }
  const w = textW(TECH[t].name, 's') + 18; x = Math.round(Math.min(x, W - w - (ART.on ? 5 : hd ? 16 : 2))); if (ART.on) board(q, x, y, w, 15, 'dark', { depth: 1, plain: true }); else { rect(q, x, y, w, 14, 'k'); rect(q, x, y, w, 1, 'y'); } text(q, TECH[t].name, x + 13, y + 3, { font: 's', color: 'y' });
  for (let i = 0; i < 4; i++) rect(q, x + 6 - i, y + (t === 'drive' ? 4 + i : 10 - i), i * 2 + 1, 1, 'c');
}
function ring(x, y, r, hot, warm, base = 'O') {
  const c = hot ? 'c' : warm ? 'y' : base; const R = TOON.flat ? (v) => Math.round(v * 2) / 2 : TOON.on ? (v) => v : Math.round; r = R(r); x = R(x); y = R(y); const n = Math.max(3, R(r * 0.45));
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { for (const [dx, dy, w, h] of [[0, 0, n, 1], [0, 0, 1, n]]) { const X = x + sx * r - (sx > 0 ? w - 1 : 0), Y = y + sy * r - (sy > 0 ? h - 1 : 0); rect(q, X - 1, Y - 1, w + 2, h + 2, 'k'); } }
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { rect(q, x + sx * r - (sx > 0 ? n - 1 : 0), y + sy * r, n, 1, c); rect(q, x + sx * r, y + sy * r - (sy > 0 ? n - 1 : 0), 1, n, c); }
}
const TINT = { jam: 'r', cut: 'a', drive: 'v', kill: 'q', finish: 'y', chance: 'y' };
function drawBall(p, ink) {
  const b = m.ball, veil = !ink && m.phase !== 'point' && PL.hidden(b, flown(b)); if (hd && !ink) hd.ball = { x: ox + p.x, y: oy + p.y, c: b.kind === 'finish' || m.chance ? [1, 0.75, 0.3] : b.from === 'opp' && lookOf(b) === 'drive' ? [0.35, 0.6, 1] : b.from === 'opp' && lookOf(b) === 'cut' ? [0.75, 0.4, 1] : [0.8, 0.5, 0.25] };
  const big = p.f > 0.77 ? 2 : p.f > 0.7 ? 1.5 : 1;
  if (!ink) { q.globalAlpha = 0.5; rect(q, ox + p.x - big, oy + p.gy, big * 2 + 1, 1, 'k'); if (big > 1) rect(q, ox + p.x - 1, oy + p.gy + 1, 3, 1, 'k'); q.globalAlpha = 1; } if (veil) { q.globalAlpha = 0.6; rect(q, ox + p.x - 3, oy + p.gy - 0.5, 7, 2, 'k'); q.globalAlpha = 1; PL.dazzle(plays(), ox + p.x, oy + p.y); return; }
  const hotT = b.kind === 'finish' || (b.from === 'me' && m.streak >= 3);
  if (hitFx() && b.from === 'me' && !ink) CL.tail(q, hitFx(), trail.map(([x, y, f]) => [ox + x, oy + y, f]), b.kind, hotT); else if (TOON.flat) { const c = col(ink ? 'O' : TINT[lookOf(b)] ?? (hotT ? 'y' : 'c')); q.fillStyle = c; trail.forEach(([x, y, f], i) => { const [a, d] = trail[i - 1] ?? [x, y], n = trail.length, s = Math.max(0.5, Math.round((i + 1) / n * (hotT ? 5 : 3) * f) / 2); for (let j = 0; j < 3; j++) q.fillRect(Math.round((ox + a + (x - a) * j / 3 - s / 2) * 2) / 2, Math.round((oy + d + (y - d) * j / 3 - s / 2) * 2) / 2, s, s); }); } else if (TOON.on) { if (trail.length > 1) { q.fillStyle = col(ink ? 'O' : TINT[lookOf(b)] ?? (hotT ? 'y' : 'c')); q.globalAlpha = 0.6; for (let i = 1; i < trail.length; i++) { const [a, c, f] = trail[i - 1], [d, e, g] = trail[i], n = trail.length, w0 = (i - 1) / n * (hotT ? 2.6 : 1.7) * f, w1 = i / n * (hotT ? 2.6 : 1.7) * g, L = Math.hypot(d - a, e - c) || 1, X = -(e - c) / L, Y = (d - a) / L; q.beginPath(); q.moveTo(ox + a + X * w0, oy + c + Y * w0); q.lineTo(ox + d + X * w1, oy + e + Y * w1); q.lineTo(ox + d - X * w1, oy + e - Y * w1); q.lineTo(ox + a - X * w0, oy + c - Y * w0); q.fill(); } q.globalAlpha = 1; } } else trail.forEach(([x, y, f], i) => { const s = (i + 1) / trail.length * (hotT ? 4 : 2.6) * f; if (i % (hotT ? 1 : 2) === 0) rect(q, ox + x - s / 2, oy + y - s / 2, Math.max(1, s), Math.max(1, s), ink ? 'O' : TINT[lookOf(b)] ?? (hotT ? 'y' : 'c')); });
  const x = Math.round(ox + p.x), y = Math.round(oy + p.y), [bc, hi] = (b.from === 'opp' && KIND[lookOf(b)]) || KIND.push;
  if (ART.on && !ink) { pingpong(q, ox + p.x, oy + p.y, big > 1.6 ? 5 : big > 1.2 ? 4 : 3, col(bc)); return; }
  if (big > 1.6) { rect(q, x - 3, y - 2, 7, 5, 'k'); rect(q, x - 2, y - 3, 5, 7, 'k'); rect(q, x - 2, y - 1, 5, 3, bc); rect(q, x - 1, y - 2, 3, 5, bc); rect(q, x - 1, y - 1, 2, 1, hi); } else { rect(q, x - 2, y - 1, 5, 3, 'k'); rect(q, x - 1, y - 2, 3, 5, 'k'); rect(q, x - 1, y - 1, 3, 3, bc); rect(q, x - 1, y - 1, 1, 1, hi); }
}
function dent(x, y, s, c = '#5b352a') { if (TOON.on) { TN.smudge(q, x, y, s); return; } rect(q, x - s, y - s + 1, s * 2, s * 2 - 2, c); rect(q, x - s + 1, y - s, s * 2 - 2, s * 2, c); }
function wallMarks() {
  const s = step(); if (s?.target) { const p = project(drill.target, 1.04, 17), x = Math.round(ox + p[0]), y = Math.round(oy + p[1]); for (const [r, c] of [[12, 'c'], [10, '#8a5039'], [8, 'c'], [6, '#8a5039'], [3, 'r']]) for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); rect(q, x - w, y + j, w * 2 + 1, 1, c); } }
  for (const k of marks) { const p = project(k.x, 1.04, 17); dent(Math.round(ox + p[0]), Math.round(oy + p[1]), 3); }
}
function digit(n, x, y) { panel(q, x, y, 22, 26, { fill: 'n', hi: 'N', lo: 'k', depth: 1 }); text(q, String(n), x + 11, y + 3, { font: 'b', k: 2, align: 0.5, color: 'c' }); rect(q, x + 1, y + 13, 20, 1, 'k'); }
function hud() {
  const top = Math.max(4, Math.min(26, oy - 4));
  if (m.R.wall) {
    const s = step(), y = top + 2; if (drill?.lesson) { if (!paused) lesson(s); } else if (s?.who) { if (!paused) coach(s); } else if (s) { panel(q, 6, y, W - 12, 30, { fill: 'n', hi: 'g', lo: 'k', depth: 1 }); s.say.forEach((l, i) => text(q, l, ox, y + 8 + i * 14, { align: 0.5 })); }
    if (drill?.name === 'free' && own('basket') && !paused) btn('feed', 4, Math.max(4, Math.min(26, oy - 4)) + 62, 84, 26, `공: ${FEED[save.gym.feed].name}`, () => { save.gym.feed = (save.gym.feed + 1) % FEED.length; store(); startDrill('free'); });
    if (drill?.name === 'free') text(q, `명중 ${drill.n}   벽 ×${m.streak}`, ox, top + 40, { align: 0.5, font: 'b', line: 'k', color: 'y' });
  } else {
    const y = top; if (TOON.on) LOBBY.score(y); else { if (ART.on) board(q, 4, y - 2, W - 8, 38, 'dark', { depth: 2 }); else panel(q, 4, y, W - 8, 34, { fill: 'N', hi: 'G', lo: 'n', depth: 2 });
    digit(m.score.me, ox - 26, y + 3); digit(m.score.opp, ox + 4, y + 3); rect(q, ox - 1, y + 11, 2, 2, 'y'); rect(q, ox - 1, y + 19, 2, 2, 'y');
    text(q, '도민구', 11, y + (ART.on && !m.streak ? 11 : 5), { font: 'b' }); if (!ART.on || m.streak) text(q, m.streak ? `벽 ×${m.streak}` : '벽치기', 11, y + (ART.on ? 19 : 18), { font: ART.on ? 'b' : 's', color: m.streak >= 3 ? 'y' : ART.on ? '#b9c6ee' : 'l' });
    text(q, m.R.name, W - 11, y + 5, { font: 'b', align: 1 });
    const w = Math.min(50, W - 11 - (ox + 32)), k = Math.max(0, m.R.rule === 'mirror' ? 1 - m.poise / m.R.poise : m.poise / m.R.poise), x = W - 11 - w; lastPoise += (k - lastPoise) * 0.12; rect(q, x - 1, y + 19, w + 2, 8, 'k'); rect(q, x, y + 20, w, 6, 'n'); rect(q, x, y + 20, w * Math.max(k, lastPoise), 6, 'c'); rect(q, x, y + 20, w * k, 6, m.R.rule === 'mirror' ? 'y' : k < 0.3 ? 'r' : k < 0.6 ? 'O' : 'M'); rect(q, x, y + 20, w * k, 1, 'c');
    if (m.R.rule === 'mirror') for (let i = 1; i < m.R.poise; i++) rect(q, x + Math.round(w * i / m.R.poise), y + 20, 1, 6, 'k'); }
    if (m.R.rule === 'data' && !m.R.histN) { // 진심이면 노트를 덮는다.
      // 유나의 노트: 최근 다섯 공의 방향, 불 켜진 칸이 다음 예측
      const n = [0, 0, 0]; for (const l of m.hist) n[l] += 1; const g = m.predict(), off = m.streak >= 4, bx = ox - 34, by = Math.max(y + 38, oy + 32);
      if (TOON.flat) { const b = SG.tag(plays(), ox, by + 1, [], { icon: 'note', extra: 52, align: 0.5 }).at; for (let i = 0; i < 3; i++) { const X = b + i * 18, on = i === g && !off; rect(q, X, by + 10, 15, 1, on ? SG.HOT : SG.OFF); for (let k = 0; k < 5; k++) if (k < n[i] || !k) rect(q, X + k * 3, by + 5, 2, 4, k < n[i] ? (on ? '#ffd0c0' : SG.CREAM) : SG.OFF); if (on) for (let k = 0; k < 3; k++) rect(q, X + 5.5 + k * 0.5, by + 14.5 + k * 0.5, 3 - k, 0.5, SG.HOT); } } else {
      rect(q, bx - 1, by - 1, 70, 16, 'k'); rect(q, bx, by, 68, 14, 'c'); rect(q, bx, by, 68, 1, 'q');
      for (let i = 0; i < 3; i++) { const X = bx + 2 + i * 22, on = i === g && !off; rect(q, X, by + 2, 20, 11, on ? 'q' : 'l'); for (let k = 0; k < n[i]; k++) rect(q, X + 3 + k * 3, by + 4, 2, 7, on ? 'R' : 'g'); } }
    }
    if (m.sky && !m.over) PL.chip(plays(), 5, y + 60);
    const own = save.tech[m.points % Math.max(1, save.tech.length)];
    whyBand(m.R.rule === 'data' && !m.R.histN ? Math.max(y + 38, oy + 32) + 18 : y + 38); if (m.phase !== 'myServe' || mode.night || mode.king || mode.league) learnBand();
    if (m.phase === 'myServe' && !mode.night && !mode.king && !mode.league && !(mode.foe && save.career.season.r > 1)) hint(own && m.points % 4 ? `${TECH[own].name}: ${TECH[own].how}` : ART.on ? '대고 있다 튕기며 떼기' : '대면 토스, 튕기며 떼면 서브');
  }
  if (mode.night && !m.over) { for (let i = 0; i < NIGHTS[save.night.stage].balls; i++) ballIcon(12 + i * 13, H - 15, i < save.night.balls); text(q, `${save.night.i + 1}/5`, 12 + NIGHTS[save.night.stage].balls * 13, H - 19, { font: 's', color: 'c', line: 'k' }); }
  if (mode.kind === 'cup' && !m.over) { const K = save.career.cup; for (let i = 0; i < K.all; i++) ballIcon(12 + i * 13, H - 15, i < K.balls); }
  if (mode.hands?.length && !m.over && !m.R.wall) handTray();
  if (mode.king && !m.over) { for (let i = 0; i < KING.balls; i++) ballIcon(12 + i * 13, H - 15, i < run.balls); text(q, run.n ? `${run.n}명 돌려보냄` : '왕 자리', 12 + KING.balls * 13, H - 19, { font: 's', color: 'y', line: 'k' }); }
  bindMarks(); if (!m.over && !drill?.done) pauseButton();
}
/** 손놀림 그림: 위아래와 옆으로 튕기기, 그냥 떼기 */
function strokeIcon(k, x, y, c, s = 1) {
  const R = (a, b, w, h) => rect(q, x + a * s, y + b * s, w * s, h * s, c);
  if (k === 'up' || k === 'down') { const d = k === 'up' ? 1 : -1; for (let i = 0; i < 4; i++) R(-i - 0.5, d * (i - 4) - (d < 0 ? 1 : 0), i * 2 + 1, 1); R(-1.5, d > 0 ? 0 : -4, 3, 4); } else if (k === 'left' || k === 'right' || k === 'back') { const d = k === 'right' ? 1 : -1; for (let i = 0; i < 4; i++) R(d * (4 - i) - (d > 0 ? 1 : 0), -i - 0.5, 1, i * 2 + 1); R(d > 0 ? -4 : 0, -1.5, 4, 3); } else if (k === 'side') { for (const d of [-1, 1]) for (let i = 0; i < 3; i++) R(d * (4.5 - i) - 0.5, -i - 0.5, 1, i * 2 + 1); R(-2, -0.5, 4, 1); } else if (k === 'aim') { R(-3, -4, 6, 1); R(-3, 3, 6, 1); R(-4, -3, 1, 6); R(3, -3, 1, 6); R(-1, -1, 2, 2); } else if (k === 'in') { R(-1, -1, 5, 3); R(0, -2, 3, 5); R(-5, -4, 3, 1); R(-5, -1, 2, 1); R(-3, -6, 1, 2); } else { R(-2, -3, 4, 6); R(-3, -2, 6, 4); }
}
/** 끼운 응용기: 첫 걸음을 밟으면 아이콘이 반쯤 차고, 손에 익기 전까지는 다음 손놀림이 옆에 뜬다. 누르는 단추가 아니다 */
function handTray() {
  const L = mode.hands, n = L.length, S = 19, cues = FULL ? L.map((id) => cue(m, id)) : L.map(() => null), at = L.findIndex((id, i) => cues[i] && !mastered(save, id)), w = n * (S + 3) + 5 + (FULL ? 17 : 0), x0 = W - w - 5, y = H - 32, hot = mode.fuseLit && now - mode.fuseLit.t < 0.9 && Math.floor((now - mode.fuseLit.t) * 10) % 2 === 0;
  if (TOON.on) TN.slant(q, x0, y, w, S + 8, hot ? TN.SUN : TN.NAVY, 0.2); else rect(q, x0, y, w, S + 8, hot ? 'y' : 'k');
  L.forEach((id, i) => {
    const x = x0 + 4 + i * (S + 3), Y = y + 4, on = now - (mode.lits?.[id] ?? (mode.lit?.id === id ? mode.lit.t : -9)) < 0.6, half = !!cues[i]; rect(q, x, Y, S, S, on ? 'y' : 'k'); if (!on) rect(q, x + 1, Y + 1, S - 2, S - 2, '#333d5e');
    icon(id, x + 5, Y + 5, on ? 'k' : FULL ? '#8391b0' : 'y', 1); if (half && !on) { q.save(); q.beginPath(); q.rect(x, Y + S / 2, S, S / 2); q.clip(); icon(id, x + 5, Y + 5, 'y', 1); q.restore(); }
  });
  if (at < 0) return; const id = L[at], X = x0 + w - 11, b = Math.floor(now * 6) % 2; strokeIcon(cues[at][0], X, y + S / 2 + 4 - (cues[at][0] === 'up' ? b : 0), 'y', 1.5);
  if ((save.skill?.[id] ?? 0) + (mode.bursts?.[id] ?? 0) < 4) { const s = cues[at][1], tw = textW(s, 's') + 12; if (TOON.flat) { SG.tag(plays(), W - 5, y - 15, [[s]], { align: 1 }); return; } rect(q, W - tw - 5, y - 16, tw, 14, 'k'); text(q, s, W - tw + 1, y - 13, { font: 's', color: 'c' }); }
}
/** 상대에게 걸린 덤은 머리 위의 별 셋, 나를 봐주는 덤은 내 머리 위의 방패로 보인다 */
function bindMarks() {
  const B = m.bind; if (!B || m.R.wall || m.over || !['in', 'out'].includes(m.phase)) return; const bad = B.slow || B.stiff || B.mid > 0 || B.reel > 0 || B.breath, good = B.guard || B.wide || B.free;
  if (bad) { const p = project(m.oppX, 1.08), y = oy + p[1] - 74 * p[2] * (hd ? 1 : 0.8); for (let i = 0; i < 3; i++) { const a = now * 5 + i * 2.09, x = ox + p[0] + Math.cos(a) * 13, Y = y + Math.sin(a) * 4; rect(q, x - 2, Y - 2, 5, 5, 'k'); rect(q, x - 1.5, Y - 0.5, 4, 2, 'y'); rect(q, x - 0.5, Y - 1.5, 2, 4, 'y'); } }
  if (good) { const p = project(m.heroX, HIT_Y), x = ox + p[0], y = oy + p[1] - 92; if (TOON.flat && SG.wide('shield')) { SG.pic(q, 'shield', x, y - 2); return; } rect(q, x - 5, y - 5, 10, 8, 'k'); rect(q, x - 4, y + 3, 8, 2, 'k'); rect(q, x - 2, y + 5, 4, 1, 'k'); rect(q, x - 4, y - 4, 8, 6, 'M'); rect(q, x - 3, y + 2, 6, 2, 'M'); rect(q, x - 0.5, y - 4, 1, 8, 'c'); }
}
/** 응용기 따라 치기: 위에는 칠 순서, 아래에는 가르쳐 주는 사람의 한마디 */
function lesson(s) {
  const id = drill.name, top = Math.max(4, Math.min(20, oy - 8)), x = ox - 86, done = !!drill.done, C = s.chips(save), at = done ? 9 : s.at(m, save), h = 64; board(q, x, top, 172, h, 'paper', { depth: 1 });
  icon(id, x + 7, top + 8, 'R', 1); text(q, `${HANDS[id].name} 베끼기`, x + 21, top + 7, { font: 'b', color: 'k' }); for (let i = 0; i < s.need; i++) ballIcon(x + 164 - (s.need - i - 1) * 13, top + 12, i < drill.n || done, 1);
  const gap = 9, inner = 172 - 14 - gap * (C.length - 1), raw = C.map(([, t]) => textW(t, 's') + 20), sum = raw.reduce((a, b) => a + b, 0), wd = raw.map((v) => (sum > inner ? v * inner / sum : v)); let X = x + 7;
  C.forEach(([k, t], i) => { const on = i === at, was = i < at; rect(q, X, top + 24, wd[i], 19, 'k'); rect(q, X + 1, top + 25, wd[i] - 2, 17, on ? 'y' : was ? '#a9cdb0' : '#e2d6bf'); strokeIcon(k, X + 9, top + 33.5, 'k'); text(q, t, X + 16, top + 28, { font: 's', color: 'k' }); X += wd[i]; if (i < C.length - 1) { for (let j = 0; j < 4; j++) rect(q, X + 2.5 + j, top + 30 + j, 1, 7 - j * 2, 'k'); X += gap; } });
  text(q, done ? '이제 끼울 수 있다' : s.note ?? (s.need === 1 ? '한 번만 이으면 내 것이다' : `${{ 3: '세', 5: '다섯' }[s.need]} 번 하면 내 것. 틀려도 벽이 다시 준다`), x + 8, top + 49, { font: 's', color: '#7a6456' });
  if (H < 330 && drill.n && !done) return; // 짧은 화면에서는 첫 성공 뒤에 말상자를 치워 판정 칸을 내준다
  const f = FOES[s.who], say = done ? s.done : s.say, w = Math.max(textW(say, 'b'), textW(f.name, 's')) + 48, by = H - 44, bx = ox - 86; board(q, bx, by, w, 38, 'paper', { depth: 1 }); bust(faceOf(s.who), bx + 4, by + 4, 31, 30, f.c, done ? { face: 'happy' } : {}); text(q, f.name, bx + 40, by + 7, { font: 's', color: '#7a6456' }); text(q, say, bx + 40, by + 20, { font: 'b', color: 'k' });
}
function icon(id, x, y, c, k = 1) { if (TOON.on) { TN.icon(q, id, x + 4.5 * k, y + 4.5 * k, 0.8 * k, col(c)); return; } ICON[id].forEach((l, j) => { for (let i = 0; i < 9; i++) if (l[i] === '#') rect(q, x + i * k, y + j * k, k, k, c); }); }
const SHAKES = 8; // 이만큼 흔들 때까지는 왜 흔들렸는지, 왜 안 흔들렸는지 적어 준다
let why = null; // 점수판 아래 띠: 흔들린 까닭
function shaken(e) {
  const learning = (save.shk ?? 0) < SHAKES && !mode.hands?.includes('jab') && e.dmg; if (!e.run && !learning) return;
  if (e.run && learning) { save.shk = (save.shk ?? 0) + 1; store(); }
  why = { t: now, run: e.run, s: !learning ? null : e.run ? '멀리 뛰게 했다' : '더 먼 구석으로!' };
}
/** 쉬기 단추. 엄지가 노는 아래쪽에 두면 치다가 눌리므로 점수판 밑에 둔다 */
function pauseButton() {
  const x = m.R.wall ? 4 : W - 26, y = Math.max(4, Math.min(26, oy - 4)) + (drill?.lesson ? 66 : m.R.wall ? 36 : m.R.rule === 'data' && !m.R.histN ? 80 : 60);
  btn('pause', x, y, 22, 22, '', () => { paused = true; }); rect(q, x + 7, y + 6, 3, 8, 'c'); rect(q, x + 13, y + 6, 3, 8, 'c');
}
function whyBand(y) {
  const k = why ? now - why.t : 9; if (k > (why?.s ? 1.6 : 0.9) || m.over) return;
  const t = why.say ?? (why.run ? '흔들렸다!' : '버텼다.'), c = why.c ?? (why.run ? 'O' : 'l'), tw = textW(t, 'b'), w = tw + (why.s ? textW(why.s, 'b') + 5 : 0) + 18, h = 20, x = Math.round(ox - w / 2), Y = Math.round(y - Math.max(0, 1 - k / 0.1) * 6);
  if (TOON.flat) { SG.tag(plays(), ox, Y + 2, [[t, why.run || why.c ? SG.SUN : SG.CREAM], ...(why.s ? [[why.s, SG.DIM]] : [])], { icon: why.icon ?? (why.run ? 'burst' : 'shield'), align: 0.5, tint: why.run ? SG.HOT : null }); return; }
  if (TOON.on) { TN.slant(q, x - 6, Y, tw + 22, h, c === 'O' ? TN.CORAL : TOON.flat ? '#7785a4' : '#54709c', 0.2); if (why.s) TN.slant(q, x + tw + 12, Y, w - tw - 6, h, TN.NAVY, 0.2); text(q, t, x + 5, Y + 4.5, { font: 'b' }); if (why.s) text(q, why.s, x + 18 + tw, Y + 4.5, { font: 'b' }); return; }
  if (ART.on) board(q, x - 1, Y - 1, w + 2, h + 3, 'dark', { depth: 1, plain: true }); else { rect(q, x - 1, Y - 1, w + 2, h + 2, 'k'); rect(q, x, Y, w, h, 'n'); } rect(q, x, Y, 3, h, c); rect(q, x + w - 3, Y, 3, h, c); text(q, t, x + 9, Y + 4, { font: 'b', color: c }); if (why.s) text(q, why.s, x + 14 + tw, Y + 4, { font: 'b' });
}
let learn = null; // 상대의 장기를 잘 받아낸 순간
/** 기술 노트: 상대의 장기를 잘 받아낼 때마다 한 칸. 잃은 점수로는 차지 않는다 */
function study(e) {
  const sg = m.R.wall || mode.spar ? null : techNow(); if (!sg || e.tag !== sg || save.tech.includes(sg) || e.grade > STUDY[sg] || (save.note[sg] ?? 0) >= NEED) return;
  save.note[sg] = (save.note[sg] ?? 0) + 1; store(); learn = { sg, t: now };
}
function learnBand() {
  if (!learn || now - learn.t > 1.5 || m.over) return false; const n = save.note[learn.sg], full = n >= NEED, s = full ? `${TECH[learn.sg].name}, 따라 칠 수 있겠다` : `${TECH[learn.sg].name} 익히는 중`, w = textW(s, 's') + 12 + (full ? 0 : NEED * 7 + 5), x = Math.round(W / 2 - w / 2);
  if (TOON.flat) { const b = SG.tag(plays(), W / 2, H - (mode.hands?.length ? 48 : 20), [[s, full ? SG.MINT : SG.CREAM]], { icon: 'note', extra: full ? 0 : NEED * 5, align: 0.5 }).at; if (!full) for (let i = 0; i < NEED; i++) SG.lamp(q, b + 2 + i * 5, H - (mode.hands?.length ? 42 : 14), i === n - 1 && now % 0.2 < 0.1 ? SG.CREAM : SG.MINT, i < n); return true; }
  rect(q, x, H - 23, w, 17, 'k'); rect(q, x, H - 23, w, 1, 'M'); text(q, s, x + 6, H - 19, { font: 's', color: full ? 'M' : 'c' }); if (!full) for (let i = 0; i < NEED; i++) rect(q, x + w - 5 - (NEED - i) * 7, H - 18, 5, 7, i < n ? (i === n - 1 && now % 0.2 < 0.1 ? 'c' : 'M') : 'g'); return true;
}
function hint(s) { if (learnBand()) return; if (TOON.flat) { SG.tag(plays(), W / 2, H - (mode.hands?.length ? 48 : 20), [[s]], { align: 0.5 }); return; } const w = textW(s, 's') + 12; const x = W / 2; if (ART.on) board(q, x - w / 2, H - 22, w, 16, 'dark', { depth: 1, plain: true }); else rect(q, x - w / 2, H - 21, w, 14, 'k'); text(q, s, x, H - 18, { font: 's', align: 0.5, color: 'c' }); }
function drawPops() { for (const o of pops) { const p = { ...o }; if (hd && !o.slow) [p.x, p.y] = at2(o.x, o.y); const k = p.t / p.len, y = p.y - (p.slow ? 0 : Math.min(1, k * 3) * 8); if (TOON.flat && (p.box || p.note || p.tag)) SG.tag(plays(), p.x, y, [[p.s]], { icon: p.icon ?? null, align: 0.5, tint: p.box ? SG.HOT : p.tag ? col(p.color) : SG.BLUE }); else if (p.box && TOON.on) { const w = textW(p.s, 'b') + 20; TN.slant(q, p.x - w / 2, y - 4, w, 19, TN.CORAL, 0.2); text(q, p.s, p.x, y, { font: 'b', align: 0.5 }); } else if (p.box) { const w = textW(p.s, 'b') + 14; rect(q, p.x - w / 2, y - 4, w, 19, 'k'); rect(q, p.x - w / 2, y - 4, w, 1, 'r'); rect(q, p.x - w / 2, y + 14, w, 1, 'r'); text(q, p.s, p.x, y, { font: 'b', align: 0.5 }); } else if (p.note) { const w = textW(p.s, 'b') + 16; if (TOON.on) TN.slant(q, p.x - w / 2, y - 4, w, 19, TN.NAVY, 0.2); else rect(q, p.x - w / 2, y - 4, w, 19, 'k'); text(q, p.s, p.x, y, { font: 'b', align: 0.5 }); } else if (p.tag) { const w = textW(p.s, 's') + 14; board(q, p.x - w / 2, y - 3, w, 15, 'dark', { depth: 1, plain: true }); rect(q, p.x - w / 2 + 4, y + 2, 4, 4, p.color); text(q, p.s, p.x + 4, y, { font: 's', align: 0.5 }); } else if (p.bg) { const w = textW(p.s, 's') + 6; rect(q, p.x - w / 2, y - 1, w, 12, 'k'); text(q, p.s, p.x, y, { color: p.color, font: 's', align: 0.5 }); } else if (p.k > 1 && p.color === 'y' && !p.hot) gold(p.s, p.x, y, p.k, 0.5); else text(q, p.s, p.x, y, { color: p.color, font: p.font ?? 'r', align: 0.5, line: 'k', k: p.k ?? 1 }); } }
const dim = (a) => { q.fillStyle = col('k'); for (let y = 0; y < H; y++) for (let x = (y % 2) * (a < 0.6 ? 1 : 0); x < W; x += 2) q.fillRect(x, y, 1, 1); if (a > 0.6) { q.globalAlpha = 0.45; q.fillRect(0, 0, W, H); q.globalAlpha = 1; } };
let dimC = null; const dimmer = () => { if (hd) { front(); cam.cut(); if (hd.kind) hd.dim = 1; if (TOON.flat) TN.FL.SURF.base = TN.FL.PAPER; return; } if (!dimC || dimC.width !== W || dimC.height !== H) { dimC = canvasOf(W, H); const d = dimC.getContext('2d'); d.fillStyle = col('k'); for (let y = 0; y < H; y++) for (let x = y % 2; x < W; x += 2) d.fillRect(x, y, 1, 1); d.globalAlpha = 0.4; d.fillRect(0, 0, W, H); } q.drawImage(dimC, 0, 0); };
function noteBar(sg, x, y) { const n = save.tech.includes(sg) ? NEED : save.note[sg] ?? 0; if (TOON.on) { for (let i = 0; i < NEED; i++) TN.slant(q, x + i * 14, y, 13, 5, i < n ? TN.TEAL : '#d9cfb8', 0.4); return; } for (let i = 0; i < NEED; i++) { rect(q, x + i * 14, y, 12, 7, 'k'); rect(q, x + i * 14 + 1, y + 1, 10, 5, i < n ? 'M' : 'g'); } }

function ballIcon(x, y, on, s = 1) { if (TOON.on) { q.globalAlpha = on ? 1 : 0.45; TN.ball(q, x, y, 3.9 * s, on ? '#ff9a3c' : '#5b6b88'); q.globalAlpha = 1; return; } const r = 4 * s; for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt((r + 0.4) ** 2 - j * j)); rect(q, x - w - 1, y + j, w * 2 + 3, 1, 'k'); } rect(q, x - 1, y - r - 1, 3, r * 2 + 3, 'k'); for (let j = 1 - r; j < r; j++) { const w = Math.round(Math.sqrt((r - 0.6) ** 2 - j * j)); rect(q, x - w, y + j, w * 2 + 1, 1, on ? 'O' : 'g'); } if (on) rect(q, x - r / 2, y - r / 2, 2 * s, s, '#ffc27a'); else for (const [a, b] of [[0, -3], [-1, -2], [0, -1], [1, 0], [0, 1], [-1, 2], [0, 3]]) rect(q, x + a * s, y + b * s, s, s, 'k'); }
/** 벽에 걸린 라켓. on 이 아니면 분필 윤곽 */
function racketIcon(x, y, [c, d], on, k = 1) {
  if (ART.on) { racket(q, x, y, [col(c), col(d)], on, k); return; } const R = 7 * k; for (let j = -R; j <= R; j++) { const w = Math.round(Math.sqrt((R + 0.3) ** 2 - j * j)); if (on) { rect(q, x - w - 1, y + j, w * 2 + 3, 1, 'k'); if (Math.abs(j) < R) { rect(q, x - w + 1, y + j, w * 2 - 1, 1, c); rect(q, x + Math.max(1, w - 2 * k), y + j, 2 * k, 1, d); } } else if ((j + 99) % 2 === 0) { rect(q, x - w, y + j, 1, 1, 's'); rect(q, x + w, y + j, 1, 1, 's'); } }
  if (on) { rect(q, x - 2 * k - 1, y + R, 4 * k + 3, 8 * k + 1, 'k'); rect(q, x - 2 * k, y + R, 4 * k + 1, 2 * k, 'c'); rect(q, x - 2 * k, y + R + 2 * k, 4 * k + 1, 6 * k - 1, 'o'); rect(q, x + k, y + R + 2 * k, k, 6 * k - 1, 'B'); rect(q, x - 3 * k, y - 4 * k, 2 * k, k, 'c'); } else for (let j = 1; j < 9 * k; j += 2) { rect(q, x - 2 * k, y + R + j, 1, 1, 's'); rect(q, x + 2 * k, y + R + j, 1, 1, 's'); }
}
const PEGS = ['minku', ...LADDER];
function pegs(y, skip = null) { PEGS.forEach((r, i) => { const x = Math.round(ART.on ? ox - 8 + (i - 2.5) * 24 : ox + (i - 2.5) * 27); racketIcon(x, y, PEG[r], (r === 'minku' || save.hung.includes(r)) && r !== skip); rect(q, x - 1, y - 10, 3, 4, 'k'); rect(q, x, y - 10, 1, 2, 'l'); }); }
const GUEST_SAY = {
  sunja: ['10년을 봤다. 혼자 치는 등.', '이제 나도 여기 건다.'], haneul: ['3초면 끝날 줄 알았는데.', '여기 걸어도 돼요?'], docheol: ['7년 만에 박자가 맞네요.', '이 못, 비어 있습니까?'],
  yuna: ['노트 마지막 장이에요.', '여기 적고, 걸고 갈게요.'], xeno: ['나도 벽이랑만 쳤어요.', '이젠 여기서 칠래요.'],
};

function nightEnd(win) {
  const n = NIGHTS[mode.stage ?? save.night?.stage ?? 0], r = mode.rival, y = oy + 34; dimmer();
  const head = mode.done === 'clear' ? `${n.name} 우승` : win ? '이겼다' : mode.done ? '탈락' : '공이 깨졌다';
  (win ? gold : big)(head, ox, y, mode.done ? 2 : win ? 3 : 2, 0.5); text(q, `${m.score.me} : ${m.score.opp}`, ox, y + 38, { font: 'b', align: 0.5 });
  LADDER.forEach((l, i) => { const x = ox - 68 + i * 34, ok = i < mode.at + (win ? 1 : 0), here = i === mode.at; rect(q, x - 13, y + 60, 27, 32, 'k'); rect(q, x - 12, y + 61, 25, 30, ok ? 'y' : here ? 'r' : 'g'); rect(q, x - 10, y + 63, 21, 26, ok || here ? FRAME[l] : 'G'); q.save(); q.beginPath(); q.rect(x - 10, y + 63, 21, 26); q.clip(); drawFigure(q, l, 'idle', 0, x, y + 118, { flip: true, variant: ok || here ? null : 'ink', face: ok ? 'down' : here && !win ? 'happy' : null }); q.restore(); if (ok) { rect(q, x + 1, y + 82, 13, 11, 'k'); rect(q, x + 2, y + 83, 11, 9, 'r'); text(q, '승', x + 8, y + 83, { font: 's', align: 0.5 }); } });
  for (let i = 0; i < n.balls; i++) { const lost = i >= mode.balls, now_ = !win && i === mode.balls; ballIcon(ox + (i - (n.balls - 1) / 2) * 34, y + 118 + (now_ ? Math.max(0, Math.round((1.6 - overT) * -8) % 2) : 0), !lost, 2); }
  if (mode.done === 'fail') { text(q, `${FLOW.ROUND[mode.at]}까지 갔다`, ox, y + 142, { font: 'b', align: 0.5, color: 'c' }); text(q, mode.record ? '가장 멀리 왔다.' : `최고: ${save.nlog.i >= 5 ? '우승' : `${FLOW.ROUND[save.nlog.i]}까지`}`, ox, y + 160, { align: 0.5, color: mode.record ? 'y' : 'l' }); btn('again', ox - 74, H - 88, 148, 34, '다시 접수한다', () => go(() => startNight(true)), { main: true }); btn('hub', ox - 74, H - 46, 148, 28, '탁구장으로', toGym); } else if (mode.done === 'clear') { text(q, mode.first ? `${FLOW.withJosa(RIVALS[mode.guest].name, '이', '가')} 라켓을 건다` : `공 ${mode.balls}개를 남겼다`, ox, y + 142, { font: 's', align: 0.5 }); btn('visit', ox - 74, H - 70, 148, 34, '탁구장으로', () => { if (mode.first) go(() => { visitT = 0; screen = 'visit'; m = null; }); else toGym(); }, { main: true }); } else {
    if (ART.on) board(q, ox - 86, y + 138, 172, 18, 'dark', { depth: 1, plain: true });
    text(q, `${m.R.name}: ${win ? (isDeep() ? LOST_SAY[r] : SAY[r].win) : isDeep() ? DEEP[mode.rival].hint : SAY[r].hint}`, ox, y + 142, { align: 0.5, font: 's', color: 'c' });
    btn('again', ox - 74, H - 88, 148, 34, win ? (save.night.offer ? '한 수 고르기' : `${FLOW.ROUND[mode.at + 1]}: ${RIVALS[LADDER[mode.at + 1]].name}`) : '…다시.', () => go(() => startNight(!win)), { main: true, k: win ? 1 : 2 }); const sw = !win && own('bag') && !save.night.swap; if (!win) whyLine(y + 156);
    btn('hub', ox - 74, H - 46, sw ? 72 : 148, 28, '탁구장으로', toGym); if (sw) btn('swap', ox + 2, H - 46, 72, 28, '라켓 바꾸기', () => { const n = save.night; n.swap = true; n.racket = n.racket === 'minku' ? 'haneul' : 'minku'; store(); pop(RACKET[n.racket].name, ox, oy + 120, { color: 'y', font: 'b', len: 1.4 }); });
  }
}
let visitT = 0;
/** 밤을 넘긴 뒤: 그 사람이 탁구장에 와서 라켓을 건다 */
function visit() {
  room('room', alley); const g = mode.guest, t = visitT, hung = t > 2.6, A = ART.on, h = hall(), y = oy + (A ? h.peg + 8 : 70), px = A ? ox - 70 + PEGS.indexOf(g) * 24 : Math.round(ox + (PEGS.indexOf(g) - 2.5) * 27); if (A) hallPegs(h, true, hung ? null : g); else pegs(y, hung ? null : g);
  const x = t < 1.8 ? W + 20 - (W + 20 - (px + 20)) * (t / 1.8) : px + 20, an = t < 1.8 ? ['step', Math.floor(t * 9) % 4] : t < 2.6 ? ['fist', 1] : ['idle', Math.floor(t * 2) % 2];
  q.globalAlpha = 0.5; rect(q, x - 16, oy + 178, 32, 5, 'k'); rect(q, ox - 86, oy + 198, 32, 5, 'k'); q.globalAlpha = 1;
  drawFigure(q, g, an[0], an[1], x, oy + 182, { flip: true, face: hung ? 'happy' : null }); drawFigure(q, heroKey(), 'idle', Math.floor(now * 1.8) % 2, ox - 70, oy + 202);
  if (t > 2.6 && t < 3) for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, d = 12 + (t - 2.6) * 40; rect(q, px + Math.cos(a) * d, y + Math.sin(a) * d, 2, 2, 'y'); }
  if (t > 3) { panel(q, ox - 82, oy + 216, 164, 46, { fill: 'c', hi: 'w', lo: 's' }); text(q, RIVALS[g].name, ox - 74, oy + 220, { font: 'b', color: 'R' }); GUEST_SAY[g].forEach((l, i) => text(q, l, ox - 74, oy + 234 + i * 13, { font: 's', color: 'k' })); }
  if (t > 3.2) text(q, `못 ${save.hung.length + 1}/6`, ox, oy + 265, { font: 'b', align: 0.5, line: 'k', color: 'y' });
  if (t > 3.6) btn('hub', ox - 74, H - 34, 148, 28, '탁구장으로', toGym, { main: true });
}
/** 라켓 고르기 두 칸. fixed 면 이미 들고 나온 라켓이라 바꿀 수 없다 */
const airy = () => ART.on && H > 350; // 세로가 넉넉하면 줄을 띄운다
function racketPick(y, fixed = null) {
  const L = airy() ? 14 : 11; Object.entries(RACKET).forEach(([k, r], i) => { const Y = y + i * (airy() ? 54 : 46), on = (fixed ?? save.racket) === k; if (!fixed) buttons.push({ id: `r${i}`, x: ox - 84, y: Y, w: 168, h: 42, go: () => { save.racket = k; store(); } }); panel(q, ox - 84, Y - (ART.on ? 2 : 0), 168, airy() ? 52 : ART.on ? 45 : 42, on ? { fill: 'c', hi: 'w', lo: 'y' } : { fill: 'n', hi: 'g', lo: 'k' }); racketIcon(ox - 68, Y + 14, r.c, true); text(q, r.name, ox - 50, Y + 2, { font: 'b', color: on ? 'R' : 'l' }); if (on) text(q, '고름', ox + 78, Y + 4, { font: 's', align: 1, color: 'R' }); r.say.forEach((t, j) => text(q, t, ox - 50, Y + (airy() ? 19 : 16) + j * L, { font: 's', color: on ? 'k' : 'G' })); });
}
function nightScreen() {
  room('room', alley); dimmer(); const n = save.night, S = n?.stage ?? stageOf(save.hung), N = NIGHTS[S], y = Math.max(8, oy), best = (save.nlog?.stage ?? 0) === S ? save.nlog : null;
  gold(N.name, ox - 82, y + 4, 2); if (ART.on) board(q, ox - 86, y + 29, 172, 15, 'dark', { depth: 1, plain: true }); text(q, `${FLOW.PLACE_NAME[S]} · 빨간 칸은 진심`, ox - 82, y + 32, { font: 's', color: 'c' });
  LADDER.forEach((l, i) => { const x = ox - 68 + i * 34, Y = y + 50, ok = n && i < n.i, here = i === (n?.i ?? 0), deep = N.serious.includes(l); rect(q, x - 15, Y, 31, 38, 'k'); rect(q, x - 14, Y + 1, 29, 36, here ? 'y' : 'c'); rect(q, x - 12, Y + 3, 25, 32, FRAME[l]); q.save(); q.beginPath(); q.rect(x - 12, Y + 3, 25, 32); q.clip(); drawFigure(q, l, 'idle', here ? Math.floor(now * 1.8) % 2 : 0, x, Y + (ART.on && l === 'xeno' ? 65 : 60), { flip: true, face: ok ? 'down' : null }); q.restore(); rect(q, x - 15, Y + 35, 31, 13, 'k'); rect(q, x - 14, Y + 36, 29, 11, deep ? 'r' : '#232a4a'); text(q, FLOW.ROUND[i], x + 0.5, Y + 37, { font: 's', align: 0.5 }); if (ok) { rect(q, x + 3, Y - 3, 14, 13, 'k'); rect(q, x + 4, Y - 2, 12, 11, 'm'); text(q, '승', x + 10, Y - 1, { font: 's', align: 0.5 }); } });
  if (ART.on) board(q, ox - 86, y + 102, 172, 15, 'dark', { depth: 1, plain: true }); text(q, `${RIVALS[N.guest].name}: ${BET_SAY[N.guest]}`, ox, y + 105, { font: 's', align: 0.5, color: 'y' });
  const by = y + (airy() ? 128 : 125); for (let i = 0; i < N.balls; i++) ballIcon(ox - 74 + i * 20, by + 2, !n || i < n.balls, 1.5); text(q, '지면 공 하나. 다 내면 탈락', ox - 76 + N.balls * 20, by - 1, { font: 's' });
  text(q, `${FLOW.stepOf(save) < FLOW.ROAD.length ? FLOW.stepOf(save) + 1 : 7}/7`, ox + 82, y + 14, { font: 'b', align: 1, color: 'y' });
  if (n?.hands?.length) n.hands.forEach((id, i) => { rect(q, ox + 68 - i * 16, by - 5, 14, 14, 'k'); icon(id, ox + 70 - i * 16, by - 3, 'y'); }); else if (best) text(q, best.i >= 5 ? '최고: 우승' : `최고: ${FLOW.ROUND[best.i]}`, ox + 82, y + 32, { font: 's', align: 1, color: 'M' });
  racketPick(by + (airy() ? 16 : 13), n?.racket);
  btn('go', ox - 84, H - 46, 110, 34, n ? `${FLOW.ROUND[n.i]}: ${RIVALS[LADDER[n.i]].name}` : '출전한다', () => go(() => startNight()), { main: true }); btn('back', ox + 30, H - 46, 54, 34, '탁구장으로', toGym);
}
// ── 왕 자리 화면 ─────────────────────────────────────
/** 사인볼 하나. 없으면 분필 동그라미 */
function signBall(id, x, y, on, r = 4) {
  if (TOON.on) { TN.wearBall(q, x, y, r, col(BALLS[id].c), on); return; }
  if (ART.on && r === 4) { signed(q, id, x, y, col(BALLS[id].c), on); return; }
  if (!on) { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; rect(q, x + Math.cos(a) * r, y + Math.sin(a) * r, 1, 1, 's'); } return; }
  for (let j = -r - 1; j <= r + 1; j++) { const w = Math.round(Math.sqrt(Math.max(0, (r + 1.3) ** 2 - j * j))); rect(q, x - w, y + j, w * 2 + 1, 1, 'k'); }
  for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt((r + 0.3) ** 2 - j * j)); rect(q, x - w, y + j, w * 2 + 1, 1, BALLS[id].c); }
  rect(q, x - Math.round(r / 2), y - Math.round(r / 2), Math.ceil(r / 3), 1, 'c'); for (let i = -Math.floor(r / 2); i <= r / 2; i++) rect(q, x + i, y + 1 + (Math.abs(i) % 2), 1, 1, 'k'); // 서명
}
function shelf(y) {
  if (ART.on) { board(q, ox - 72, y + 5, 128, 6, 'plank', { depth: 2 }); BALL_IDS.forEach((id, i) => signBall(id, Math.round(ox - 8 + (i - 4.5) * 12.4), y + 1, has(id))); return; }
  rect(q, ox - 70, y + 6, 141, 5, 'k'); rect(q, ox - 69, y + 6, 139, 3, 'o'); rect(q, ox - 69, y + 6, 139, 1, 's');
  BALL_IDS.forEach((id, i) => signBall(id, Math.round(ox + (i - 4.5) * 14), y + 1, has(id)));
}
function kingScreen() {
  room('room', alley); dimmer(); const y = Math.max(8, oy);
  gold('챔피언 방어전', ox - 82, y + 4, 2); text(q, `최고 ${save.king}명`, ox + 82, y + (ART.on ? 14 : 14), { font: 's', align: 1, color: 'y' });
  if (ART.on) board(q, ox - 86, y + 29, 172, 15, 'dark', { depth: 1, plain: true }); text(q, '이기면 남는다. 줄은 끝이 없다.', ox - 82, y + 32, { font: 's', color: 'c' });
  LADDER.forEach((r, i) => { q.save(); q.beginPath(); q.rect(0, y + 41, W, 63); q.clip(); const x = ox + 74 - i * 24; foot(x, y + 102); drawFigure(q, r, 'idle', Math.floor(now * 1.6 + i) % 2, x, y + 102, { flip: true }); q.restore(); }); foot(ox - 62, y + 102); drawFigure(q, heroKey(), 'ready', 0, ox - 62, y + 102);
  if (ART.on) board(q, ox - 86, y + 106, 172, airy() ? 50 : 42, 'dark', { depth: 1, plain: true });
  ['3점을 먼저 내면 돌려보낸다.', '지면 공이 깨지고 다음 사람이 온다.', '한 바퀴마다 빨라지고 앞서 온다.'].forEach((t, i) => text(q, t, ox - 80, y + (airy() ? 112 : 110) + i * (airy() ? 14 : 12), { font: 's', color: i === 2 ? 'y' : 'c' }));
  racketPick(y + (airy() ? 164 : ART.on ? 154 : 150)); btn('go', ox - 84, H - 46, 110, 34, '도전을 받는다', () => go(() => kingNext(true)), { main: true }); btn('back', ox + 30, H - 46, 54, 34, '탁구장으로', toGym);
}
function gotCard(id, y) {
  const b = BALLS[id]; panel(q, ox - 82, y, 164, 40, { fill: 'c', hi: 'w', lo: 'y' }); signBall(id, ox - 64, y + 19, true, 9); text(q, `사인볼 「${b.name}」`, ox - 46, y + 6, { font: 'b', color: 'R' }); text(q, `${b.gift}${b.wear ? '를 쓸 수 있다' : ' 생겼다'}`.replace(/(.)를 쓸/, (_, c) => ((c.charCodeAt(0) - 0xac00) % 28 ? `${c}을 쓸` : `${c}를 쓸`)).replace(/(.) 생겼다/, (_, c) => ((c.charCodeAt(0) - 0xac00) % 28 ? `${c}이 생겼다` : `${c}가 생겼다`)), ox - 46, y + 22, { font: 's', color: 'k' });
}
function kingScreenEnd(win) {
  dimmer(); const y = oy + 34, end = mode.over, foe = m.R.name;
  if (end) {
    text(q, `${run.n}명`, ox, y - 8, { font: 'b', k: 4, align: 0.5, line: 'k', color: 'y' }); text(q, '돌려보냈다', ox, y + 42, { font: 'b', align: 0.5 }); const rec = run.n > run.before;
    text(q, rec ? '새 기록!' : `최고 ${save.king}명`, ox, y + 58, { font: rec ? 'b' : 's', align: 0.5, color: rec ? 'M' : 'l' });
    drawFigure(q, mode.look ?? mode.rival, 'fist', 1 + Math.floor(now * 3) % 2, ox + 40, oy + 164, { flip: true, face: 'happy' }); drawFigure(q, heroKey(), 'again', Math.min(3, Math.floor((overT - 0.5) * 3.2)), ox - 36, oy + 164);
    if (run.got.length) { text(q, `새 사인볼 ${run.got.length}개`, ox, oy + 172, { font: 's', align: 0.5, color: 'c' }); run.got.slice(0, 10).forEach((id, i) => signBall(id, ox + (i - (Math.min(10, run.got.length) - 1) / 2) * 16, oy + 192, true, 6)); } else text(q, `${foe}: ${isDeep() ? DEEP[mode.rival].hint : SAY[mode.rival].hint}`, ox, oy + 180, { font: 's', align: 0.5 });
    if (FLOW.mustSee(save)) btn('hub', ox - 74, H - 100, 148, 40, '탁구장으로', toGym, { main: true }); else btn('again', ox - 74, H - 100, 148, 40, '…다시.', () => go(() => kingNext(true)), { main: true, k: 2 }); btn('shelf', ox - 74, H - 50, 72, 28, '옷장', () => { peek = run.got[0] ?? peek; go('shelf'); }); if (!FLOW.mustSee(save)) btn('hub', ox + 2, H - 50, 72, 28, '탁구장으로', toGym);
    return;
  }
  const nx = kingMatch(run.i, save.hung);
  text(q, win ? `${run.n}명째` : '공이 깨졌다', ox, y, { font: 'b', k: win ? 3 : 2, align: 0.5, line: 'k', color: win ? 'y' : 'c' }); text(q, `${m.score.me} : ${m.score.opp}`, ox, y + 40, { font: 'b', align: 0.5 });
  for (let i = 0; i < KING.balls; i++) ballIcon(ox + (i - 1) * 34, y + 66, i < run.balls || (!win && i === run.balls && overT < 1.4 && Math.floor(overT * 10) % 2 === 0), 2);
  if (mode.got.length) mode.got.slice(0, 2).forEach((id, i) => gotCard(id, oy + 122 + i * 46));
  const Y = H - 92; if (nx.lap > Math.floor(mode.at / 5)) text(q, `${nx.lap + 1}바퀴째. 더 빨라진다`, ox, Y - 16, { font: 'b', align: 0.5, color: 'r', line: 'k' });
  btn('next', ox - 74, Y, 148, 40, `다음: ${RIVALS[nx.rival].name}`, () => go(() => kingNext()), { main: true });
}
// ── 리그 화면 ────────────────────────────────────────
const FORE = { win: ['이긴다', 'm'], lose: ['진다', 'g'], even: ['반반', 'o'] };
const SC = { cut: 'p', fast: 'u', tempo: 'R', read: 'P', mirror: 'g' };
function chip(s, x, y, c, al = 0) { if (TOON.on) { const w = textW(s, 's') + 12; x -= w * al; TN.slant(q, x, y, w, 13, c === 'R' ? TN.CORAL : col(c), 0.2); text(q, s, x + 6, y + 2, { font: 's' }); return w; } const w = textW(s, 's') + 8; x = Math.round(x - w * al); rect(q, x, y, w, 13, 'k'); rect(q, x + 1, y + 1, w - 2, 11, c); text(q, s, x + 4, y + 2, { font: 's', color: 'c' }); return w; }
function bust(key, x, y, w, h, c, o = {}) { if (TOON.on) { TN.bust(q, key, x, y, w, h, col(c), { ink: o.ink, now, anim: o.anim, down: o.face === 'down' }); return; } rect(q, x, y, w, h, 'k'); rect(q, x + 1, y + 1, w - 2, h - 2, c); q.save(); q.beginPath(); q.rect(x + 1, y + 1, w - 2, h - 2); q.clip(); drawFigure(q, key, o.anim ?? 'idle', o.f ?? 0, x + w / 2, y + (ART.on ? 63 : o.dy ?? 58), { flip: key.slice(0, 5) !== 'minku', face: o.face ?? null, variant: o.ink ? 'ink' : null }); q.restore(); }
const lookOf2 = (team, p) => LG.matchFor(team, p).look;
function leagueScreen() {
  room('room', alley); dimmer(); const L = save.league, y = Math.max(6, oy - 6), R = LG.rank(L), fin = L.done > 0;
  gold(fin ? (L.done === 1 ? '우승!' : `${L.done}위`) : '동네 리그', ox - 82, y + 2, 2); text(q, FLOW.repOK(save) ? '동네 대표' : `${FLOW.REP}위까지 전국행`, ox + 82, y + 5, { font: 's', align: 1, color: 'l' }); text(q, fin ? `봄 시즌 ${L.no}` : `${L.week + 1}/${LG.LAST}주째`, ox + 82, y + 17, { font: 's', align: 1, color: 'c' });
  // 칠판 순위표
  if (ART.on) board(q, ox - 86, y + 31, 172, 114, 'dark', { depth: 1, quiet: true }); else { rect(q, ox - 85, y + 32, 171, 112, 'k'); rect(q, ox - 84, y + 33, 169, 110, 'o'); rect(q, ox - 81, y + 36, 163, 104, 't'); } text(q, '순위', ox - 76, y + 39, { font: 's', color: 'l' }); text(q, '승점', ox + 76, y + 39, { font: 's', color: 'l', align: 1 });
  R.forEach((t, i) => { const Y = y + 52 + i * 17; if (t === 0) rect(q, ox - 80, Y - 1, 160, 16, ART.on ? '#46558c' : 'T'); text(q, String(i + 1), ox - 74, Y + 1, { font: 'b', color: i ? 'l' : 'y' }); rect(q, ox - 63, Y + 2, 7, 9, 'k'); rect(q, ox - 62, Y + 3, 5, 7, LG.TEAMS[t].c); text(q, LG.TEAMS[t].name, ox - 50, Y + 1, { font: t === 0 ? 'b' : 'r', color: t === 0 ? 'y' : 'c' }); text(q, String(L.pts[t]), ox + 74, Y + 1, { font: 'b', align: 1, color: t === 0 ? 'y' : 'c' }); });
  const Y = y + 150;
  if (fin) {
    const win = L.done === 1; ['minku', 'sunja', 'haneul'].forEach((r, i) => drawFigure(q, r === 'minku' ? heroKey() : r, win ? 'fist' : 'idle', win ? 1 + Math.floor(now * 3 + i) % 2 : 0, ox - 44 + i * 44, Y + 74, { flip: r !== 'minku', face: r === 'minku' ? null : win ? 'happy' : 'down' }));
    text(q, win ? `벽 앞에 우승기 ${save.flags}장이 걸렸다` : `선두와 ${L.pts[R[0]] - L.pts[0]}점 차. 내년에 보자.`, ox, Y + 82, { font: 's', align: 0.5, color: win ? 'y' : 'c' });
    btn('go', ox - 84, H - 42, 110, 32, FLOW.mustSee(save) ? '탁구장으로' : '다음 시즌', () => { if (FLOW.mustSee(save)) return toGym(); go(() => { save.league = LG.newSeason(Date.now() >>> 0, L.no + 1); store(); }); }, { main: true });
  } else {
    const foe = LG.foeOf(L), T = LG.TEAMS[foe], lead = Math.max(...L.pts.slice(1)); const G = ART.on ? 20 : 0; panel(q, ox - 84, Y, 168, 92 + G, { fill: 'c', hi: 'w', lo: 's' }); text(q, `이번 주: ${T.name}`, ox - 78, Y + 4, { font: 'b', color: 'R' });
    T.men.forEach((p, i) => { const X = ox - 78 + i * 53; if (G) { bust(lookOf2(foe, p), X + 4, Y + 20, 42, 32, T.c, { f: Math.floor(now * 1.6 + i) % 2 }); chip(LG.STYLE[p.style] + (p.cap ? '★' : ''), X + 25, Y + 67, SC[p.style], 0.5); } else { bust(lookOf2(foe, p), X, Y + 18, 50, 31, T.c, { dy: 49, f: Math.floor(now * 1.6 + i) % 2 }); chip(LG.STYLE[p.style] + (p.cap ? '★' : ''), X + 1, Y + 35, SC[p.style]); } text(q, p.name, X + 25, Y + (G ? 54 : 51), { font: 's', align: 0.5, color: p.cap ? 'R' : 'k' }); });
    text(q, T.say, ox - 78, Y + 65 + G, { font: 's', color: 'k' }); text(q, L.week === LG.LAST - 1 ? (lead < L.pts[0] ? '마지막 주. 선두를 지켜라.' : `마지막 주. 선두와 ${lead - L.pts[0]}점 차.`) : '이기면 3점, 비기면 1점', ox - 78, Y + 77 + G, { font: 's', color: 'B' });
    btn('go', ox - 84, H - 42, 110, 32, `다음: ${T.short}전`, () => { if (!L.tie) LG.beginTie(L); store(); sel = null; go('board'); }, { main: true });
  }
  btn('back', ox + 30, H - 42, 54, 32, '탁구장으로', toGym);
}
/** 상대가 한 명 나왔다. 우리 셋 중 누가 받을까 */
function boardScreen() {
  const L = save.league, t = L.tie; if (!t) { screen = 'league'; return; } room('room', alley); dimmer(); const y = Math.max(4, oy - 6), p = LG.nowMan(L), T = LG.TEAMS[t.foe], n = t.res.length;
  panel(q, ox - 86, y, 172, 26, { fill: 'N', hi: 'G', lo: 'n' }); text(q, '새마을', ox - 80, y + 7, { font: 'b' }); text(q, T.short, ox + 80, y + 7, { font: 'b', align: 1 }); text(q, `${t.us} : ${t.them}`, ox, y + 1, { font: 'b', k: 2, align: 0.5, color: 'y' });
  text(q, `${n + 1}번째 경기. 상대가 나왔다.`, ox, y + 32, { font: 's', align: 0.5, color: 'c' });
  const Y = y + 46; panel(q, ox - 86, Y, 172, 72, { fill: T.c, hi: 'c', lo: 'k' }); q.save(); q.beginPath(); q.rect(ox - 85, Y + 1, 170, 68); q.clip(); drawFigure(q, lookOf2(t.foe, p), 'ready', Math.floor(now * 2) % 2, ox - 46, Y + 66, { flip: true }); q.restore();
  rect(q, ox - 14, Y + 5, 94, 60, 'k'); rect(q, ox - 13, Y + 6, 92, 58, 'n'); text(q, p.name, ox - 8, Y + 9, { font: 'b', k: 1 }); const cw = chip(LG.STYLE[p.style], ox - 8, Y + 23, SC[p.style]); chip(p.cap ? '주장 2점' : '1점', ox - 6 + cw, Y + 23, p.cap ? 'r' : 'G');
  const rest = LG.restMen(L); text(q, rest.length ? '아직 남은 사람' : '마지막 경기', ox - 8, Y + 39, { font: 's', color: 'l' }); let rx = ox - 8; for (const r of rest) { rx += chip(LG.STYLE[r.style] + (r.cap ? '★' : ''), rx, Y + 50, SC[r.style]) + 2; }
  // 우리 셋
  ['me', ...Object.keys(LG.MATES)].forEach((w, i) => {
    const X = ox - 86 + i * 58, B = Y + 78, free = t.bench.includes(w), on = (t.who ?? sel) === w, M = LG.MATES[w], f = M && free ? FORE[LG.foresee(M.style, p.style)] : null, done = t.res.find((r) => r.who === w);
    if (free) buttons.push({ id: `w${i}`, x: X, y: B, w: 56, h: 86, go: () => { sel = w; } });
    rect(q, X, B - (on ? 2 : 0), 56, 86, on ? 'y' : 'k'); rect(q, X + 1, B + 1 - (on ? 2 : 0), 54, 84, free ? 'c' : 'G'); const b = B - (on ? 2 : 0); bust(M ? w : heroKey(), X + 5, b + 4, 46, 40, on ? 'O' : 'v', { ink: !free, f: Math.floor(now * 1.8 + i) % 2 });
    text(q, M?.name ?? '도민구', X + 28, b + 46, { font: 'b', align: 0.5, color: 'k' }); chip(M ? LG.STYLE[M.style] : '나', X + 28, b + 58, M ? SC[M.style] : 'r', 0.5); if (done) chip(done.won ? '이겼다' : '졌다', X + 28, b + 71, done.won ? 'm' : 'g', 0.5); else if (f) chip(f[0], X + 28, b + 71, f[1], 0.5); else text(q, '직접 친다', X + 28, b + 72, { font: 's', align: 0.5, color: 'R' });
  });
  const G = Y + 170; text(q, '커트 > 속공 > 변박 > 읽기 > 커트', ox, G, { font: 's', align: 0.5, color: 'l' });
  if (t.who) { btn('go', ox - 84, H - 40, 168, 32, t.who === 'me' ? `이어 친다  ${(t.score ?? [0, 0]).join(' : ')}` : `이어 본다: ${LG.MATES[t.who].name}`, () => go(() => sendOut(t.who)), { main: true }); return; }
  if (sel && t.bench.includes(sel)) btn('go', ox - 84, H - 40, 168, 32, sel === 'me' ? '내가 나간다' : `${LG.MATES[sel].name}, 부탁해요`, () => go(() => sendOut(sel)), { main: true }); else text(q, '누가 받을까? 한 번씩만 나간다.', ox, H - 30, { font: 'b', align: 0.5, color: 'y', line: 'k' });
}
const TALE = { cut: ['깎인 공이 낮게 깔린다.', '상대 공이 네트에 걸렸다.'], fast: ['공이 벌써 지나갔다.', '상대가 라켓을 못 뻗었다.'], tempo: ['발소리가 어긋난다.', '상대가 헛쳤다.'], read: ['칠 곳에 먼저 가 있다.', '노트에 다 있던 공이었다.'], mirror: ['친 대로 돌아온다.', '먼저 지친 건 상대였다.'] };
/** 팀원 경기 중계: 4초. 누르면 넘어간다 */
function relayScreen() {
  const r = relay, M = LG.MATES[r.who], t = r.t, end = t > 2.6; mode = { place: 'hall', rival: r.who }; room(hallKey(r.who), hallOf(r.who)); const w = Math.floor(t * 1.6) % 2, hit = (k) => (end ? ['idle', 0] : w === k ? ['wall', Math.min(2, Math.floor((t * 1.6 % 1) * 6))] : ['ready', Math.floor(t * 6) % 2]);
  const a = end ? (r.won ? ['fist', 1 + Math.floor(t * 4) % 2] : ['kneel', 2]) : hit(0), b = end ? (r.won ? ['kneel', 2] : ['fist', 1 + Math.floor(t * 4) % 2]) : hit(1);
  drawNet(q, ox, oy, 0); q.globalAlpha = 0.5; rect(q, ox - 72, oy + 236, 36, 5, 'k'); rect(q, ox + 36, oy + 236, 36, 5, 'k'); q.globalAlpha = 1; drawFigure(q, r.who, a[0], a[1], ox - 54, oy + 240, { face: end ? (r.won ? 'happy' : 'down') : null }); drawFigure(q, lookOf2(r.foe, r.p), b[0], b[1], ox + 54, oy + 240, { flip: true, face: end ? (r.won ? 'down' : 'happy') : null });
  if (!end) { const k = t * 1.6 % 1, x = w === 0 ? -34 + k * 68 : 34 - k * 68, z = Math.sin(k * 3.14) * 26; rect(q, ox + x - 2, oy + 206 - z, 5, 5, 'k'); rect(q, ox + x - 1, oy + 207 - z, 3, 3, 'O'); }
  const lines = TALE[r.won ? M.style : r.p.style]; panel(q, ox - 84, oy + 30, 168, 62, { fill: 'n', hi: 'g', lo: 'k' }); text(q, `${M.name} 대 ${r.p.name}`, ox, oy + 36, { font: 'b', align: 0.5, color: 'y' }); if (t > 0.5) text(q, lines[0], ox, oy + 54, { font: 's', align: 0.5 }); if (t > 1.6) text(q, lines[1], ox, oy + 68, { font: 's', align: 0.5 });
  if (end) text(q, r.won ? '이겼다!' : '졌다…', ox, oy + 112, { font: 'b', k: 2, align: 0.5, line: 'k', color: r.won ? 'y' : 'c' });
  btn('go', ox - 74, H - 44, 148, 30, end ? '다음' : '결과 보기', () => { if (r.t < 2.6) { r.t = 2.6; return; } go(() => { leagueRecord(r.won); relay = null; afterBoard(); }); }, { main: true });
}
function tieScreen() {
  const L = save.league, K = L.last; room('room', alley); dimmer(); const y = Math.max(8, oy), g = K.us - K.them; text(q, g > 0 ? '이겼다' : g < 0 ? '졌다' : '비겼다', ox, y + 6, { font: 'b', k: 3, align: 0.5, line: 'k', color: g > 0 ? 'y' : 'c' });
  text(q, `새마을 ${K.us} : ${K.them} ${LG.TEAMS[K.foe].short}`, ox, y + 48, { font: 'b', align: 0.5 }); text(q, `승점 +${g > 0 ? 3 : g < 0 ? 0 : 1}`, ox, y + 63, { font: 'b', align: 0.5, color: 'M' });
  K.res.forEach((r, i) => { const Y = y + 82 + i * 22, p = LG.manOf(K.foe, r.p); panel(q, ox - 84, Y, 168, 19, { fill: r.won ? 'c' : 'G', hi: 'w', lo: 's', depth: 1 }); text(q, LG.MATES[r.who]?.name ?? '도민구', ox - 78, Y + 4, { font: 'b', color: 'k' }); text(q, r.won ? '승' : '패', ox, Y + 4, { font: 'b', align: 0.5, color: r.won ? 'R' : 'n' }); text(q, p.name + (p.cap ? ' ★' : ''), ox + 78, Y + 4, { align: 1, color: 'k' }); });
  text(q, '다른 탁구대 소식', ox, y + 156, { font: 's', align: 0.5, color: 'l' }); K.out.slice(1).forEach(([a, b, c, d], i) => text(q, `${LG.TEAMS[a].short}  ${c} : ${d}  ${LG.TEAMS[b].short}`, ox, y + 170 + i * 15, { font: 'b', align: 0.5, color: 'c' }));
  text(q, g > 0 ? '차하늘: "봤죠? 우리 팀이에요."' : g < 0 ? '오순자: "밥 먹고 다음 주에 보자."' : '오순자: "비긴 것도 승점이다."', ox, H - 72, { font: 's', align: 0.5, color: 'y' });
  btn('go', ox - 74, H - 54, 148, 34, L.done ? '시즌 결과' : '순위표 보기', () => go('league'), { main: true });
}
let peek = null; // 선반에서 보고 있는 사인볼
/** 전체판의 옷장: 종류별로 나누고, 누르면 위에서 입어 본다 */
let rack = 'bat', rackAt = 0; const pics = new Map(), OLD_KIND = { rubber: 'bat', top: 'top', band: 'head', face: 'head' };
const RACK = !FULL ? [] : [...BALL_IDS.map((id) => ({ id, kind: OLD_KIND[BALLS[id].wear[0]], slot: BALLS[id].wear[0], val: BALLS[id].wear[1], name: BALLS[id].gift, say: '', cost: 0, how: WEAR[id][1], has: () => has(id) })), ...(TOON.flat ? CL.GOOD_IDS.map((id) => { const g = CL.GOODS[id]; return { id, kind: g.kind, slot: g.slot, val: id, name: g.name, say: g.say, cost: g.cost, tell: CL.GEAR[id]?.tell, how: g.when?.[1], has: () => CL.owned(save, id) }; }) : [])];
const RACKS = CL.KINDS.filter(([k]) => RACK.some((g) => g.kind === k));
/** 탁구채와 바지 그림 한 칸. 큰 그림을 게임과 같은 도트로 굳힌다 */
function goodsPic(g, got) { const k = `${g.id}${got}`; let c = pics.get(k); if (!c) { const b = canvasOf(100, 100), p = b.getContext('2d'); p.translate(50, 46); p.scale(1.5, 1.5); if (g.kind === 'bat') { p.rotate(0.5); CL.BATS[g.val](p); } c = TN.dots(b, 0.62, got ? null : 'ink'); pics.set(k, c); } return c; }
function rackIcon(g, X, Y, w, h, got) {
  if (g.kind === 'fx') { if (got) CL.flare(q, g.val, X + w / 2, Y + h / 2 - 1, 0.7); else { q.globalAlpha = 0.35; CL.flare(q, g.val, X + w / 2, Y + h / 2 - 1, 0.7); q.globalAlpha = 1; } for (const [i, a, b] of [[0, -9, 8], [1, 9, -8], [2, 8, 9]]) if (got) CL.bit(q, g.val, X + w / 2 + a, Y + h / 2 + b, 1.7, i); return; }
  if (g.kind === 'bat') { if (CL.BATS[g.val]) { const c = goodsPic(g, got); q.imageSmoothingEnabled = false; q.drawImage(c, Math.round(X + w / 2 - c.width / 4), Math.round(Y + h / 2 - c.height / 4), c.width / 2, c.height / 2); } else racketIcon(X + w / 2, Y + h / 2 - 4, got ? 'y' : 'g', got, 1); return; }
  if (g.kind === 'pants' || g.kind === 'top') { const top = g.kind === 'top'; q.save(); q.beginPath(); q.rect(X + 2, Y + 2, w - 4, h - 4); q.clip(); drawFigure(q, heroKey({ [g.slot]: g.val }), TOON.on ? 'sign' : 'idle', 0, X + w / 2, Y + h + (top ? 28 : -1), { size: top ? 88 : 78, variant: got ? null : 'ink' }); q.restore(); return; }
  bust(heroKey({ [g.slot]: g.val }), X + 2, Y + 2, w - 4, h - 4, got ? 'v' : 'n', { ink: !got });
}
function closet() {
  if (save.gym && save.sawBalls !== save.balls.length) { save.sawBalls = save.balls.length; store(); }
  room('room', alley); dimmer(); const more = Math.max(0, Math.min(44, H - 336)), y = Math.max(6, (H - 330 - more) / 2), list = RACK.filter((g) => g.kind === rack), money = save.gym && save.seen.includes('dues') ? save.gym.dues : null;
  let g = RACK.find((v) => v.id === peek && v.kind === rack) ?? list.find((v) => save.wear[v.slot] === v.val) ?? list[0]; const own = g.has(), on = own && save.wear[g.slot] === g.val;
  gold('옷장', ox - 82, y + 2, 2); text(q, `${RACK.filter((v) => v.has()).length}/${RACK.length}`, ox - 28, y + 12, { font: 's' }); if (money != null) { const s = `${money}`, w = 23 + textW(s, 'b'); board(q, ox + 84 - w, y + 5, w, 19, 'dark', { depth: 1 }); uiIcon(q, 'coin', ox + 84 - w + 9, y + 14); text(q, s, ox + 102 - w, y + 9, { font: 'b', color: 'y' }); }
  // 입어 본 모습. 효과는 한 번씩 쳐 보인다
  const P = y + 32, PH = 96 + more, try_ = { ...save.wear, [g.slot]: g.val }, T = now % 1.5, act = g.kind === 'fx' || g.kind === 'bat'; panel(q, ox - 84, P, 168, PH, { fill: '#3a2a3c', hi: 'g', lo: 'k', depth: 1 }); q.save(); q.beginPath(); q.rect(ox - 83, P + 1, 90, PH - 2); q.clip(); backdrop(q, ox - 83, P + 1, 90, PH - 2, '#4a3a5c');
  const hx = ox - (act ? 48 : 36); drawFigure(q, heroKey(try_), act ? (T < 0.35 ? 'back' : T < 0.95 ? 'drive' : 'ready') : !TOON.on || g.kind === 'pants' || Math.floor(now / 2.4) % 2 ? 'ready' : 'sign', act ? (T < 0.35 ? 0 : T < 0.43 ? 0 : 1) : Math.floor(now * 1.8) % 2, hx, P + PH - 6, { size: Math.round(70 * PH / 96) });
  const fx = TOON.flat && CL.FX[try_.fx] ? try_.fx : null; if (fx && act && T > 0.35) { const t = T - 0.35, X = ox - 20, Y = P + PH * 0.36; if (t < 0.5) CL.flare(q, fx, X, Y, 0.8 + Math.floor(t * 8) * 0.25, t > 0.35 ? 0.5 : 1); if (t < 0.8) for (let i = 0; i < 12; i++) CL.bit(q, fx, X + Math.cos(i * 0.53) * (6 + t * (40 + i * 3)), Y + Math.sin(i * 0.53) * (6 + t * (40 + i * 3)) + t * t * 40, t < 0.4 ? 1.7 : 1, i); }
  q.restore();
  const tx = ox + 11, state = own ? (on ? '쓰는 중' : '있음') : g.how ? '잠김' : `${g.cost}`; text(q, g.name, tx, P + 7, { font: 'b', color: TOON.flat ? 'k' : 'c' }); if (!own && !g.how) { uiIcon(q, 'coin', tx + 5, P + 26); text(q, state, tx + 13, P + 21, { font: 'b', color: 'y' }); } else text(q, state, tx, P + 22, { font: 's', color: own ? 'M' : 'l' });
  const lines = g.tell && PH < 126 && (own || !g.how) ? [] : wrap(own || !g.how ? g.say || g.how : g.how, 70, 's'), short = !own && !g.how && (money ?? 0) < g.cost; lines.slice(0, 2).forEach((l, i) => text(q, l, tx, P + 37 + i * 11, { font: 's', color: g.tell && (own || !g.how) ? 'l' : 'c' }));
  if (g.tell) { const E = wrap(g.tell, 70, 's'), low = !own && g.how ? 8 : 34; E.forEach((l, i) => text(q, l, tx, P + PH - low - (E.length - i) * 11, { font: 's' })); }
  if (own) btn('wear', tx - 2, P + PH - 30, 72, 25, on ? '벗는다' : g.kind === 'fx' || g.kind === 'bat' ? '쓴다' : '입는다', () => { save.wear = { ...save.wear, [g.slot]: on ? undefined : g.val }; store(); }, { main: true });
  else if (!g.how && !short) btn('buy', tx - 2, P + PH - 30, 72, 25, '산다', () => { if (CL.buyWear(save, g.id)) { save.wear = { ...save.wear, [g.slot]: g.val }; store(); sfx.win(); } }, { main: true });
  else if (short) text(q, money == null ? '회비가 모이면 산다' : `${g.cost - money} 더 필요하다`, tx, P + PH - 21, { font: 's', color: 'l' });
  const CELL_H = H > 372 ? 48 : 40, Q = P + PH + 4, tw = 168 / RACKS.length; RACKS.forEach(([k, name], i) => { const a = rack === k, x = Math.round(ox - 84 + i * tw), w = Math.round(ox - 84 + (i + 1) * tw) - x - 1; buttons.push({ id: `k_${k}`, x, y: Q - 1, w, h: 23, go: () => { rack = k; peek = null; rackAt = 0; } }); board(q, x, Q, w, 20, a ? 'red' : 'dark', { depth: 1, plain: true }); text(q, name, x + w / 2, Q + 4, { font: 'b', align: 0.5, color: a ? 'c' : 'l' }); });
  const cap = 5 * Math.max(1, Math.floor((H - 40 - Q - 25 + 3) / (CELL_H + 3))), pages = Math.ceil(list.length / cap); rackAt = Math.min(rackAt, pages - 1); list.slice(rackAt * cap, (rackAt + 1) * cap).forEach((v, i) => {
    const got = v.has(), X = ox - 84 + (i % 5) * 34, Y = Q + 25 + Math.floor(i / 5) * (CELL_H + 3), w = 32, h = CELL_H, worn = got && save.wear[v.slot] === v.val, sel = v.id === g.id; buttons.push({ id: `b_${v.id}`, x: X, y: Y, w: 34, h: h + 3, go: () => { peek = v.id; } }); board(q, X, Y, w, h, sel ? 'card' : 'dark', { plain: true }); rackIcon(v, X, Y, w, h, got || !v.how); if (v.tell) { rect(q, X + 2, Y + 2, 9, 9, PERK); rect(q, X + 4, Y + 6, 5, 1, 'c'); rect(q, X + 6, Y + 4, 1, 5, 'c'); } // 효과가 있는 것
    if (sel) for (const [a, c, W_, H_] of [[0, 0, w, 1.5], [0, h - 1.5, w, 1.5], [0, 0, 1.5, h], [w - 1.5, 0, 1.5, h]]) rect(q, X + a, Y + c, W_, H_, '#ffd65a');
    if (worn) { rect(q, X + w - 10, Y + 1, 9, 9, '#3f9a5a'); for (const [a, c] of [[2, 4], [3, 5], [4, 4], [5, 3], [6, 2]]) rect(q, X + w - 10 + a, Y + 1 + c, 1, 2, 'c'); } else if (!got && !v.how) { const s = `${v.cost}`, W_ = Math.max(18, textW(s, 's') + 5); rect(q, X + w - W_ - 1, Y + h - 11, W_, 10, INKY); text(q, s, X + w - 1 - W_ / 2 - textW(s, 's') / 2, Y + h - 10, { font: 's', color: 'y' }); }
  });
  if (pages > 1) { btn('page', ox - 84, H - 38, 58, 30, `${rackAt + 1}/${pages}쪽`, () => { rackAt = (rackAt + 1) % pages; sfx.page(); }); btn('back', ox - 22, H - 38, 106, 30, '다 됐다', toGym); return; }
  btn('back', ox - 50, H - 38, 100, 30, '다 됐다', toGym);
}
const INKY = '#3a2540'; const PERK = '#2f7d55'; // 효과가 있는 옷의 표시
function shelfScreen() {
  if (FULL) { closet(); return; }
  if (save.gym && save.sawBalls !== save.balls.length) { save.sawBalls = save.balls.length; store(); }
  room('room', alley); dimmer(); const y = Math.max(8, oy); peek ??= save.balls.at(-1) ?? 'wall'; const b = BALLS[peek], own = has(peek), on = b.wear && save.wear[b.wear[0]] === b.wear[1];
  gold('옷장', ox - 82, y + 2, 2); (FULL ? ['이길 때마다', '옷이 하나씩'] : ['사인볼 하나에', '선물이 하나씩']).forEach((t, i) => text(q, t, ox - 24, y + 5 + i * 12, { font: 's' })); text(q, `${BALL_IDS.filter(has).length}/${BALL_IDS.length}`, ox + 82, y + 12, { font: 'b', align: 1, line: 'k' });
  // 입어 본 모습: 두 배로 크게. 아직 없는 것도 보여 준다
  panel(q, ox - 84, y + 32, 168, 104, { fill: '#3a2a3c', hi: 'g', lo: 'k', depth: 1 }); q.save(); q.beginPath(); q.rect(ox - 83, y + 33, 166, 102); q.clip(); if (ART.on) { backdrop(q, ox - 83, y + 33, 86, 102, '#4a3a5c'); q.translate(ox - 42, y + 126); } else { q.translate(ox - 38, y + 138); q.scale(2, 2); }
  drawFigure(q, heroKey(b.wear ? { ...save.wear, [b.wear[0]]: b.wear[1] } : save.wear), FULL && b.wear[0] === 'rubber' ? 'drive' : 'ready', Math.floor(now * 1.8) % 2, 0, 0); q.restore(); if (FULL) { closet(y, b, own, on); return; }
  text(q, b.gift, ox + 6, y + 42, { font: 'b', color: own ? 'y' : 'l' }); wrap(b.wear ? (own ? (on ? '입고 있다' : '새 옷') : FULL ? '아직 잠겨 있다' : '방어전 사인볼로 연다') : own ? '벽 앞에 걸려 있다' : '벽 앞에 생긴다', 72, 's').forEach((l, i) => text(q, l, ox + 6, y + 58 + i * 12, { font: 's' }));
  if (b.wear && own) btn('wear', ox + 6, y + 72, 70, 24, on ? '벗는다' : '바꾼다', () => { save.wear = { ...save.wear, [b.wear[0]]: on ? undefined : b.wear[1] }; store(); }, { main: true });
  BALL_IDS.forEach((id, i) => { const X = ox - 68 + (i % 5) * 34, Y = y + 156 + Math.floor(i / 5) * 32; buttons.push({ id: `b${i}`, x: X - 15, y: Y - 14, w: 30, h: 28, go: () => { peek = id; } }); if (id === peek) { rect(q, X - 15, Y - 14, 31, 29, 'y'); rect(q, X - 14, Y - 13, 29, 27, 'n'); } signBall(id, X, Y, has(id), 8); });
  for (const i of [0, 1]) { rect(q, ox - 84, y + 171 + i * 32, 168, 3, 'o'); rect(q, ox - 84, y + 173 + i * 32, 168, 1, 'b'); }
  const Y = y + 212; panel(q, ox - 84, Y, 168, 50, { fill: 'c', hi: 'w', lo: 's' }); text(q, FULL ? b.gift : `「${b.name}」`, ox - 80, Y + 5, { font: 'b', color: 'R' }); if (own) text(q, '얻었다', ox + 78, Y + 6, { font: 's', align: 1, color: 'm' });
  if (FULL) text(q, WEAR[peek][1], ox - 77, Y + 24, { font: 's', color: 'k' }); else { text(q, b.from ? `방어전에서 ${RIVALS[b.from].name}를 상대로`.replace(/(.)를 상대/, (_, c) => ((c.charCodeAt(0) - 0xac00) % 28 ? `${c}을 상대` : `${c}를 상대`)) : '방어전에서', ox - 77, Y + 20, { font: 's', color: 'B' }); text(q, b.how, ox - 77, Y + 33, { font: 's', color: 'k' }); }
  if (FLOW.kingOpen(save)) btn('king', ox - 84, H - 42, 72, 32, '방어전', () => go('king')); btn('back', ox + 30, H - 42, 54, 32, '탁구장으로', toGym);
}
const WHY = { early: '일찍', late: '늦게', reach: '발', none: '안 뗌' };
/** 점수판이 있으면: 무엇 때문에 졌는지 많은 순서로 */
function whyLine(y) { if (!own('score')) return; const a = Object.entries(mode.why).filter(([k]) => WHY[k]).sort((p, q_) => q_[1] - p[1]).slice(0, 3); if (!a.length) return; const s = `${mode.foe ? '정정 사항' : '실점'}: ${a.map(([k, n]) => `${WHY[k]} ${n}`).join('  ')}`; if (ART.on) { const w = textW(s, 's') + 14; board(q, ox - w / 2, y - 3, w, 17, 'dark', { plain: true }); } text(q, s, ox, y, { font: 's', align: 0.5, color: ART.on ? '#ffb27a' : 'O', line: ART.on ? null : 'k' }); }
function duesStrip() {
  const p = mode.pay, g = save.gym, k = Math.min(1, Math.max(0, (overT - 1.3) / 0.9)), v = Math.round(p.before + p.gain * k), id = GYM.goal(save); if (k > 0 && k < 1 && p.gain && Math.floor(now * 16) !== Math.floor((now - 0.017) * 16)) sfx.bounce();
  rect(q, ox - 86, 3, 172, 20, 'k'); rect(q, ox - 85, 4, 170, 18, 'n'); coin(ox - 77, 13); text(q, `${v}`, ox - 69, 7, { font: 'b', color: 'y' }); text(q, `+${Math.round(p.gain * k)}`, ox - 66 + textW(`${v}`, 'b'), 8, { font: 's', color: 'M' });
  if (p.joined && Math.floor(now * 1.2) % 2) { text(q, p.level && FULL ? `${CAMP[p.level].name}!` : FULL && nextBase(g.mem) ? `관원 +${p.joined} · 증축까지 ${nextBase(g.mem).need - g.mem}명` : `관원 +${p.joined}`, ox + 80, 8, { font: 's', align: 1, color: 'c' }); return; } if (!id) return; const I = GYM.ITEMS[id], f = Math.min(1, v / I.cost); rect(q, ox + 6, 17, 75, 3, 'k'); rect(q, ox + 6, 17, 75 * f, 3, f >= 1 ? 'y' : 'M'); text(q, f >= 1 ? [`${I.name} 놓을 수 있다`, `${I.name} 가능`, I.name].find((s) => textW(s, 's') < 142 - textW(`${v}`, 'b') - textW(`+${Math.round(p.gain * k)}`, 's')) ?? '' : `${I.name}까지 ${I.cost - v}`, ox + 81, 6, { font: 's', align: 1, color: f >= 1 ? 'y' : 'c' });
}
function coin(x, y) { if (TOON.on) { TN.icon(q, 'coin', x, y, 0.85); return; } rect(q, x - 3, y - 4, 7, 9, 'k'); rect(q, x - 4, y - 3, 9, 7, 'k'); rect(q, x - 2, y - 3, 5, 7, 'y'); rect(q, x - 3, y - 2, 7, 5, 'y'); rect(q, x - 1, y - 2, 1, 5, 'O'); rect(q, x + 1, y - 2, 1, 1, 'c'); }
function sparEnd() {
  const w = m.winner === 'me', r = mode.rival; dimmer(); (w ? gold : big)(w ? '이겼다' : '졌다', ox, oy + 50, 3, 0.5); text(q, `${m.score.me} : ${m.score.opp}`, ox, oy + 92, { font: 'b', align: 0.5 }); text(q, '연습 한 판. 기록에 남지 않는다.', ox, oy + 108, { font: 's', align: 0.5, color: 'l' });
  drawFigure(q, heroKey(), w ? 'fist' : 'again', w ? 1 + Math.floor(now * 3) % 2 : 3, ox - 36, oy + 200); drawFigure(q, mode.look ?? r, w ? 'kneel' : 'fist', w ? 2 : 1 + Math.floor(now * 3) % 2, ox + 40, oy + 200, { flip: true, face: w ? 'down' : 'happy' }); if (!w) whyLine(oy + 208);
  btn('again', ox - 74, H - 88, 148, 34, '한 판 더', () => go(() => (mode.foe ? SEASON.play(mode.foe.id, 'spar', true, mode.deep) : spar(r))), { main: true }); btn('hub', ox - 74, H - 46, 148, 28, '탁구장으로', toGym);
}
const spar = (r) => start(r, { spar: true, tune: SERIOUS[r], base: RACKET[save.racket].base });
function endScreen() {
  if (mode.foe && !mode.spar) { SEASON.end(); return; }
  if (mode.spar) { if (overT >= 1.1) sparEnd(); return; }
  if (mode.league) { if (overT >= 1.1) { dimmer(); const w = m.winner === 'me'; (w ? gold : big)(w ? '이겼다' : '졌다', ox, oy + 60, 3, 0.5); text(q, `${m.score.me} : ${m.score.opp}`, ox, oy + 100, { font: 'b', align: 0.5 }); drawFigure(q, heroKey(), w ? 'fist' : 'again', w ? 1 + Math.floor(now * 3) % 2 : 3, ox - 36, oy + 190); drawFigure(q, mode.look, w ? 'kneel' : 'fist', w ? 2 : 1 + Math.floor(now * 3) % 2, ox + 40, oy + 190, { flip: true, face: w ? 'down' : 'happy' }); btn('on', ox - 74, H - 70, 148, 36, '벤치로', () => go(afterBoard), { main: true }); } return; }
  if (mode.king) { if (overT >= 0.9) kingScreenEnd(m.winner === 'me'); return; }
  if (mode.night) { if (overT >= 1.1) nightEnd(m.winner === 'me'); return; }
  const win = m.winner === 'me', r = mode.rival, sg = techOf(r); if (overT < 1.1) return;
  if (!win) {
    dimmer(); const hx = ox + project(m.heroX, HIT_Y)[0], fy = Math.min(H - 22, oy + 296);
    drawFigure(q, heroKey(), 'again', Math.min(3, Math.floor((overT - 0.7) * 3.2)), hx - 13, Math.min(fy, H - 96));
    const y = oy + 58; text(q, `${m.score.me} : ${m.score.opp}`, ox, y, { font: 'b', k: 3, align: 0.5, line: 'k', color: 'c' });
    const lose = save.losses[r]; const l = lose >= 3 ? SAY[r].hint : SAY[r].loss ?? SAY[r].intro; text(q, `${m.R.name}: ${l}`, ox, y + 40, { align: 0.5, font: 's', color: lose >= 3 ? 'M' : 'l' }); if (mode.eased) text(q, EASED, ox, y - 20, { align: 0.5, font: 'b', color: 'M', line: 'k' });
    if (sg) { panel(q, ox - 78, y + 58, 156, 44, { fill: 'n', hi: 'g', lo: 'k' }); text(q, save.tech.includes(sg) ? `기술 노트: ${TECH[sg].name}` : `${TECH[sg].name}: 딱 받아내면 한 칸`, ox, y + 64, { align: 0.5 }); noteBar(sg, ox - 34, y + 83); }
    if (sg) whyLine(y + 106);
    const full = sg && (save.note[sg] ?? 0) >= NEED && !save.tech.includes(sg);
    if (full) btn('copy', ox - 74, H - 88, 148, 34, `${TECH[sg].name} 베끼기`, () => go(() => startDrill(sg)), { main: true }); else btn('again', ox - 74, H - 88, 148, 34, '…다시.', () => go(() => start(r, { quick: true })), { main: true, k: 2 });
    btn('hub', ox - 74, H - 46, 148, 28, '탁구장으로', toGym);
  } else {
    const y = oy + 40; dimmer(); drawFigure(q, r, 'kneel', 2, ox + 44, oy + 150, { flip: true, face: 'down' }); drawFigure(q, heroKey(), 'fist', 1 + Math.floor(now * 3) % 2, ox - 40, oy + 150);
    gold('이겼다', ox, y - 5, 3, 0.5); text(q, `${m.score.me} : ${m.score.opp}`, ox, y + 30, { font: 'b', align: 0.5 });
    panel(q, ox - 82, oy + 160, 164, 60, { fill: 'c', hi: 'w', lo: 's' }); text(q, m.R.name, ox - 74, oy + 166, { font: 'b', color: 'R' }); text(q, SAY[r].win, ox - 74, oy + 182, { color: 'k' }); text(q, `최고 벽 연속 ${m.best}`, ox - 74, oy + 199, { font: 's', color: 'B' });
    if (r === 'xeno') text(q, '도장 다섯을 다 받았다.', ox, oy + 226, { font: 'b', align: 0.5, line: 'k', color: 'y' });
    const nx = onward(); if (nx.why && r !== 'xeno') text(q, nx.why, ox, H - 99, { font: 's', align: 0.5, line: 'k', color: 'y' }); btn('next', ox - 74, H - 88, 148, 34, nx.label, nx.run, { main: true }); if (nx.run !== toGym) btn('hub', ox - 74, H - 46, 148, 28, '탁구장으로', toGym);
  }
}

/** 화면 이름 아래의 한 줄: 여기서 무엇을 하는가 */
const subtitle = (s, y) => { if (ART.on) board(q, ox - 86, y, 172, 14, 'dark', { depth: 1, plain: true }); text(q, s, ox - 82, y + 3, { font: 's' }); };
let pick = null; // 라이벌 화면에서 고른 상대
/** 라이벌: 문을 누르면 나온다. 만난 사람과 다시 붙는 곳 */
function ladderScreen() {
  room('room', alley); dimmer(); pick ??= FLOW.atDoor(save) ?? LADDER.find((r) => isOpen(r) && !save.wins[r]) ?? 'xeno'; const y0 = Math.max(6, oy), y = y0 + 48;
  gold('예선', ox - 82, y0 + 2, 2); subtitle('추천 도장 다섯을 받으면 본선에 나간다', y0 + 28); text(q, `${LADDER.filter((r) => save.wins[r]).length}/5`, ox + 82, y0 + 14, { font: 'b', align: 1, line: 'k' });
  LADDER.forEach((r, i) => {
    const x = ox - 84 + i * 34, open = isOpen(r), on = pick === r, Y = y + (on ? -3 : 0); buttons.push({ id: `p${i}`, x, y, w: 32, h: 40, go: () => { if (open) pick = r; } });
    rect(q, x + 1, Y + 3, 32, 40, '#2c1a16'); rect(q, x, Y, 32, 40, 'k'); rect(q, x + 1, Y + 1, 30, 38, on ? 'y' : open ? 'c' : 'l'); rect(q, x + 3, Y + 3, 26, 34, open ? FRAME[r] : 'G');
    q.save(); q.beginPath(); q.rect(x + 3, Y + 3, 26, 34); q.clip(); drawFigure(q, r, 'idle', on ? Math.floor(now * 1.8) % 2 : 0, x + 16, Y + (ART.on && r === 'xeno' ? 65 : 61), { flip: true, variant: open ? null : 'ink' }); q.restore();
    if (save.wins[r]) { rect(q, x + 17, Y + 26, 14, 13, 'k'); rect(q, x + 18, Y + 27, 12, 11, 'r'); text(q, '승', x + 24, Y + 28, { font: 's', align: 0.5, color: 'c' }); }
  });
  // 고른 사람: 두 배로 크게, 규칙과 전적
  panel(q, ox - 84, y + 50, 168, 96, { fill: FRAME[pick], hi: 'c', lo: 'k', depth: 1 }); q.save(); q.beginPath(); q.rect(ox - 83, y + 51, 166, 94); q.clip(); if (ART.on) backdrop(q, ox - 83, y + 51, 166, 94, col(FRAME[pick])); if (ART.on) { foot(ox - 40, y + 136); foot(ox + 40, y + 136); drawFigure(q, heroKey(), 'ready', Math.floor(now * 1.8) % 2, ox - 40, y + 136); drawFigure(q, pick, 'ready', Math.floor(now * 1.8 + 0.5) % 2, ox + 40, y + 136, { flip: true, face: save.wins[pick] ? 'happy' : null }); big('대', ox, y + 88, 2, 0.5); } else { q.translate(ox, y + 170); q.scale(2, 2); drawFigure(q, pick, 'ready', Math.floor(now * 1.8) % 2, 0, 0, { flip: true, face: save.wins[pick] ? 'happy' : null }); } q.restore();
  if (own('lamp') && SERIOUS[pick] && save.wins[pick]) btn('spar', ox + 8, y + 118, 74, 24, '진심으로 한 판', () => go(() => spar(pick)));
  const Y = y + 152, G = ART.on ? 6 : 0; panel(q, ox - 84 - G, Y, 168 + G * 2, 52 + G, { fill: 'c', hi: 'w', lo: 's' }); text(q, RIVALS[pick].name, ox - 78, Y + 4, { font: 'b', color: 'R' }); text(q, RIVALS[pick].title, ox - 74 + textW(RIVALS[pick].name, 'b'), Y + 6, { font: 's', color: 'B' });
  const w = save.wins[pick] ?? 0, l = save.losses[pick] ?? 0; if (w + l) text(q, `${w}승 ${l}패`, ox + 78, Y + 6, { font: 's', align: 1, color: 'B' }); RULE[pick].forEach((t, i) => text(q, t, ox - 80, Y + 20 + i * 13, { font: 's', color: 'k' }));
  btn('fight', ox - 84, H - 46, 110, 34, save.wins[pick] ? '한 판 더' : '붙는다', () => go(() => start(pick)), { main: true }); btn('back', ox + 30, H - 46, 54, 34, '탁구장으로', toGym);
}

// ── 탁구장: 모든 모드가 물건으로 놓여 있는 한 화면 ───
let veilC = null, veilK = '';
/** 어둠: 가장자리로 갈수록 짙은 점묘. warm 이면 저녁빛 */
function veil(k) {
  if (hd) { hd.mood = k; return; }
  const key = `${k}${W}${H}`; if (veilK !== key) { veilK = key; veilC = canvasOf(W, H); const d = veilC.getContext('2d'), [c, a, lamp] = { off: ['#0b0c17', 0.72, 1], half: ['#0d0f1a', 0.34, 1], title: ['#0d0f1a', 0.42, 0], night: ['#141a4a', 0.55, 0], dusk: ['#c2451e', 0.24, 0] }[k]; d.fillStyle = c; d.globalAlpha = a; d.fillRect(0, 0, W, H);
    if (lamp) { d.globalCompositeOperation = 'destination-out'; for (const [r, b] of [[74, 0.35], [56, 0.45], [38, 0.5]]) { d.globalAlpha = b; for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); d.fillRect(ox - 34 - w, oy + (ART.on ? 196 : 132) + y, w * 2, 1); } } } }
  q.drawImage(veilC, 0, 0);
}
function dents() { // 십 년 치 공 자국 + 진 만큼 늘어나는 자국
  if (TOON.on) return; let a = 9301; const rr = () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; };
  for (let i = 0; i < 46 + Math.min(80, save.marks); i++) { const x = ox + (rr() - 0.5) * 168, y = oy + 48 + (rr() + rr() - 1) * 46, s = 2 + (i % 3 === 0 ? 1 : 0); if (ART.on && (x > ox + 54 || x < ox - 68 || y < oy + 73 || i % 2 && i < 46)) continue; dent(Math.round(x), Math.round(y), s, i >= 46 ? '#3f2620' : i % 2 ? '#643b2d' : '#5b352a'); }
}
const foot = (x, y, r = 17) => { if (TOON.flat) { TN.FL.oval(q, x + 2, y - 1, r, r * 0.2, 'rgba(58,37,64,.2)'); return; } if (TOON.on) { q.fillStyle = 'rgba(8,28,48,.3)'; q.beginPath(); q.ellipse(x + 2, y - 1, r, r * 0.2, 0, 0, 7); q.fill(); return; } if (!ART.on) return; q.fillStyle = '#0b0610'; q.globalAlpha = 0.55; for (let j = -3; j <= 3; j += 0.5) { const w = Math.round(r * Math.sqrt(1 - j * j / 10)); q.fillRect(Math.round(x) - w, y - 1 + j, w * 2, 0.5); } q.globalAlpha = 1; };
const shadow = (x, y, w = 28) => { if (hd) { if (w > 40) hd.figs.push([x, y, w * 0.5, 0]); return; } q.globalAlpha = 0.5; rect(q, x - w / 2, y - 3, w, 5, 'k'); q.globalAlpha = 1; };
/** 혼자 벽을 치는 민구. 한 번 칠 때마다 1.5초 */
function wallMinku(x, t = now) {
  const k = (t % 1.5) / 1.5, by = oy + 144, p = k < 0.5 ? k * 2 : 2 - k * 2, sx = x + 16 + p * 10, sy = by - p * 62 - Math.sin(p * 3.14) * 14; dent(x + 26, by - 62, 3); shadow(x, oy + 181, 32);
  drawFigure(q, heroKey(), k > 0.92 || k < 0.14 ? 'wall' : k > 0.7 ? 'ready' : 'idle', k > 0.92 ? 0 : k < 0.06 ? 1 : k < 0.14 ? 2 : Math.floor(t * 2) % 2, x, oy + 182);
  if (ART.on) { pingpong(q, sx, sy); return; } const s = p < 0.4 ? 2 : 1; rect(q, sx - s - 1, sy - s, s * 2 + 3, s * 2 + 1, 'k'); rect(q, sx - s, sy - s - 1, s * 2 + 1, s * 2 + 3, 'k'); rect(q, sx - s, sy - s, s * 2 + 1, s * 2 + 1, 'O');
}
const DOOR = { x: 57, y: 122, w: 31, h: 62 };
function door(who, open) {
  if (ART.on) { if (who && open) { shadow(ox + 66, oy + 187); drawFigure(q, who, 'idle', Math.floor(now * 1.6) % 2, ox + 66, oy + 188, { flip: true }); } return; }
  const x = ox + DOOR.x, y = oy + DOOR.y, { w, h } = DOOR; // 앞으로 튀어나온 벽 한 칸에 문이 있다
  rect(q, x - 7, y - 1, W - x + 7, h + 3, '#6a3d2e'); for (let j = 0; j * 11 < h; j++) { rect(q, x - 7, y + j * 11 - 1, W - x + 7, 1, '#4e332b'); rect(q, x - 7 + (j % 2) * 4, y + j * 11, 1, 10, '#4e332b'); } rect(q, x - 8, y - 1, 1, h + 3, 'k'); rect(q, x - 8, y + h + 1, W - x + 8, 2, 'k');
  rect(q, x - 3, y, w + 6, h + 1, 'k'); rect(q, x - 2, y + 1, w + 4, h, 'o'); rect(q, x - 2, y + 1, w + 4, 1, 's'); rect(q, x, y + 3, w, h - 2, 'k');
  if (!open) { rect(q, x + 1, y + 4, w - 2, h - 4, 'b'); rect(q, x + 4, y + 8, w - 8, 18, 'B'); rect(q, x + 4, y + 32, w - 8, 22, 'B'); rect(q, x + w - 6, y + 29, 3, 3, 'y'); return; }
  rect(q, x + 1, y + 4, w - 2, h - 4, 'N'); rect(q, x + 1, y + 36, w - 2, h - 36, 'n'); for (const [a, b] of [[4, 8], [12, 6], [24, 14], [7, 19]]) rect(q, x + a, y + b, 1, 1, 'c'); if (!who) { rect(q, x + 17, y + 9, 7, 5, 'y'); rect(q, x + 18, y + 8, 5, 7, 'y'); }
  if (hd) for (let j = 0; j < 16; j++) { q.fillStyle = `rgba(150,170,235,${(0.34 * (1 - j / 16)).toFixed(3)})`; q.fillRect(x - j, y + h + 3 + j, w + j * 1.5, 1); } else for (let j = 0; j < 14; j++) for (let i = -j; i < w + j / 2; i++) if (((i + j) & 1) === 0) rect(q, x + i, y + h + 3 + j, 1, 1, 'O'); // 새어 드는 빛
  if (who) { q.save(); q.beginPath(); q.rect(x + 1, y + 4, w - 2, h - 2); q.clip(); drawFigure(q, who, 'idle', Math.floor(now * 1.6) % 2, x + 15, y + h + 1, { flip: true }); q.restore(); }
}
function gymTable(crown) {
  if (ART.on) { table(q, ox + 4, oy + hall().TY, crown); return; }
  const y = oy + 200; q.globalAlpha = 0.5; rect(q, ox - 46, y + 36, 92, 7, 'k'); q.globalAlpha = 1; for (const e of [-40, 36]) { rect(q, ox + e, y + 24, 5, 17, 'k'); rect(q, ox + e + 1, y + 24, 3, 16, 'g'); }
  for (let j = 0; j < 24; j++) { const w = 32 + Math.round(j * 0.55); rect(q, ox - w - 1, y + j, w * 2 + 3, 1, 'k'); rect(q, ox - w, y + j, w * 2 + 1, 1, j === 0 || j === 23 ? 'c' : hd ? '#2c7a70' : 'T'); rect(q, ox - w, y + j, 1, 1, 'c'); rect(q, ox + w, y + j, 1, 1, 'c'); rect(q, ox, y + j, 1, 1, 'M'); if (!hd && j > 2 && j < 10) for (let x = -w + 8; x < w - 8; x++) if ((x + j) % 4 === 0) rect(q, ox + x, y + j, 1, 1, 'M'); }
  rect(q, ox - 46, y + 24, 93, 4, 'k'); rect(q, ox - 45, y + 24, 91, 2, 't'); rect(q, ox - 42, y + 6, 85, 7, 'k'); for (let x = -41; x < 42; x++) for (let j = 0; j < 5; j++) if ((x + 99) % 3 === 0 || j % 2 === 0) rect(q, ox + x, y + 7 + j, 1, 1, '#33424e'); rect(q, ox - 41, y + 6, 83, 1, 'c');
  if (crown) { const x = ox - 7, Y = y + 15; for (const [a, b, w] of [[0, 5, 15], [0, 0, 1], [7, -2, 1], [14, 0, 1], [0, 1, 2], [13, 1, 2], [1, 2, 3], [11, 2, 3], [6, -1, 3], [5, 1, 5], [4, 2, 7], [1, 3, 13], [1, 4, 13]]) rect(q, x + a, Y + b, w, 1, 'y'); } // 분필 왕관
}
function bench(folk) {
  const x = ox + 2, y = oy + 172; folk.forEach((g, i) => { const X = folk.length < 2 ? x + 39 : ART.on ? x + 11 + i * 40 / (folk.length - 1) : x + 6 + i * 42 / (folk.length - 1); q.save(); q.beginPath(); q.rect(0, 0, W, y + 1); q.clip(); drawFigure(q, g, has('lap2') ? 'fist' : 'idle', has('lap2') ? 1 + Math.floor(now * 4 + i) % 2 : Math.floor(now * 1.5 + i) % 2, X, y + 15, { flip: true, face: 'happy', float: true }); q.restore(); });
  shadow(x + 26, y + 16, 54); if (ART.on) { prop(q, 'bench', x + 26, y + 18); return; } rect(q, x, y, 53, 6, 'k'); rect(q, x + 1, y + 1, 51, 3, 'o'); rect(q, x + 1, y + 1, 51, 1, 's'); for (const e of [4, 45]) { rect(q, x + e, y + 6, 4, 9, 'k'); rect(q, x + e + 1, y + 6, 2, 8, 'B'); }
}
function notebook(y) { const x = ox - 32; if (ART.on) { shadow(x + 8, y + 13, 18); uiIcon(q, 'note', x + 9, y + 7); return; } rect(q, x, y, 18, 14, 'k'); rect(q, x + 1, y + 1, 16, 12, 'q'); rect(q, x + 4, y + 1, 1, 12, 'R'); rect(q, x + 7, y + 4, 8, 5, 'c'); rect(q, x + 8, y + 6, 6, 1, 'g'); }
function chalkboard(open) {
  const x = ox + 27, y = oy + 34; rect(q, x - 1, y - 1, 60, 42, 'k'); rect(q, x, y, 58, 40, 'o'); rect(q, x, y, 58, 1, 's'); rect(q, x + 3, y + 3, 52, 33, 't'); rect(q, x + 8, y + 37, 8, 2, 'c'); rect(q, x + 20, y + 37, 5, 2, 'y');
  if (!open) { text(q, '셋이', x + 29, y + 8, { font: 's', align: 0.5, color: 'l' }); text(q, '모이면', x + 29, y + 20, { font: 's', align: 0.5, color: 'l' }); return; }
  const L = save.league; text(q, '리그', x + 29, y + 5, { font: 's', align: 0.5, color: 'l' }); text(q, L && (L.week || L.done) ? `${LG.rank(L).indexOf(0) + 1}위` : '봄 시즌', x + 29, y + 18, { font: 'b', align: 0.5, color: 'y' });
}
const lit = () => !!save.wins.sunja;
// ── 새 배치(docs/lobby-layout.md). 좌표는 (ox, oy) 기준이고 벽 물건은 방 그림의 벽 줄에 맞춘다
const wallAt = (t) => Math.round(142 - (464 - t) * Math.max(170, oy + 142) / 464);
function hall() { const slack = Math.max(0, Math.min(40, H - 320 - oy)), TY = 180 + Math.round(slack * 0.4); return { slack, ledge: wallAt(183), peg: wallAt(312), TY, MY: TY + 60, FY: 240 + slack, DY: 216 + Math.round(slack * 0.4) }; }
/** 물건 자리: 아래 가운데 */
const SPOT = { photo: (h) => [-51, h.ledge + 34.5], score: (h) => [-11.5, h.ledge + 29], bag: (h) => [-82.5, h.peg + 58.5], lamp: () => [-63, 158], coffee: () => [-41, 158], stove: (h) => [-85, h.FY - 2], chair: (h) => [-60, h.FY], plant: (h) => [50, h.FY], basket: (h) => [80, h.FY] };
/** 벤치에 앉을 둘과 문에 설 한 사람. 벤치 첫 자리는 가장 최근에 라켓을 건 사람, 나머지는 한 판 칠 때마다 돌아가며 온다 */
function guests() {
  if (FULL) { const b = save.career?.book ?? {}, sun = save.hung.includes('sunja'), L = Object.keys(b).filter((g) => b[g].w && !['sunja', 'xeno', 'haneul'].includes(g)).slice(-3), k = L.length ? (save.gym?.total ?? 0) % L.length : 0, one = L.splice(k, 1)[0]; return { sit: [sun && !scene?.cast.sunja ? 'sunja' : L[0], one].filter(Boolean), door: scene || sun ? null : 'sunja' }; }
  const s = save, door = FLOW.atDoor(s), pool = s.hung.filter((g) => !scene?.cast[g]); if (FLOW.leagueOpen(s) && !s.hung.includes('haneul') && door !== 'haneul' && !scene?.cast.haneul) pool.unshift('haneul');
  const first = pool.pop(), k = pool.length ? ((s.gym?.total ?? 0) + s.marks) % pool.length : 0, second = pool.splice(k, 1)[0]; return { sit: [first, second].filter(Boolean), door: door ?? (scene ? null : pool[k % Math.max(1, pool.length)] ?? LADDER.find((g) => s.wins[g] && g !== first && g !== second) ?? null) };
}
function hallPegs(h, frame = true, skip = null) {
  const y = oy + h.peg;
  if (frame && !TOON.on) { rect(q, ox - 81, y - 5, 142, 33, '#1b1220'); rect(q, ox - 80, y - 4, 140, 31, '#6b3d25'); rect(q, ox - 80, y - 4, 140, 1, '#a8683a'); rect(q, ox - 80, y + 25, 140, 2, '#3a1f1a'); for (let i = 0; i < 5; i++) { q.fillStyle = '#4e2b1e'; q.fillRect(ox - 58 + i * 24, y - 3, 0.5, 28); } }
  PEGS.forEach((r, i) => { const x = ox - 70 + i * 24; if (TOON.on) { racketIcon(x, y + 13, PEG[r], (r === 'minku' || save.hung.includes(r)) && r !== skip, 0.85); q.fillStyle = TN.INK; q.beginPath(); q.arc(x, y + 4, 1.6, 0, 7); q.fill(); return; } racketIcon(x, y + 9, PEG[r], (r === 'minku' || save.hung.includes(r)) && r !== skip, ART.on ? 0.8 : 1); rect(q, x - 1, y - 2, 3, 4, 'k'); rect(q, x, y - 2, 1, 2, 'l'); if (ART.on && r !== 'minku' && save.wins[r] && !save.hung.includes(r)) text(q, RIVALS[r].name[0], x, y + 4, { font: 's', align: 0.5, color: '#c9a98a' }); });
}
function hallBack(o) {
  const h = hall(), s = save, new_ = o.scene, on = s.gym && !o.bare, item = (id) => { if (on) put(id); }, L = ox + 4, king = FLOW.kingOpen(s), who = guests(), breath = (i, v = 1.6) => Math.floor(now * v + i) % 2;
  room('room', alley); dents();
  // 러그: 탁구대와 민구가 서는 자리
  const C = RUG[lookNow('rug')], line = lookNow('rug') === 'stripe' ? 16 : 2;
  if (TOON.on) TN.rug(q, L, oy + h.TY - 8, 48, oy + h.MY + 8, 58, C, line > 2); else if (C) for (let y = 0, n = (h.MY - h.TY + 16) * 2; y < n; y++) { const w = Math.round((48 + 10 * y / n) * 2) / 2, Y = oy + h.TY - 8 + y / 2, row = (a, c) => { q.fillStyle = c; q.fillRect(L - w + a, Y, (w - a) * 2, 0.5); }, body = y % (line * 2) < line ? C[1] : C[2]; if (y < 2 || y >= n - 3) { row(0, C[4]); continue; } row(0, C[4]); row(1, C[0]); if (y < 5 || y >= n - 6) continue; row(2.5, body); if (y < 10 || y >= n - 11 || line > 2) continue; row(6, C[3]); if (y < 12 || y >= n - 13) continue; row(7, body); }
  // 벽
  const sign = Math.max(o.bare ? 0 : lobbyY() + 21 - oy, h.ledge - 30); if (has('lap3') && !o.bare && sign + 15 <= h.ledge - 11) { plate(ox - 26, oy + sign, 40, 15); text(q, '새마을', ox - 6, oy + sign + 2, { font: 's', align: 0.5, color: 'y' }); }
  if (s.balls.length && !(new_ === 'shelf' && scene.t < 1.4)) BALL_IDS.forEach((id, i) => signBall(id, Math.round(ox - 6 + (i - 4.5) * 12.4), oy + h.ledge - 5, has(id)));
  item('photo'); item('score'); if (on && seenItem('score') && s.king && !new_) String(Math.min(99, s.king)).padStart(2, '0').split('').forEach((c, i) => text(q, c, Math.round(ox - 18.5 + i * 15), oy + h.ledge + 13, { font: 'b', align: 0.5, color: 'k' })); // 점수판에는 왕 자리 최고 기록이 걸린다
  if (king && new_ !== 'king') { const x = Math.round(ox + 33.5), y = oy + h.ledge + 5, open = FLOW.leagueOpen(s) && !(new_ === 'league' && scene.t < 2), G = s.league; prop(q, 'board', ox + 33.5, y + 30); text(q, open ? '리그' : '셋이', x, y + 4, { font: 's', align: 0.5, color: 'l' }); text(q, open ? (G && (G.week || G.done) ? `${LG.rank(G).indexOf(0) + 1}위` : '봄 시즌') : '모이면', x, y + 15, { font: 's', align: 0.5, color: open ? 'y' : 'l' }); }
  for (let i = 0; i < Math.min(3, s.flags); i++) { const X = ox + 63, Y = oy + h.ledge + 8 + i * 15; rect(q, X, Y, 10, 13, 'k'); rect(q, X + 1, Y + 1, 8, 9, 'r'); rect(q, X + 1, Y + 1, 8, 1, 'O'); rect(q, X + 2, Y + 10, 2, 2, 'r'); rect(q, X + 6, Y + 10, 2, 2, 'r'); rect(q, X + 3, Y + 4, 4, 3, 'y'); }
  hallPegs(h); item('bag');
  // 뒷줄
  item('lamp'); item('coffee'); const n = on && s.gym.mem && !o.crowd ? Math.min(4, 1 + Math.floor(s.gym.mem / 5)) : 0, goal = on ? GYM.goal(s) : null, left = ['lamp', 'coffee', 'bag'].some((id) => own(id) || goal === id);
  const kidAt = (i, x, y) => { const X = ox + x + Math.round(Math.sin(now * 0.35 + i * 2) * 2); foot(X, oy + y, 11); child(q, i, Math.floor(now * 1.7 + i * 0.6) % 4 === 0 ? 1 : 0, X, oy + y, x > 0); };
  if (n > 0) kidAt(0, left ? -80 : -52, 180); if (n > 1 && !scene) kidAt(1, 49, 172);
  if (!o.crowd && (s.hung.length || s.wins.sunja)) {
    q.save(); q.beginPath(); q.rect(0, 0, W, oy + 159); q.clip(); who.sit.forEach((g, i) => drawFigure(q, faceOf(g), has('lap2') ? 'fist' : 'idle', has('lap2') ? 1 + Math.floor(now * 4 + i) % 2 : breath(i, 1.5), ox + (who.sit.length < 2 ? 4 : [-10, 18][i]), oy + 173, { flip: true, face: 'happy', float: true, far: true })); q.restore();
    foot(L, oy + 178, 30); prop(q, 'bench', L, oy + 178);
  }
  if (who.door && !o.crowd && !scene && lit()) { foot(ox + 76, oy + 184); drawFigure(q, who.door, 'idle', breath(0), ox + 76, oy + 184, { flip: true, far: true }); }
  if (on && s.seen.includes('dues') && !(new_ === 'dues' && scene.t < WALK)) prop(q, 'desk', ox + 79, oy + h.DY);
  // 가운데와 앞줄
  if (h.slack >= 20) { if (n > 2) kidAt(2, -62, 186 + h.slack); if (n > 3 && !scene) kidAt(3, 52, 186 + h.slack); }
  table(q, L, oy + h.TY, king && !(new_ === 'king' && scene.t < 1.4), lookNow('table')); for (const id of ['stove', 'chair', 'plant', 'basket']) item(id);
  if (!o.crowd) { foot(ox - 42, oy + h.MY + 2); drawFigure(q, heroKey(), 'idle', breath(0, 1.8), ox - 42, oy + h.MY + 2); }
}
/** 로비에서 누르는 자리와 이름표. 글자 판은 문 사람, 탁구대, 살 물건 셋뿐이다 */
function hallButtons() {
  const h = hall(), who = guests().door, w = (id, x, y, a, b, run) => thing(id, ox + x, oy + y, a, b, null, run), top = { sunja: 122, haneul: 116, docheol: 119, yuna: 122, xeno: 118 };
  w('wall', -58, h.MY - 62, 32, 66, () => go(() => startDrill('free'))); if (FULL) { const main = () => go(() => runTask(FLOW.nextTask(save))); buttons.push({ id: 'pegs', x: ox - 80, y: oy + h.peg - 4, w: 140, h: 31, go: () => go('path') }, { id: 'desk0', x: ox - 24, y: oy + h.TY, w: 70, h: 58, go: main }); } else { w('league', 8, h.ledge + 3, 51, 34, () => go(leagueOpenScreen)); w('night', -80, h.peg - 4, 140, 31, () => go('guide')); w('shelf', -72, h.ledge - 20, 132, 23, () => { peek = null; go('shelf'); }); w('door', 58, 100, 40, 86, () => go('guide')); w('king', -24, h.TY, 70, 58, () => go('king')); }
  front(); const tag = (s, cx, y, skin, color) => { const tw = textW(s, 's') + 8, x = Math.round(Math.max(2, Math.min(W - 2 - tw, ox + cx - tw / 2))); board(q, x, oy + y, tw, 14, skin, { depth: 1, plain: true, quiet: true }); text(q, s, x + 4, oy + y + 3, { font: 's', color }); };
  if (save.gym && save.seen.includes('dues')) {
    const id = GYM.goal(save), open = () => openLedger(id); buttons.push({ id: 'desk', x: ox + 61, y: oy + h.DY - 34, w: 37, h: 36, go: open });
    if (id) { stage(); const [X, Y, a, b] = at(id), need = GYM.ITEMS[id].cost - save.gym.dues; q.globalAlpha = need > 0 ? 0.3 : 0.5 + Math.sin(now * 4) * 0.15; prop(q, id, X + a / 2, Y + b); q.globalAlpha = 1; front(); if (need > 0) tag(`${need} 더`, X + a / 2 - ox, Math.round(Y + b - (b < 30 ? 5 : 12) - oy), 'dark', 'c'); else uiIcon(q, 'plus', X + a / 2, Math.round(Y + b / 2 + Math.sin(now * 4))); const bw = Math.max(28, a + 8), bh = Math.max(28, b + 8); buttons.push({ id: 'goal', x: Math.max(0, Math.min(W - bw, X + a / 2 - bw / 2)), y: Y - 4, w: bw, h: bh, go: open }); }
  }
  if (FULL) { const L = guests().sit; if (L.length) buttons.push({ id: 'folk', x: ox - 28, y: oy + 112, w: 64, h: 60, go: () => { const g = L[Math.floor(now) % L.length]; chat = { who: g, s: SEASON.word(g), t: now }; } }); } else if (save.hung.length) buttons.push({ id: 'folk', x: ox - 28, y: oy + 112, w: 64, h: 66, go: () => { const g = save.hung[Math.floor(now) % save.hung.length], L = CHAT[g] ?? [SAY[g].win]; chat = { who: g, s: L[Math.floor(now * 3) % L.length], t: now }; } });
  if (chat && now - chat.t < 2.2) balloon(chat.s, ox + 4, oy + 110);
}
/** 저장이 그대로 보이는 탁구장. 시작 화면, 장면, 맺음이 모두 이 그림을 쓴다. o 로 일부를 숨긴다 */
function gymBack(o = {}) {
  if (ART.on) { hallBack(o); return; }
  room('room', alley); const y0 = Math.max(2, oy) + (lobby() && !o.bare ? 13 : 0), s = save, new_ = o.scene;
  dents(); for (let i = 0; i < Math.min(3, s.flags); i++) { const X = Math.round(ox - 88 + i * 11), Y = y0 + 1; rect(q, X, Y, 10, 13, 'k'); rect(q, X + 1, Y + 1, 8, 9, 'r'); rect(q, X + 1, Y + 1, 8, 1, 'O'); rect(q, X + 2, Y + 10, 2, 2, 'r'); rect(q, X + 6, Y + 10, 2, 2, 'r'); rect(q, X + 3, Y + 4, 4, 3, 'y'); }
  if (has('lap3') && !o.bare) { rect(q, ox - 31, y0 + 3, 62, 22, 'k'); rect(q, ox - 30, y0 + 4, 60, 20, 'y'); rect(q, ox - 28, y0 + 6, 56, 16, 'b'); text(q, '새마을', ox, y0 + 8, { font: 'b', align: 0.5, color: 'y' }); }
  if (has('lap1')) { rect(q, ox - 26, oy + 40, 44, 28, 'k'); rect(q, ox - 25, oy + 41, 42, 26, 'o'); rect(q, ox - 23, oy + 43, 38, 22, 'T'); text(q, '최고', ox - 4, oy + 44, { font: 's', align: 0.5, color: 'l' }); text(q, `${s.king}명`, ox - 4, oy + 54, { font: 'b', align: 0.5, color: 'y' }); }
  if (FLOW.kingOpen(s) && !(new_ === 'king')) chalkboard(FLOW.leagueOpen(s) && !(new_ === 'league' && scene.t < 2));
  pegs(oy + 92); if (s.balls.length && !(new_ === 'shelf' && scene.t < 1.4)) shelf(oy + 119);
  const who = FLOW.atDoor(s); door(who === new_ || o.crowd ? null : who, lit() && !(new_ === 'haneul' && scene.t < 0.4));
  const sit = o.crowd ? [] : s.hung.filter((g) => !scene?.cast[g]); if (s.hung.length || s.wins.sunja) bench(sit);
  if (!o.crowd && FLOW.leagueOpen(s) && !s.hung.includes('haneul') && !scene?.cast.haneul) { shadow(ox + 12, oy + 191); drawFigure(q, 'haneul', 'idle', Math.floor(now * 1.7) % 2, ox + 10, oy + 192, { flip: true }); }
  if (s.seen.includes('note') && !(ART.on && s.gym) && !(new_ === 'note' && scene.t < 1.5)) notebook(oy + 176);
  if (s.gym && !o.bare) growBack();
  gymTable(FLOW.kingOpen(s) && !(new_ === 'king' && scene.t < 1.4)); if (!o.crowd) wallMinku(ox - 56); if (s.gym && !o.bare) growFront(o.crowd);
}
/** 물건 하나: 누르는 자리와 이름표. 처음 누를 때까지 노란 테두리가 깜빡인다 */
function thing(id, x, y, w, h, label, run, lx = x + w / 2, ly = y + h) {
  front();
  if (!FLOW.THINGS[id](save)) return; const neu = !save.used.includes(id), Y = h < 28 ? y - (28 - h) / 2 : y, Hh = Math.max(28, h);
  buttons.push({ id, x, y: Y, w, h: Hh, go: () => { if (neu) { save.used.push(id); store(); } run(); } });
  if (neu && !ART.on && now % 0.8 < 0.5) for (const [a, b, c, d] of [[x - 2, y - 2, w + 4, 1], [x - 2, y + h + 1, w + 4, 1], [x - 2, y - 2, 1, h + 4], [x + w + 1, y - 2, 1, h + 4]]) rect(q, a, b, c, d, 'y');
  if (label) { const lw = textW(label, 's') + 6; plate(lx - lw / 2, ly - (ART.on ? 3 : 1), lw, ART.on ? 14 : 12); text(q, label, lx, ly, { font: 's', align: 0.5, color: neu ? 'y' : 'c' }); if (neu && lobby()) dot(lx + lw / 2, ly); }
}
let chat = null; // 벤치 사람의 한마디
const CHAT = {
  sunja: ['밥은 먹고 치는 거지?', '허리 펴고 쳐라.', '그 자국들, 다 봤다.'], haneul: ['아저씨, 한 판만요.', '학원은 쨌어요.', '3초 넘긴 사람 처음.'], docheol: ['커피 드시죠.', '박자, 좋아졌습니다.', '레슨은 일곱 시부터.'],
  yuna: ['오늘 리턴 93%예요.', '노트는 집에 뒀어요.', '후보 얘긴 금지예요.'], xeno: ['저기… 다음 저예요?', '벽이 넓어서 좋네요.', '지는 것도 괜찮네요.'],
};
function gym() {
  const night = scene?.veil === 'night';
  if (scene) { if (sceneFull()) return; const k = Math.min(1, scene.t / WALK); aim(`s${scene.id}`, k < 1 ? { z: 1.05, x: ox + 8, y: oy + 158 } : { z: 1.1, x: ox + 4, y: oy + 156 }, 2.4); } else aim('gym', {}, 3.2, shotId ? null : { z: 1.22, x: ox - (ART.on ? 0 : 14), y: oy + (ART.on ? 150 : 118) });
  if (TOON.on && !scene) LOBBY.scene(); else gymBack({ scene: scene?.id, crowd: scene && Object.keys(scene.cast).length > 2 }); if (night) { veil('night'); if (hd) over(oy + 92); if (ART.on) hallPegs(hall()); else pegs(oy + 92); stage(); } else if (scene?.veil) veil(scene.veil); else if (!lit()) veil('half');
  if (scene) return sceneDraw();
  if (TOON.on && !save.recap) { const t = FLOW.nextTask(save); LOBBY.lobby(t, () => go(() => runTask(t)), MENU); return lobbyToast(); }
  if (ART.on) hallButtons(); else {
  thing('wall', ox - 84, oy + 34, 58, 46, lobby() && ART.on ? null : '벽', () => go(() => startDrill('free')), ox - 72, oy + 68);
  thing('league', ox + 26, oy + 33, 60, 42, null, () => go(leagueOpenScreen));
  thing('night', ox - 78, oy + 82, 156, 26, lobby() && ART.on ? null : '못', () => go('guide'), ox + 80, oy + 90);
  thing('shelf', ox - 72, oy + 112, 122, 18, null, () => { peek = null; go('shelf'); });
  thing('door', ox + DOOR.x - 2, oy + DOOR.y + 4, 33, 58, FLOW.atDoor(save) ? RIVALS[FLOW.atDoor(save)].name : lobby() ? null : '도전자', () => go('ladder'), ox + DOOR.x + 14, oy + DOOR.y + (ART.on ? -11 : 66));
  if (!(ART.on && lobby())) thing('note', ox - 36, oy + 170, 26, 22, lobby() ? null : '노트', () => go('note'), ox - 23, oy + 191);
  thing('king', ox - 46, oy + 204, 92, 38, save.king ? (lobby() ? `최고 ${save.king}명` : `방어전  최고 ${save.king}명`) : '방어전', () => go('king'), ox, oy + (lobby() ? (ART.on ? 228 : 200) : 246)); // 로비에서는 앞에 선 아이들을 가리지 않게 탁구대 위에
  if (save.gym) growButtons();
  if (save.hung.length) buttons.push({ id: 'folk', x: ox + 14, y: oy + 134, w: 40, h: 40, go: () => { const g = save.hung[Math.floor(now) % save.hung.length], L = CHAT[g] ?? [SAY[g].win]; chat = { who: g, s: L[Math.floor(now * 3) % L.length], t: now }; } });
  if (chat && now - chat.t < 2.2) balloon(chat.s, ox + 28, oy + 132);
  }
  if (save.recap) return recap();
  front(); const t = FLOW.nextTask(save), run = () => go(() => runTask(t)); if (lobby()) lobbyBar();
  if (ART.on && lobby()) { const Y = nextY(), d = ptr.btn?.id === 'next' ? 1 : 0; btn('next', ox - 82, Y, 164, 38, null, run, { main: true }); text(q, t.label, ox, Y + 6 + d, { font: 'b', align: 0.5, color: 'c' }); text(q, t.why, ox, Y + 21 + d, { font: 's', align: 0.5, color: '#ffe3b0' }); roadBar(Y - 20); } else btn('next', ox - 82, lobby() ? nextY() : H - 40, 164, lobby() ? 32 : 34, t.label, run, { main: true });
  gear();
}
/** 이야기가 바뀌기 전의 저장에 한 번만: 줄거리 한 장 */
function recap() {
  buttons = []; dimmer(); const y = oy + 96; board(q, ox - 84, y, 168, 112, 'card'); gold('지난 이야기', ox, y + 8, 2, 0.5);
  (FULL ? ['도민구는 외계 정찰병이다.', '지구 최강자를 꺾으면 정복 완료.', '최강자는 세계 챔피언이다.', `지금 ${FLOW.roadLine(save)}`] : ['십 년째 벽하고만 치던 도민구.', '순자가 대회 신청서를 냈다.', '목표는 세계 챔피언.', `지금 ${FLOW.roadLine(save)}`]).forEach((l, i) => text(q, l, ox, y + 42 + i * 15, { font: 's', align: 0.5, color: i > 1 ? 'y' : 'c' }));
  btn('go', ox - 50, y + 122, 100, 34, '이어 친다', () => { delete save.recap; store(); if (FULL) enterGym(); }, { main: true });
}
/** 말풍선: 꼬리 끝이 (x, y) */
/** who 를 주면 말풍선 안 첫 줄에 이름을 작게 쓴다 */
function balloon(s, x, y, who = null) {
  front(); [x, y] = at2(x, y);
  const L = Array.isArray(s) ? s : [s], n = who ? 11 : 0, w = Math.max(who ? textW(who, 's') : 0, ...L.map((l) => textW(l, 'b'))) + 14, h = L.length * 14 + 9 + n, X = Math.round(Math.max(4, Math.min(W - 4 - w, x - w / 2))), Y = Math.round(y - h - 6); x = Math.round(Math.max(X + 8, Math.min(X + w - 9, x)));
  if (TOON.on) TN.bubble(q, X, Y, w, h, x, y); else panel(q, X, Y, w, h, { fill: 'c', hi: 'w', lo: 's', depth: 1, note: true }); if (!TOON.on) for (let j = 0; j < 6; j++) { rect(q, x - 5 + j, Y + h - 1 + j, 11 - j * 2, 1, 'k'); if (j < 5) rect(q, x - 4 + j, Y + h - 2 + j, 9 - j * 2, 1, 'c'); } if (who) text(q, who, X + 7, Y + 4, { font: 's', color: 'B' }); L.forEach((l, i) => text(q, l, who ? X + 7 : X + w / 2, Y + 5 + n + i * 14, { font: 'b', align: who ? 0 : 0.5, color: 'k' }));
}
// 장면: 줄(beat) 하나씩. 사람이 들어오고 나가고, 차례로 말한다. 누르면 다음 줄로 간다
const FULLPAGE = ['#cover', '#report', '#recv', '#comic', '#old', '#ladder'], WALK = 0.9, BEAT = { '#walk': WALK, '#old': 5, '#ladder': GOAL.LADDER, '#cover': 2.5, '#pegs': 3.4, '#paper': 2.4, '#last': 99 }, beatLen = (b) => (b[0] === '#comic' ? COMIC.length(b[1]) : b[0] === '#report' || b[0] === '#recv' ? reportLen(b[1]) : BEAT[b[0]] ?? 1.9);
function nextBeat() {
  const c = scene; c.i += 1; c.bt = 0; const b = c.beats[c.i]; if (!b) return sceneDone(); const n = c.beats.slice(0, c.i + 1).filter((x) => x[0] !== '#walk' && !FULLPAGE.includes(x[0])).length - 1; c.n = n;
  for (const [who, [, into, out]] of Object.entries(c.cast)) { if (into != null && (into <= Math.max(0, n)) && b[0] !== '#cover' && c.came[who] == null) { c.came[who] = c.clock; if (into > 0 || who !== 'sunja') sfx.lamp(); } if (out != null && n >= out && c.came[`-${who}`] == null) c.came[`-${who}`] = c.clock; }
  if (b[0] === '#paper') sfx.bounce(); if (b[0] === '#old' || b[0] === '#ladder') sfx.page(); if (b[0] === '#pegs') sfx.win(); if (c.id === 'king' && n === 0) sfx.lamp(); if (['note', 'shelf'].includes(c.id) && n === 0) sfx.bounce();
}
function sceneTick(dt) { const c = scene, b = c.beats[c.i]; c.bt += dt; c.clock += dt; if (!FULLPAGE.includes(b[0])) c.t += dt; if (b[0] === '#comic' && COMIC.count(b[1], c.bt) > COMIC.count(b[1], c.bt - dt)) sfx.page(); if (c.bt > beatLen(b)) nextBeat(); }
function sceneSkip() { const c = scene, b = c.beats[c.i], full = b[0] === '#report' || b[0] === '#recv' ? reportLen(b[1]) - 1.6 : b[0] === '#comic' ? COMIC.tapTo(b[1], c.bt) : b[0] === '#ladder' ? GOAL.DRAWN : 0; if (b[0] === '#comic' && full < Infinity) { c.bt = full; sfx.page(); } else if (b[0] !== '#comic' && c.bt < full) c.bt = full; else if (c.bt > 0.12) nextBeat(); } // 찍히는 글은 한 번 누르면 다 나온다
/** 정찰 보고: 어두운 화면에 한 글자씩 찍힌다. '#report' 는 보내는 글, '#recv' 는 본국에서 온 글 */
const TYPE = 0.07, reportLen = (L) => L.join('').length * TYPE + 0.5 + L.length * 0.25 + 1.6;
function reportScreen(L, t, { recv = false, head = null, click = true } = {}) {
  front(); if (hd) cam.cut(); rect(q, 0, 0, W, H, '#0f1a18'); for (let y = 1; y < H; y += 3) rect(q, 0, y, W, 0.5, '#14231f'); const c = recv ? '#f4d38e' : '#9fd8b4', x = ox - 82, y0 = oy + 104 - L.length * 6; rect(q, x, y0 - 12, 164, 0.5, '#3f6a58');
  text(q, head ?? (recv ? '수신. 본국' : '송신. 정찰병 도민구'), x, y0 - 28, { font: 's', color: recv ? '#c79547' : '#5b8a6b' }); let n = Math.floor(Math.max(0, t - 0.4) / TYPE), at = null; const was = Math.floor(Math.max(0, t - 0.4 - 1 / 60) / TYPE);
  for (let i = 0; i < L.length; i++) { const s = L[i], k = Math.min(s.length, n); if (k > 0) text(q, s.slice(0, k), x, y0 + i * 20, { font: 'b', color: c }); if (at == null && k < s.length) at = [x + (k ? textW(s.slice(0, k), 'b') : 0) + 2, y0 + i * 20]; n -= s.length + 4; if (n < 0) break; }
  at ??= [x + textW(L.at(-1), 'b') + 2, y0 + (L.length - 1) * 20]; if (n < 0 || Math.floor(now * 2.5) % 2) rect(q, at[0], at[1] + 1, 5, 9, c); if (click && n < 0 && was !== Math.floor(Math.max(0, t - 0.4) / TYPE) && was % 2) sfx.ui();
}
/** 만화 한 쪽. 그림은 comic.js, 인물은 경기와 같은 동작표를 크게 쓴다 */
function comicPage(id, t) {
  front(); if (hd) cam.cut(); COMIC.draw({ q, W, H, text, textW, hero: heroKey, balloon: (s, x, y) => balloon([s], x, y), back: TN.backdrop,
    figure: (_, key, a, f, x, y, size, flip) => { if (TOON.on) { TN.figure(q, key, a, f, x, y, { size, flip, now }); return; } q.save(); q.translate(x, y); q.scale(size / 58, size / 58); drawFigure(q, key, POSES[a] ? a : 'idle', f, 0, 0, { flip }); q.restore(); } }, id, t);
}
/** 벽 뒤에서 나온 낡은 수첩 한 장. 마지막 장은 두 사람의 글씨다 */
function oldPage(i, t) {
  const L = OLD[i], w = Math.min(W - 20, 176), h = 58 + L.length * 24, k = Math.min(1, t / 0.25), x = Math.round(ox - w / 2), y = Math.round(H / 2 - h / 2 - 8 + (1 - k) * 18); front(); if (hd) cam.cut(); rect(q, 0, 0, W, H, '#2b2a3c'); for (let j = 0; j < 40; j++) rect(q, (j * 67) % W, (j * 131) % H, 0.5, 0.5, '#4b4a63');
  rect(q, x + 3, y + 4, w, h, '#1b1a28'); rect(q, x, y, w, h, '#3a2540'); rect(q, x + 0.5, y + 0.5, w - 1, h - 1, '#e2d3b0'); rect(q, x + 0.5, y + 0.5, 12, h - 1, '#d3c199'); for (let j = 0; j < h - 12; j += 9) rect(q, x + 4, y + 7 + j, 4, 4, '#2b2a3c');
  text(q, `지구 1년차 · ${i + 1}/5`, x + 20, y + 9, { font: 's', color: '#8d7450' }); text(q, '글쓴이: ?', x + w - 8, y + 9, { font: 's', align: 1, color: '#8d7450' }); let n = Math.floor(Math.max(0, t - 0.35) / 0.06);
  L.forEach((s, j) => { const Y = y + 32 + j * 24, soon_ = i === 4 && j === L.length - 1; rect(q, x + 18, Y + 14, w - 26, 0.5, '#c2ab7d'); if (n > 0) text(q, s.slice(0, n), x + 20, Y, { font: 'b', color: soon_ ? '#a3405c' : '#3a2540' }); n -= s.length + 3; });
}
const tapScene = () => buttons.push({ id: 'tap', x: 0, y: 0, w: W, h: H, go: sceneSkip });
/** 화면을 다 쓰는 줄: 장 표지, 벽의 못. 그렸으면 true */
function sceneFull() {
  const c = scene, b = c.beats[c.i], t = c.bt; if (b[0] === '#cover') { cover(b[1], t); tapScene(); return true; } if (b[0] === '#report' || b[0] === '#recv') { reportScreen(b[1], t, { recv: b[0] === '#recv', head: b[2] }); tapScene(); return true; } if (b[0] === '#comic') { comicPage(b[1], t); tapScene(); return true; } if (b[0] === '#old') { oldPage(b[1], t); tapScene(); return true; } if (b[0] === '#ladder') { front(); if (hd) cam.cut(); GOAL.ladder({ q, W, H, text, me: TOON.flat }, t, LOBBY?.slot ?? ((i) => [ox - 85 + i * 34, 20, 32])); tapScene(); return true; } if (b[0] !== '#pegs') return false;
  aim(`p${c.id}`, { z: 1.02 }, 3, { z: 1.2, x: ox, y: oy + 130 }); lookUp(Math.min(1, t / 0.9)); bigPegs(oy + 120); veil(c.veil ?? 'dusk'); front(); if (t > 0.7) gold(b[1], ox, oy + 170, 1 + (ART.on && textW(b[1], 'b', 2) < W - 12), 0.5); if (t > 1.3 && b[2]) text(q, b[2], ox, oy + 200, { font: 'b', align: 0.5, line: 'k' }); tapScene(); return true;
}
function cover(n, t) {
  const [no, name, line] = Array.isArray(n) ? n : FLOW.CHAPTERS[n], y = oy + 128, k = Math.min(1, t / 0.35), w = 60 * k; front(); if (hd) cam.cut(); rect(q, 0, 0, W, H, '#0d0a14');
  if (t > 0.1) text(q, no, ox, y - 18, { font: 's', align: 0.5, color: 'y' }); rect(q, ox - w, y - 2, w * 2, 0.5, '#5d668f'); if (t > 0.25) gold(name, ox, y + 6, 2, 0.5); if (t > 0.6) text(q, line, ox, y + 40, { font: 's', align: 0.5, color: 'l' }); rect(q, ox - w, y + 58, w * 2, 0.5, '#5d668f');
}
/** 문에 붙은 쪽지를 가까이 */
function paperCard(b, t) {
  const k = Math.min(1, t / 0.18), w = Math.max(textW(b[1], 'b', ART.on ? 2 : 1), textW(b[2], 'b')) + 26, x = Math.round(ox - w / 2), y = Math.round(oy + 58 - (1 - k) * 14); front(); board(q, x, y, w, 62, 'paper'); rect(q, ox - 10, y - 4, 20, 8, '#d8c48e');
  const gift = { '사람 가면': 'mask', '새마을 탁구왕': 'cup' }[b[1]]; if (gift) storyProp(q, gift, ox, y - 2, 1);
  text(q, b[1], ox, y + 11, { font: 'b', k: ART.on ? 2 : 1, align: 0.5, color: 'k' }); text(q, b[2], ox, y + 42, { font: 'b', align: 0.5, color: 'R' });
}
function sceneDraw() {
  const c = scene, b = c.beats[c.i], A = ART.on, h = hall(), at_ = {}; at_.minku = A ? [ox - 42, oy + h.MY - 60] : [ox - 56, oy + 122];
  for (const [who, [sx, into, out]] of Object.entries(c.cast)) {
    const gone = c.came[`-${who}`], since = c.clock - (c.came[who] ?? 0), order = Object.keys(c.cast).indexOf(who), k = gone != null ? 1 - Math.min(1, (c.clock - gone) / WALK) : into == null ? 1 : c.came[who] == null ? 0 : Math.min(1, Math.max(0, (since - (into === 0 && c.cast.xeno && c.cast.haneul ? order * 0.18 : 0)) / WALK));
    if (k <= 0 && (gone != null || into != null)) continue; const door = 84, dx = door + (sx - door) * k, near = Math.abs(sx) < 50 && c.cast && A, x = ox + dx, y = oy + (A ? (near ? h.TY - 6 : 187) : 192), moving = k < 1;
    shadow(x, y - 1); if (A) foot(x, y); drawFigure(q, who === 'rookie' ? COMIC.ROOKIE : who, moving ? 'step' : 'idle', moving ? Math.floor(c.clock * 11) % 4 : Math.floor(now * 1.8 + order) % 2, x, y, { flip: gone == null, face: b[0] === who || c.id === 'finale' ? 'happy' : null }); at_[who] = [x, y - 60];
  }
  if (c.beats.slice(0, c.i).some((x) => x[0] === '#ladder')) { front(); LOBBY?.road(q); }
  if (b[0] === '#paper') paperCard(b, c.bt);
  else if (b[0] === '#last') { front(); const w = textW(b[1], 'b') + 20; plate(ox - w / 2, H - 78, w, 20); text(q, b[1], ox, H - 74, { font: 'b', align: 0.5 }); btn('next', ox - 82, H - 46, 164, 34, '…다시.', () => go(() => { sceneDone(); }), { main: true }); return; }
  else if (at_[b[0]]) { // 같은 사람이 이어서 말하면 앞줄을 남겨 둔다
    const say = c.beats[c.i - 1]?.[0] === b[0] && c.beats[c.i - 2]?.[0] !== b[0] ? [c.beats[c.i - 1][1], b[1]] : [b[1]], [x, y] = at_[b[0]]; balloon(say, x, y, b[0] === 'minku' ? '도민구' : b[0] === 'rookie' ? '낯선 선수' : RIVALS[b[0]].name);
  }
  tapScene();
}
/** 벽 위의 못 여섯 개를 두 배로. dy 만큼 화면이 위로 올라간다 */
function lookUp(k) { const d = Math.round(66 * k / 11) * 11; room('room', alley, d); }
const big = (s, x, y, k, align = 0) => text(q, s, x, y, { font: 'b', k, align, line: 'k' });
/** 화면 제목 */
function gold(s, x, y, k, align = 0) { text(q, s, x, y, ART.on ? { font: 'b', k, color: '#fff1d6', align } : { font: 'b', k, color: 'y', line: 'k', align }); }
function bigPegs(y, wink = -1) { PEGS.forEach((r, i) => { const x = Math.round(ox + (i - 2.5) * (ART.on ? 27 : 30)), on = r === 'minku' || save.hung.includes(r); if (!TOON.on) { rect(q, x - 2, y - 21, 5, 7, 'k'); rect(q, x - 1, y - 20, 3, 4, 'l'); } if (i === wink + 1 && !on) { q.globalAlpha = 0.45; racketIcon(x, y, PEG[r], true, 2); q.globalAlpha = 1; } else racketIcon(x, y, PEG[r], on, 2); }); }
// ── 한 수 고르기 ─────────────────────────────────────
let card = null, drop = null; // 고른 카드, 지우기로 한 노트 칸
function handScreen() {
  const n = save.night; if (!n?.offer) { screen = 'night'; return; } room('room', alley); dimmer(); const y = Math.max(4, oy), ids = n.offer, h = ids.length > 3 ? 44 : 58, full = n.hands.length >= SLOTS;
  gold('한 수 고르기', ox - 84, y + 3, 2); text(q, `${RIVALS[n.from].name}에게 배웠다. 다음은 ${RIVALS[LADDER[n.i]].name}.`, ox - 84, y + 28, { font: 's' });
  ids.forEach((id, i) => {
    const c = HANDS[id], Y = y + 42 + i * (h + 2), on = card === id, k = h > 50 ? 3 : 2, t = h > 50 ? 6 : 4; buttons.push({ id: `h${i}`, x: ox - 84, y: Y, w: 168, h, go: () => { card = id; } });
    panel(q, ox - 84, Y, 168, h, on ? { fill: 'c', hi: 'w', lo: 'y' } : { fill: 'n', hi: 'g', lo: 'k' }); rect(q, ox - 80, Y + (h - 9 * k) / 2 - 4, 9 * k + 6, 9 * k + 6, on ? 'R' : 'k'); icon(id, ox - 77, Y + (h - 9 * k) / 2 - 1, 'y', k);
    const X = ox - 80 + 9 * k + 12; text(q, c.name, X, Y + t, { font: 'b', color: on ? 'R' : 'c' }); text(q, RIVALS[c.from].name, ox + 79, Y + t + 1, { font: 's', align: 1, color: on ? 'B' : 'l' });
    const L = h > 50 ? 16 : 13; tri(X, Y + t + L + 3, 1); text(q, c.plus, X + 9, Y + t + L, { font: 's', color: on ? 'm' : 'M' }); tri(X, Y + t + L * 2 + 1, 0); text(q, c.minus, X + 9, Y + t + L * 2 - 2, { font: 's', color: on ? 'r' : 'O' });
  });
  const Y = y + 42 + ids.length * (h + 2) + 2; text(q, full && card ? '지울 칸을 누른다' : `노트 ${n.hands.length}/${SLOTS}`, ox - 84, Y, { font: 's', color: full && card && drop == null && now % 0.8 < 0.5 ? 'y' : 'c' });
  for (let i = 0; i < SLOTS; i++) {
    const X = ox - 84 + i * 57, id = n.hands[i], out = drop === i; rect(q, X, Y + 13, 54, 30, 'k'); if (!id) { for (let j = 0; j < 54; j += 3) { rect(q, X + j, Y + 13, 1, 1, 's'); rect(q, X + j, Y + 42, 1, 1, 's'); } continue; }
    if (full) buttons.push({ id: `s${i}`, x: X, y: Y + 11, w: 54, h: 33, go: () => { drop = out ? null : i; } }); rect(q, X + 1, Y + 14, 52, 28, out ? 'R' : 'q'); const nm = HANDS[id].name.split(' '); if (nm.length > 1 || textW(nm[0], 's', 1) < 34) icon(id, X + 4, Y + 23, out ? 'k' : 'R'); else icon(id, X + 22, Y + 16, out ? 'k' : 'R'); nm.forEach((s, j) => text(q, s, nm.length > 1 || textW(nm[0], 's', 1) < 34 ? X + 33 : X + 27, Y + (nm.length > 1 ? 17 + j * 12 : textW(nm[0], 's', 1) < 34 ? 23 : 29), { font: 's', align: 0.5, color: 'k' })); if (out) rect(q, X + 3, Y + 27, 48, 2, 'c');
  }
  const ok = card && (!full || drop != null), next = () => { n.shown = ids; n.offer = null; store(); go(() => startNight()); }, re = own('coffee') && !n.reroll;
  if (ok) btn('go', ox - 84, H - 38, 78, 32, '적는다', () => { if (full) { n.gone.push(n.hands[drop]); n.hands.splice(drop, 1); } n.hands.push(card); next(); }, { main: true }); else { panel(q, ox - 84, H - 38, 78, 32, { fill: 'g', hi: 'G', lo: 'n' }); text(q, '적는다', ox - 45, H - 28, { font: 'b', align: 0.5, color: 'l' }); }
  btn('skip', ox - 3, H - 38, re ? 42 : 87, 32, re ? '넘긴다' : '안 적는다', next); if (re) btn('again', ox + 42, H - 38, 42, 32, '다시', () => { n.reroll = true; draw3(n, n.from, 1); card = drop = null; store(); });
}
const tri = (x, y, up) => { if (TOON.on) { TN.tri(q, x + 3, y + 2, 3, up, up ? '#5fd6a4' : '#ff8f78'); return; } for (let j = 0; j < 4; j++) rect(q, x + 3 - (up ? j : 3 - j), y + j, 1 + (up ? j : 3 - j) * 2, 1, up ? 'M' : 'r'); };

// ── 치면 자라는 탁구장 ───────────────────────────────
const at = (id) => { if (TOON.on && !scene) return LOBBY.at(id); const I = GYM.ITEMS[id]; if (ART.on) { const [x, y] = SPOT[id](hall()), [w, h] = propSize(id); return [ox + x - w / 2, oy + y - h, w, h]; } return [ox - 90 + I.x, oy + I.y, I.w, I.h]; };
const box = (x, y, w, h, c, e = 'k') => { rect(q, x, y, w, h, e); rect(q, x + 1, y + 1, w - 2, h - 2, c); };
const DRAW = {
  score(x, y) { box(x, y, 28, 20, 'n'); rect(q, x + 1, y + 1, 26, 1, 'g'); for (const [a, c] of [[3, 'r'], [16, 'u']]) { box(x + a, y + 4, 10, 12, 'c'); rect(q, x + a + 4, y + 6, 2, 8, c); } rect(q, x + 13, y + 8, 2, 1, 'y'); rect(q, x + 13, y + 12, 2, 1, 'y'); },
  plant(x, y) { const s = Math.round(Math.sin(now * 1.3)); for (const [a, b, w, h] of [[4, 0, 4, 4], [1, 3, 5, 5], [6, 3, 5, 5], [3, 6, 6, 5]]) { rect(q, x + a - 1 + (b < 4 ? s : 0), y + b, w + 2, h, 'k'); rect(q, x + a + (b < 4 ? s : 0), y + b + 1, w, h - 1, b % 2 ? 'm' : 'M'); } box(x + 1, y + 10, 10, 8, 'O'); rect(q, x + 1, y + 12, 10, 1, 'R'); },
  basket(x, y) { for (const [a, b] of [[2, 1], [6, 0], [9, 2], [4, 3]]) { rect(q, x + a - 1, y + b, 5, 5, 'k'); rect(q, x + a, y + b, 3, 4, 'O'); rect(q, x + a, y + b, 1, 1, 'y'); } box(x, y + 5, 14, 11, 'o'); for (let i = 2; i < 13; i += 3) rect(q, x + i, y + 6, 1, 9, 'B'); rect(q, x + 1, y + 9, 12, 1, 's'); },
  coffee(x, y) { box(x, y, 20, 42, 'R'); rect(q, x + 1, y + 1, 18, 2, 'r'); box(x + 3, y + 4, 14, 13, 'c'); for (const [a, c] of [[5, 'o'], [9, 'B'], [13, 's']]) { rect(q, x + a, y + 8, 3, 5, c); rect(q, x + a, y + 7, 3, 1, 'w'); } for (let i = 0; i < 3; i++) rect(q, x + 4 + i * 5, y + 19, 3, 2, Math.floor(now * 2) % 3 === i ? 'y' : 'g'); box(x + 5, y + 25, 10, 10, 'n'); rect(q, x + 8, y + 30, 4, 4, 'w'); if (now % 2 < 1) rect(q, x + 9 + Math.floor(now * 3) % 2, y + 27, 1, 2, 'l'); rect(q, x + 1, y + 39, 18, 2, 'k'); },
  chair(x, y) { box(x + 1, y, 14, 8, 'u'); rect(q, x + 2, y + 1, 12, 1, 'v'); rect(q, x + 1, y + 8, 2, 12, 'k'); rect(q, x + 13, y + 8, 2, 12, 'k'); box(x, y + 10, 16, 4, 'U'); rect(q, x + 4, y + 14, 1, 5, 'l'); rect(q, x + 11, y + 14, 1, 5, 'l'); },
  bag(x, y) { rect(q, x + 6, y - 3, 1, 5, 'l'); rect(q, x + 3, y, 8, 2, 'k'); box(x, y + 2, 14, 16, 'p'); rect(q, x + 1, y + 3, 12, 1, 'P'); rect(q, x + 1, y + 9, 12, 1, 'k'); rect(q, x + 6, y + 9, 2, 3, 'y'); },
  photo(x, y) { box(x, y, 20, 16, 'o'); rect(q, x + 2, y + 2, 16, 12, 'c'); rect(q, x + 2, y + 10, 16, 4, 'T'); for (const [a, c] of [[3, 'N'], [6, 'P'], [9, 'u'], [12, 'r'], [15, 'q']]) { rect(q, x + a, y + 5, 2, 2, '#f0b48c'); rect(q, x + a, y + 7, 2, 4, c); } },
  lamp(x, y) { rect(q, x + 4, y + 9, 2, 26, 'k'); box(x + 1, y + 34, 8, 4, 'g'); for (let j = 0; j < 9; j++) { const w = 2 + Math.floor(j / 2); rect(q, x + 5 - w - 1, y + j, w * 2 + 2, 1, 'k'); rect(q, x + 5 - w, y + j, w * 2, 1, j > 6 ? 'c' : 'y'); } q.globalAlpha = 0.16; for (let j = 0; j < 26; j++) rect(q, x + 5 - 6 - j / 2, y + 9 + j, 12 + j, 1, 'y'); q.globalAlpha = 1; },
  stove(x, y) { box(x + 4, y, 8, 5, 'l'); rect(q, x + 2, y + 1, 2, 2, 'k'); if (now % 1.6 < 1) rect(q, x + 7 + Math.floor(now * 4) % 2, y - 4, 1, 3, 'c'); box(x, y + 5, 16, 12, 'G'); box(x + 3, y + 8, 10, 6, 'r'); rect(q, x + 4 + Math.floor(now * 6) % 3, y + 10, 4, 3, 'O'); rect(q, x + 6, y + 11, 2, 2, 'y'); rect(q, x + 2, y + 16, 2, 2, 'k'); rect(q, x + 12, y + 16, 2, 2, 'k'); },
};
const FRONT = ['plant', 'stove', 'lamp', 'chair'];
const DESK = { x: 142, y: 206, w: 34, h: 24 };
/** 아직 없는 목표 물건은 분필 윤곽으로 자리를 보여 준다 */
function ghost(id) {
  if (ART.on) { const [x, y, w, h] = at(id); q.globalAlpha = save.gym.dues >= GYM.ITEMS[id].cost ? 0.45 + Math.sin(now * 4) * 0.2 : 0.28; prop(q, id, x + w / 2, y + h); q.globalAlpha = 1; if (save.gym.dues >= GYM.ITEMS[id].cost) { q.fillStyle = '#ffd65a'; const o = Math.floor(now * 6) % 6; for (let i = 0; i < 2 * (w + h) + 16; i++) { if ((i + o) % 6 > 3) continue; const a = w + 4, b = h + 4, [X, Y] = i < a ? [i, 0] : i < a + b ? [a, i - a] : i < 2 * a + b ? [2 * a + b - i, b] : [0, 2 * a + 2 * b - i]; q.fillRect(Math.round(x - 2 + X), Math.round(y - 2 + Y), 1, 1); } } return; }
  const [x, y, w, h] = at(id), ready = save.gym.dues >= GYM.ITEMS[id].cost, c = ready ? (now % 0.8 < 0.5 ? 'y' : 'O') : 's'; for (let i = 0; i <= w; i += 2) { rect(q, x + i, y, 1, 1, c); rect(q, x + i, y + h, 1, 1, c); } for (let j = 0; j <= h; j += 2) { rect(q, x, y + j, 1, 1, c); rect(q, x + w, y + j, 1, 1, c); } }
const put = (id) => { if (!seenItem(id)) return; const t = placed?.id === id ? now - placed.t : 9, [x, y, w, h] = at(id), Y = y - (t < 0.35 ? Math.round((0.35 - t) * 60) : 0); if (ART.on) prop(q, id, x + w / 2, Y + h, TOON.flat ? w / propSize(id)[0] : 1); else DRAW[id](x, Y); if (t > 0.35 && t < 0.8) { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, d = 6 + (t - 0.35) * 40; rect(q, x + w / 2 + Math.cos(a) * d, y + h / 2 + Math.sin(a) * d, 2, 2, 'y'); } } };
let placed = null;
function growBack() {
  for (const id of GYM.ITEM_IDS) if (!FRONT.includes(id)) put(id); if (!save.seen.includes('dues') || (scene?.id === 'dues' && scene.t < WALK)) return;
  const x = ox - 90 + DESK.x, y = oy + DESK.y; if (ART.on) { prop(q, 'desk', x + 16, y + 25); return; } rect(q, x - 1, y, 36, 6, 'k'); rect(q, x, y + 1, 34, 3, 'o'); rect(q, x, y + 1, 34, 1, 's'); box(x + 1, y + 5, 32, 19, 'B'); rect(q, x + 4, y + 8, 26, 12, 'b'); box(x + 5, y - 8, 11, 9, 'l'); rect(q, x + 8, y - 6, 5, 1, 'k'); coin(x + 10, y - 2 - (now % 3 < 0.2 ? 3 : 0)); box(x + 20, y - 4, 11, 5, 'q'); rect(q, x + 22, y - 3, 6, 1, 'R'); text(q, '장부', x + 17, y + 9, { font: 's', align: 0.5, color: 'y' });
}
const KID = [['r', 'k'], ['u', 'B'], ['y', 'k'], ['M', 'o'], ['q', 'k'], ['O', 'B']];
/** 관원: 바닥을 돌아다니는 동네 아이들 */
/** 관원 아이들: 사람 도트를 반으로 줄여 옷과 머리만 바꾼다 */
const KIDS = [['xeno:yellow:::black:k', 'happy'], ['yuna:green::::k', null], ['haneul:orange:::brown:k', 'happy'], ['xeno:blue:::brown:k', null], ['yuna:purple:::black:k', 'happy'], ['haneul:pink::::k', null]];
function kid(i) {
  if (hd) { const [w, f] = KIDS[i], sp = 7 + i * 1.7, L = 150, t = (now * sp + i * 53) % (L * 2), x = ox - 75 + (t < L ? t : L * 2 - t), stop = Math.floor(now / 4 + i) % 3 === 0; drawFigure(q, w, stop ? (i % 2 ? 'idle' : 'ready') : 'step', stop ? Math.floor(now * 2 + i) % 2 : Math.floor(now * 8 + i) % 4, x, Math.min(oy + 272, H - 68) + (i % 3) * 2 - (i % 2) * 5, { flip: t >= L, face: f, float: true }); hd.figs.push([Math.round(x), Math.min(oy + 272, H - 68) + (i % 3) * 2 - (i % 2) * 5, 15.5, 0]); return; }
  const [c, hair] = KID[i], sp = 7 + i * 1.7, L = 150, t = (now * sp + i * 53) % (L * 2), x = Math.round(ox - 75 + (t < L ? t : L * 2 - t)), y = oy + 271 + (i % 3) * 2 - (i % 2) * 6, d = t < L ? 1 : -1, stop = Math.floor(now / 4 + i) % 3 === 0, f = stop ? 0 : Math.floor(now * 7 + i) % 2;
  rect(q, x - 4, y - 18, 9, 8, 'k'); rect(q, x - 3, y - 17, 7, 6, '#f0b48c'); rect(q, x - 3, y - 17, 7, 2, hair); rect(q, x - 3 * d, y - 15, 1, 2, hair); rect(q, x + (d > 0 ? 1 : -1), y - 14, 1, 1, 'k'); rect(q, x + (d > 0 ? 3 : -3), y - 14, 1, 1, 'k'); rect(q, x - 4, y - 11, 9, 7, 'k'); rect(q, x - 3, y - 11, 7, 6, c); rect(q, x - 3, y - 5, 3, 5 - f, 'k'); rect(q, x + 1, y - 5, 3, 4 + f, 'k'); rect(q, x - 2, y - 5, 1, 3 - f, 'N'); rect(q, x + 2, y - 5, 1, 2 + f, 'N'); if (i % 2 === 0) { rect(q, x + 4 * d - 1, y - 11, 4, 4, 'k'); rect(q, x + 4 * d, y - 10, 2, 2, 'r'); }
}
function growFront(crowd) { for (const id of FRONT) put(id); if (!ART.on && !crowd && save.gym.mem) for (let i = 0; i < Math.min(6, 1 + Math.floor(save.gym.mem / 5)); i++) kid(i); }
function growButtons() {
  if (!save.seen.includes('dues')) return; const g = save.gym, id = GYM.goal(save), open = () => openLedger(id); if (id) { ghost(id); const [x, y, w, h] = at(id), I = GYM.ITEMS[id], left = I.cost - g.dues, s = left > 0 ? `${left} 더` : '놓는다'; if (ART.on && left <= 0) { front(); { const X = Math.max(20, Math.min(W - 20, x + w / 2 - (id === 'lamp' ? 5 : 0))), Z = Math.round(y + h + 3); board(q, X - 17, Z, 34, 15, 'red', { depth: 1, plain: true }); text(q, '놓기', X, Z + 3.5, { font: 's', align: 0.5 }); } } else if (ART.on) { const tw = textW(s, 's') + 8, X = Math.max(3, Math.min(W - 3 - tw, x + w / 2 - tw / 2)), Yy = y + h - 5; front(); board(q, X, Yy, tw, 15, left > 0 ? 'dark' : 'red', { depth: 1, plain: true }); text(q, s, X + 4, Yy + 3, { font: 's' }); } else text(q, s, Math.max(ox - 88 + textW(s, 's') / 2, Math.min(ox + 88 - textW(s, 's') / 2, x + w / 2)), y + h / 2 - 5, { font: 's', align: 0.5, line: 'k', color: left > 0 ? 'c' : 'y' }); buttons.push({ id: 'goal', x: Math.max(0, Math.min(W - Math.max(28, w + 8), x - 4)), y: y - 4, w: Math.max(28, w + 8), h: Math.max(28, h + 8), go: open }); }
  front(); if (lobby()) { buttons.push({ id: 'desk', x: ox - 90 + DESK.x - 2, y: oy + DESK.y - 8, w: 38, h: 36, go: open }); return; }
  const s = `${g.dues}`, X = ox - 90 + DESK.x + 17, Y = oy + DESK.y + 26, w = textW(s, 'b') + 16; front(); plate(X - w / 2, Y, w, 14); coin(X - w / 2 + 7, Y + 7); text(q, s, X - w / 2 + 13, Y + 1, { font: 'b', color: 'y' }); buttons.push({ id: 'desk', x: X - 19, y: oy + DESK.y - 8, w: 38, h: 46, go: open });
}
let sel2 = null, page = 0;
/** 장부: 회비로 물건을 놓는다 */
function ledger() {
  const g = save.gym, y = Math.max(4, oy), ids = GYM.ITEM_IDS.slice(page * 5, page * 5 + 5), pages = Math.ceil(GYM.ITEM_IDS.length / 5); room('room', alley); dimmer(); gold('꾸미기', ox - 84, y + 3, 2); const D = `${g.dues}`; coin(ox + 78 - textW(D, 'b') - 4, y + 12); text(q, D, ox + 84, y + 6, { font: 'b', align: 1, color: 'y' });
  text(q, `관원 ${g.mem}/${GYM.memCap(g)}명   회비 ${GYM.rateOf(g).toFixed(2)}배`, ox - 84, y + 30, { font: 's' });
  ids.forEach((id, i) => {
    const I = GYM.ITEMS[id], Y = y + 44 + i * 37, on = sel2 === id, have = own(id), open = I.open(save); buttons.push({ id: `i${GYM.ITEM_IDS.indexOf(id)}`, x: ox - 84, y: Y, w: 168, h: 34, go: () => { sel2 = id; if (!have && open) { g.want = id; store(); } } }); panel(q, ox - 84, Y, 168, 34, on ? { fill: 'c', hi: 'w', lo: 'y' } : { fill: 'n', hi: 'g', lo: 'k' });
    rect(q, ox - 80, Y + 3, 30, 26, on ? 'G' : 'N'); q.save(); q.beginPath(); q.rect(ox - 80, Y + 3, 30, 26); q.clip(); if (open && ART.on) { const [pw, ph] = propSize(id), k = Math.min(1, 29 / pw, 25 / ph); prop(q, id, ox - 65, Y + 16 + ph * k / 2, k); } else if (open) DRAW[id](ox - 65 - Math.round(I.w / 2), I.h > 24 ? Y + 6 : Y + 16 - Math.round(I.h / 2)); else text(q, '?', ox - 65, Y + 10, { font: 'b', align: 0.5 }); q.restore();
    text(q, I.name, ox - 44, Y + 4, { font: 'b', color: on ? 'R' : open ? 'c' : 'l' }); text(q, open ? I.say : I.when, ox - 44, Y + 18, { font: 's', color: on ? 'k' : 'l' }); text(q, have ? '놓음' : open ? `${I.cost}` : '', ox + 78, Y + 5, { font: 'b', align: 1, color: have ? (on ? 'm' : 'M') : g.dues >= I.cost ? (on ? 'r' : 'y') : on ? 'g' : 'l' });
  });
  const Y = y + 44 + 5 * 37; if (pages > 1) { btn('prev', ox - 84, Y, 40, 24, '앞', () => { page = (page + pages - 1) % pages; }); text(q, `${page + 1}/${pages}`, ox, Y + 6, { font: 'b', align: 0.5 }); btn('more', ox + 44, Y, 40, 24, '뒤', () => { page = (page + 1) % pages; }); }
  const I = GYM.ITEMS[sel2], can = I && !own(sel2) && I.open(save) && g.dues >= I.cost;
  if (can) btn('go', ox - 84, H - 40, 110, 34, `놓는다  ${I.cost}`, () => { const id = sel2; if (GYM.buy(save, id)) { store(); sfx.knock(); sfx.win(); go(() => { enterGym(); placed = { id, t: now + 0.15 }; }); } }, { main: true }); else { panel(q, ox - 84, H - 40, 110, 34, { fill: 'g', hi: 'G', lo: 'n' }); text(q, !I ? '고른다' : own(sel2) ? '놓았다' : !I.open(save) ? I.when : `${I.cost - g.dues} 모자라다`, ox - 29, H - 29, { font: 'b', align: 0.5, color: 'l' }); }
  btn('back', ox + 30, H - 40, 54, 34, '탁구장으로', toGym);
}

let tab = 'item'; const TABS = [['item', '물건'], ...Object.entries(GYM.DECOR).map(([k, d]) => [k, d.name]), ['wear', '옷']];
/** 꾸미기: 위에는 진짜 탁구장, 아래에는 고르는 판. 고른 것은 사기 전에 그 자리에 대 본다 */
/** 정찰 기지: 지금 단계와 다음에 무엇이 서는지. 자리가 차면 물건을 놓아야 관원이 더 온다 */
function baseStrip(Y) {
  const g = save.gym, lv = levelOf(g.mem), N = CAMP[lv + 1], cap = GYM.memCap(g), jam = N && g.mem >= cap, a = CAMP[lv].name, b = !N ? '다 자랐다. 지구에서 제일 수상하다' : jam ? '자리가 찼다. 물건 하나에 두 자리' : `${N.need - g.mem}명 더 오면 ${N.add}`;
  board(q, 4, Y, W - 8, 34, 'dark', { depth: 1 }); text(q, a, 11, Y + 4, { font: 'b', color: 'y' }); text(q, `관원 ${g.mem}/${cap}`, W - 11, Y + 5, { font: 's', align: 1 }); text(q, b, 11, Y + 18, { font: 's', color: jam ? 'O' : 'c' });
  const x = W - 11 - 5 * 9; for (let i = 0; i < 5; i++) rect(q, x + i * 9, Y + 22, 7, 4, i < lv ? 'M' : '#c3bcbd');
}
function decorScreen() {
  const g = save.gym, h = hall(), SH = 152, y0 = H - SH, item = tab === 'item'; sel2 ??= 'score'; if (item) trial = null; else trial ??= [tab, GYM.lookOf(g, tab)];
  const box_ = item ? at(sel2) : null, fy = item ? box_[1] + box_[3] / 2 : tab === 'light' ? oy + 128 : oy + h.TY + (tab === 'rug' ? 42 : 34); aim('decor', { y: fy + H / 2 - (30 + y0) / 2 }, 6, {}); cam.low = SH; if (!camOn()) cam.cut({ y: fy + H / 2 - (30 + y0) / 2 });
  if (TOON.on) LOBBY.scene(tab); else gymBack({}); if (item && !seenItem(sel2) && GYM.ITEMS[sel2].open(save)) { stage(); q.globalAlpha = 0.55 + Math.sin(now * 5) * 0.2; prop(q, sel2, box_[0] + box_[2] / 2, box_[1] + box_[3]); q.globalAlpha = 1; }
  front(); const pickItem = (id) => { tab = 'item'; trial = null; sel2 = id; if (!own(id) && GYM.ITEMS[id].open(save)) { g.want = id; store(); } };
  if (item) { const [X, Y] = at2(box_[0] - 3, box_[1] - 3), w = box_[2] + 6, b = box_[3] + 6, o = now % 0.9 < 0.5 ? 0 : 1; for (const [a, c, sx, sy] of [[-o, -o, 1, 1], [w + o, -o, -1, 1], [-o, b + o, 1, -1], [w + o, b + o, -1, -1]]) for (const [l, t, col_] of [[7, 3, '#1b1220'], [6, 1, '#ffd65a']]) { const k = (l - 6); q.fillStyle = col_; q.fillRect(Math.min(X + a - sx * k, X + a + sx * l), Y + c + (sy > 0 ? -k : k - t), l + k, t); q.fillRect(X + a + (sx > 0 ? -k : k - t), Math.min(Y + c - sy * k, Y + c + sy * l), t, l + k); } }
  for (const id of GYM.ITEM_IDS) if (GYM.ITEMS[id].open(save)) { const [x, y, w, b] = at(id), [X, Y] = at2(x, y); if (Y + b / 2 < y0 && Y > 20) buttons.push({ id: `o_${id}`, x: X, y: Y, w, h: b, go: () => pickItem(id) }); }
  { const Y = lobbyY(), s = '탁구장 꾸미기', D = `${g.dues}`, w = 23 + textW(D, 'b'); board(q, 4, Y, textW(s, 'b') + 14, 19, 'dark', { depth: 1 }); text(q, s, 11, Y + 4, { font: 'b', color: 'y' }); board(q, W - 4 - w, Y, w, 19, 'dark', { depth: 1 }); uiIcon(q, 'coin', W - 4 - w + 9, Y + 9); text(q, D, W - w + 14, Y + 4, { font: 'b', color: 'y' }); }
  if (FULL) baseStrip(lobbyY() + 22);
  rect(q, 0, y0 - 1, W, SH + 1, '#1b1220'); rect(q, 0, y0, W, SH, '#10132a'); rect(q, 0, y0, W, 0.5, '#e0a53c');
  const tw = (W - 4) / TABS.length; TABS.forEach(([id, name], i) => { const on = tab === id, x = Math.round(2 + i * tw), w = Math.round(2 + (i + 1) * tw) - x - 1; buttons.push({ id: `t_${id}`, x, y: y0 + 2, w, h: 22, go: () => { if (id === 'wear') { peek = null; rack = 'bat'; go('shelf'); return; } tab = id; trial = id === 'item' ? null : [id, GYM.lookOf(g, id)]; } }); board(q, x, y0 + 3, w, 20, on ? 'red' : 'dark', { depth: 1, plain: true }); text(q, name, x + w / 2, y0 + 7, { font: 'b', align: 0.5, color: on ? 'c' : 'l' }); });
  const cw = Math.floor((W - 6) / 5), cx = Math.round((W - cw * 5) / 2), cell = (i, id, on, bh, run) => { const x = cx + (i % 5) * cw, y = y0 + 27 + Math.floor(i / 5) * 33; buttons.push({ id, x, y, w: cw, h: bh, go: run }); board(q, x + 1, y, cw - 2, bh, on ? 'card' : 'dark', { depth: 1, plain: true }); if (on) for (const [a, b, c, d] of [[1, 0, cw - 2, 1], [1, bh - 2, cw - 2, 1], [1, 0, 1, bh - 1], [cw - 2, 0, 1, bh - 1]]) rect(q, x + a, y + b, c, d, '#ffd65a'); return [x + cw / 2, y]; };
  const tick = (x, y) => { rect(q, x - 5, y - 5, 10, 10, '#1b1220'); rect(q, x - 4, y - 4, 8, 8, '#3f9a5a'); for (const [a, b] of [[-3, 0], [-2, 1], [-1, 2], [0, 1], [1, 0], [2, -1]]) rect(q, x + a, y + b - 1, 1, 2, 'c'); }, Y = y0 + 95; let name, note, state, color = 'y', act;
  if (item) {
    GYM.ITEM_IDS.forEach((id, i) => { const I = GYM.ITEMS[id], open = I.open(save), [x, y] = cell(i, `c_${id}`, sel2 === id, 32, () => pickItem(id)); if (!open) { uiIcon(q, 'lock', x, y + 15); return; } const [pw, ph] = propSize(id), k = Math.min(1, 26 / pw, 24 / ph); q.globalAlpha = own(id) && !seenItem(id) ? 0.4 : 1; prop(q, id, x, y + 15 + ph * k / 2, k); q.globalAlpha = 1; if (seenItem(id)) tick(x + cw / 2 - 7, y + 7); });
    const id = sel2, I = GYM.ITEMS[id], open = I.open(save); name = open ? I.name : '아직 모르는 물건'; note = open ? I.say : `${I.when} 놓을 수 있다`;
    if (own(id)) { state = seenItem(id) ? '놓음' : '치워 둠'; color = 'M'; act = [seenItem(id) ? '치운다' : '다시 놓는다', () => { GYM.stow(save, id); if (seenItem(id)) { placed = { id, t: now }; sfx.bounce(); } store(); }, !seenItem(id)]; }
    else if (open) { state = `${I.cost}`; act = g.dues >= I.cost ? ['놓는다', () => { if (GYM.buy(save, id)) { store(); sfx.knock(); sfx.win(); placed = { id, t: now }; } }, true] : null; if (!act) note = `${I.say}. ${I.cost - g.dues} 더 필요하다`; }
  } else {
    const D = GYM.DECOR[tab].list, cur = GYM.lookOf(g, tab), id = trial[1], d = D[id], have = GYM.hasLook(g, tab, id);
    Object.keys(D).forEach((k, i) => { const got = GYM.hasLook(g, tab, k), [x, y] = cell(i, `c_${k}`, id === k, 60, () => { trial = [tab, k]; }); swatch(q, Math.round(x) - 15, y + 7, tab, k); text(q, got ? (cur === k ? '사용' : '있음') : `${D[k].cost}`, x, y + 40, { font: got ? 's' : 'b', align: 0.5, color: got ? (cur === k ? 'M' : 'c') : g.dues >= D[k].cost ? 'y' : 'l' }); if (cur === k) tick(x + cw / 2 - 7, y + 7); });
    name = d.name; note = have ? '언제든 바꿀 수 있다' : g.dues >= d.cost ? '한 번 사면 언제든 바꿀 수 있다' : `${d.cost - g.dues} 더 필요하다`; state = have ? (cur === id ? '쓰는 중' : '있음') : `${d.cost}`; if (have) color = 'M';
    if (cur !== id && (have || g.dues >= d.cost)) act = [have ? '바꾼다' : '사서 바꾼다', () => { if (GYM.dress(save, tab, id)) { store(); sfx.win(); } }, true];
  }
  text(q, name, 8, Y, { font: 'b' }); text(q, state ?? '', W - 8, Y, { font: 'b', align: 1, color }); text(q, note, 8, Y + 13, { font: 's', color: 'l' });
  if (act) btn('go', 6, H - 33, W - 74, 28, act[0], act[1], { main: act[2] }); else { board(q, 6, H - 33, W - 74, 28, 'dark', { depth: 1, plain: true }); text(q, state === '쓰는 중' ? '지금 쓰는 중' : state ? '회비가 모자라다' : '아직 잠겨 있다', 6 + (W - 74) / 2, H - 25, { font: 'b', align: 0.5, color: 'l' }); }
  btn('back', W - 64, H - 33, 58, 28, '다 됐다', toGym);
}

// ── 안내 ─────────────────────────────────────────────
/** 길: 세계 챔피언까지 일곱 단계. 지금 단계를 누르면 그리로 간다 */
function guideScreen() {
  room('room', alley); dimmer(); const y = Math.max(4, oy - 10), at_ = FLOW.stepOf(save), king = FLOW.kingOpen(save), n = FLOW.ROAD.length + (king ? 1 : 0), top = y + 34, step = Math.min(38, Math.floor((H - 44 - top) / n)), tight = step < 32;
  gold('세계 챔피언까지', ox - 84, y + 2, 2); text(q, at_ < FLOW.ROAD.length ? `${at_ + 1}/7` : '챔피언', ox + 84, y + 12, { font: 'b', align: 1, color: 'y' });
  const lx = ox - 76, mid = (i) => top + i * step + (step - 2) / 2; rect(q, lx - 0.5, mid(0), 1, mid(FLOW.ROAD.length - 1) - mid(0), '#4b547c'); if (at_ > 0) rect(q, lx - 0.5, mid(0), 1, mid(Math.min(at_, FLOW.ROAD.length - 1)) - mid(0), '#e0b04a');
  const open = (R) => { if (R.kind === 'ladder') go('ladder'); else if (R.kind === 'league') go(leagueOpenScreen); else go('night'); };
  [...FLOW.ROAD, ...(king ? [{ id: 'king', kind: 'king', name: '챔피언 방어전', why: `최고 ${save.king}명`, win: '' }] : [])].forEach((R, i) => {
    const Y = top + i * step, h = step - 2, extra = R.kind === 'king', done = !extra && R.done(save), on = !extra && i === at_, can = extra || on || done && R.kind !== 'night' || R.kind === 'league' && FLOW.leagueOpen(save), sub = extra || on ? R.why : done ? R.win : R.lock, c = mid(i);
    buttons.push({ id: `g_${R.id}`, x: ox - 86, y: Y, w: 172, h, go: () => { if (!can) { toast = { s: done ? '이미 우승했다' : R.lock, t: now }; sfx.whiff(); return; } if (extra) go('king'); else open(R); } });
    if (on) board(q, ox - 64, Y, 150, h, 'red'); else if (done || extra) board(q, ox - 64, Y, 150, h, 'card', { plain: true });
    if (!extra) { const r = on ? 5 : 4; rect(q, lx - r, c - r, r * 2, r * 2, '#0d0a14'); rect(q, lx - r + 1, c - r + 1, r * 2 - 2, r * 2 - 2, done ? '#e0b04a' : on ? (now % 1 < 0.6 ? 'c' : 'l') : '#3d456b'); }
    const T = Y + (tight ? 1 : Math.round((h - 26) / 2)); text(q, R.name, ox - 56, T, { font: 'b', color: on || done || extra ? 'c' : 'l' }); if (R.peg) racketMini(ox + 74, c, R.stage, done);
    text(q, sub, ox - 56, T + (tight ? 12 : 14), { font: 's', color: on ? '#ffe3b0' : done || extra ? 'l' : '#959dc2' });
  });
  btn('back', ox - 50, H - 38, 100, 32, '탁구장으로', toGym); if (toast && now - toast.t < 2) { const tw = textW(toast.s, 's') + 12; plate(ox - tw / 2, H - 58, tw, 16); text(q, toast.s, ox, H - 55, { font: 's', align: 0.5 }); }
}
/** 다섯 부 가운데 지금 어디인가 */
function divBar(y) {
  if (!save.career?.season) return;
  const C = save.career, at_ = C ? C.div : 0, L = ['구', '시', '전국', '아시아', '세계'], ws = L.map((l) => textW(l, 's') + 13), w = ws.reduce((a, b) => a + b, 0) + 6; let x = Math.round(ox - w / 2); board(q, x, y, w, 16, 'dark', { plain: true }); buttons.push({ id: 'road', x: x - 2, y: y - 5, w: w + 4, h: 24, go: () => go('path') }); x += 8;
  L.forEach((l, i) => { const on = i === at_; if (on) board(q, x - 4, y + 1, ws[i] - 5, 14, 'red', { plain: true }); text(q, l, x, y + 3, { font: 's', color: on ? 'c' : i < at_ ? 'y' : '#8c95bd' }); if (i < 4) for (let j = 0; j < 3; j++) rect(q, x + ws[i] - 9 + j, y + 6 + j, 1, 5 - j * 2, i < at_ ? 'y' : '#5d668f'); x += ws[i]; });
}
/** 그 대회에서 걸리는 라켓 */
function racketMini(x, y, stage, on) { racketIcon(x, y - 3, PEG[NIGHTS[stage].guest], on, ART.on ? 0.6 : 1); }
/** 로비의 길: 일곱 칸과 챔피언. 누르면 길 화면 */
function roadBar(y) {
  if (FULL) { divBar(y); return; }
  const at_ = FLOW.stepOf(save), n = FLOW.ROAD.length, s = FLOW.roadLine(save), sw = textW(s, 's'), w = n * 9 + 12 + 8 + sw + 12, x = Math.max(ox - 82, 4); board(q, x, y, w, 16, 'dark', { plain: true }); buttons.push({ id: 'road', x: x - 2, y: y - 5, w: w + 4, h: 24, go: () => go('guide') });
  for (let i = 0; i < n; i++) { const X = x + 7 + i * 9, on = i === at_; rect(q, X, y + 5, 7, 6, i < at_ ? '#e0b04a' : on ? (now % 1 < 0.6 ? 'c' : '#8c95bd') : '#4b547c'); }
  const X = x + 7 + n * 9 + 5, full = at_ >= n; for (let j = -4; j <= 4; j += 0.5) { const a = 4 - Math.abs(j); q.fillStyle = '#e0b04a'; if (full) q.fillRect(X - a, y + 8 + j, a * 2 + 0.5, 0.5); else { q.fillRect(X - a, y + 8 + j, 0.5, 0.5); q.fillRect(X + a, y + 8 + j, 0.5, 0.5); } }
  text(q, s, X + 11, y + 3, { font: 's', color: 'c' });
}

// ── 시작 화면, 설정 ──────────────────────────────────
// ── 로비: 탁구장 위에 얹는 위쪽 띠(목표와 재화)와 아래 메뉴 ─────────
const lobby = () => !!save.gym && lit();
/** 꾸미기를 연다. id: 처음에 고를 물건 */
function openLedger(id = GYM.goal(save)) { sel2 = id; page = Math.floor(Math.max(0, GYM.ITEM_IDS.indexOf(id)) / 5); tab = 'item'; trial = null; go(ART.on ? 'decor' : 'ledger'); }
const lobbyY = () => Math.max(2, Math.min(28, oy - 19));
let shownDues = null;
/** 새 소식 점 */
function dot(x, y) { if (TOON.flat) { TN.FL.oval(q, x, y, 3, 3, TN.INK); TN.FL.oval(q, x, y, 2.5, 2.5, TN.CORAL); return; } if (TOON.on) { q.fillStyle = TN.INK; q.beginPath(); q.arc(x, y, 3.4, 0, 7); q.fill(); q.fillStyle = TN.CORAL; q.beginPath(); q.arc(x, y, 2.6, 0, 7); q.fill(); return; } const b = now % 1.6 < 0.12 ? 1 : 0; for (const [a, c, w, h, k] of [[-3, -2, 7, 5, 'k'], [-2, -3, 5, 7, 'k'], [-2, -1, 5, 3, 'r'], [-1, -2, 3, 5, 'r'], [-1, -1, 1, 1, 'c']]) rect(q, x + a, y + c - b, w, h, k); }
function pill(id, x, w, icon, label, run, color = 'c') { const y = lobbyY(); buttons.push({ id, x: x - 1, y: y - 2, w: w + 2, h: 24, go: run }); if (ART.on) board(q, x, y, w, 19, 'dark', { depth: 1, down: ptr.btn?.id === id }); else plate(x, y + 1, w, 17); icon(x + 9, y + 9); text(q, label, x + 18, y + 4, { font: 'b', color }); }
const MENU = {
  road: { name: '길', open: () => true, go: () => go('guide'), icon: (x, y) => { for (const [a, b, w, h, c] of [[-5, -7, 11, 8, 'k'], [-8, -6, 17, 5, 'k'], [-7, -5, 15, 3, 'o'], [-5, -4, 11, 1, 'k'], [-4, -6, 9, 6, 'y'], [-3, 0, 7, 2, 'k'], [-2, 0, 5, 1, 'y'], [-1, 1, 3, 3, 'o'], [-4, 3, 9, 4, 'k'], [-3, 4, 7, 2, 'o'], [-3, -5, 1, 4, 'c']]) rect(q, x + a, y + b, w, h, c); } },
  note: { name: '기술', lock: '사람 공을 받아 봐야 적는다', open: () => FLOW.THINGS.note(save), go: () => go('note'), icon: (x, y) => { rect(q, x - 6, y - 6, 12, 13, 'k'); rect(q, x - 5, y - 5, 10, 11, 'q'); rect(q, x - 3, y - 5, 1, 11, 'R'); rect(q, x - 1, y - 3, 5, 4, 'c'); } },
  ledger: { name: '꾸미기', lock: '구경꾼이 생겨야 회비가 든다', open: () => save.seen.includes('dues'), go: () => openLedger(), icon: (x, y) => { rect(q, x - 7, y - 5, 14, 11, 'k'); rect(q, x - 6, y - 4, 12, 9, 'o'); rect(q, x - 6, y - 4, 12, 1, 's'); coin(x, y); } },
};
if (FULL) { delete MENU.road; MENU.note = { ...MENU.note, name: '수첩', lock: '오순자와 치고 나서 쓴다', open: () => Object.keys(save.career?.book ?? {}).length > 0, go: () => go('book') }; }
let toast = null;
/** 로비의 큰 단추 자리 */
const nextY = () => H - (ART.on ? 79 : 63);
function lobbyBar() {
  const g = save.gym, y = lobbyY(), n = GYM.news(save); n.road = n.ladder; shownDues ??= g.dues; if (shownDues !== g.dues) { const d = g.dues - shownDues, s = Math.max(1, Math.ceil(Math.abs(d) * 0.09)); shownDues = Math.abs(d) <= s ? g.dues : shownDues + Math.sign(d) * s; }
  if (n.ledger && g.told !== GYM.goal(save)) { g.told = GYM.goal(save); store(); toast = { s: `회비로 ${GYM.ITEMS[g.told].name} 놓을 수 있다`, t: now, len: 3.2 }; }
  // 위: 벽에 걸 라켓 여섯 자루(목표), 사인볼, 회비
  const hung = 1 + save.hung.length; let x = 4;
  if (FULL) { const s = W < 190 ? FLOW.roadLine(save).replace('리그 ', '') : FLOW.roadLine(save), w = 25 + textW(s, 'b'); pill('goalR', x, w, (X, Y) => uiIcon(q, 'ladder', X, Y), s, () => go(() => (save.career.phase === 'cup' ? SEASON.open('cup') : SEASON.open('table')))); x += w + 2; } else pill('goalR', x, ART.on ? 44 : 41, (X, Y) => { if (ART.on) { uiIcon(q, 'bat', X, Y); return; } rect(q, X - 4, Y - 6, 8, 9, 'k'); rect(q, X - 3, Y - 5, 6, 7, 'r'); rect(q, X - 2, Y - 5, 2, 2, 'O'); rect(q, X - 1, Y + 2, 3, 5, 'k'); rect(q, X, Y + 2, 1, 4, 'o'); }, `${hung}/6`, () => go('guide'), hung === 6 ? 'y' : 'c'); x += ART.on ? 46 : 44;
  if (save.balls.length) { pill('ballsR', x, ART.on ? 49 : 47, (X, Y) => (ART.on ? uiIcon(q, 'ball', X, Y) : ballIcon(X, Y, true)), `${save.balls.length}/10`, () => { peek = null; go('shelf'); }); x += ART.on ? 51 : 50; }
  if (MENU.ledger.open()) { const s = `${shownDues}`; pill('duesR', x, 23 + textW(s, 'b'), (X, Y) => (ART.on ? uiIcon(q, 'coin', X, Y - (shownDues !== g.dues ? Math.floor(now * 14) % 2 : 0)) : coin(X, Y - (shownDues !== g.dues ? Math.floor(now * 14) % 2 : 0))), s, MENU.ledger.go, 'y'); }
  // 아래: 고정 메뉴. 새 화면은 리그까지 다섯 칸, 예전 화면은 네 칸
  if (ART.on) {
    const cells = Object.keys(MENU).length, w = W / cells, Y = H - 38; rect(q, 0, Y - 1, W, 40, '#1b1220'); rect(q, 0, Y, W, 39, '#10132a'); rect(q, 0, Y, W, 0.5, '#e0a53c'); Object.entries(MENU).forEach(([id, M], i) => {
      const X = i * w, ok = M.open(), d = ptr.btn?.id === `m_${id}` ? 1 : 0; buttons.push({ id: `m_${id}`, x: X, y: Y, w, h: 38, go: () => { if (ok) M.go(); else { toast = { s: M.lock, t: now }; sfx.whiff(); } } }); const L = Math.round(X + 2 - (i > 0)), R = Math.round(X + w - 1 - (i === cells - 1)); board(q, L, Y + 2, R - L, 35, 'dark', { down: !!d, depth: 2, quiet: true });
      uiIcon(q, ok ? { road: 'ladder' }[id] ?? id : 'lock', X + w / 2, Y + 12 + d, 1); text(q, M.name, X + w / 2, Y + 22 + d, { font: 's', align: 0.5, color: ok ? 'c' : 's' }); if (ok && n[id]) dot(X + w / 2 + 9, Y + 7);
    });
  } else {
  const w = Math.floor((W - 8) / 3), Y = H - 27; Object.entries(MENU).forEach(([id, M], i) => {
    const X = 4 + i * w, ok = M.open(), d = ptr.btn?.id === `m_${id}` ? 1 : 0; buttons.push({ id: `m_${id}`, x: X, y: Y - 2, w, h: 28, go: () => { if (ok) M.go(); else { toast = { s: M.lock, t: now }; sfx.whiff(); } } }); panel(q, X + 1, Y + d, w - 2, 25, { fill: 'N', hi: 'G', lo: 'n', depth: 1 });
    if (ok) M.icon(X + 11, Y + 12 + d); else { rect(q, X + 7, Y + 7, 8, 6, 'l'); rect(q, X + 9, Y + 9, 4, 4, 'n'); rect(q, X + 6, Y + 11, 10, 8, 'k'); rect(q, X + 7, Y + 12, 8, 6, 'l'); rect(q, X + 10, Y + 14, 2, 2, 'k'); }
    text(q, M.name, X + w / 2 + 9, Y + 8 + d, { font: 's', align: 0.5, color: ok ? 'c' : 'G' }); if (ok && n[id]) dot(X + w - 5, Y + 2);
  });
  }
  if (toast && now - toast.t < (toast.len ?? 2)) { const tw = textW(toast.s, 's') + 12; const Y = nextY() - (ART.on && lobby() ? 39 : 18); plate(ox - tw / 2, Y, tw, 16); text(q, toast.s, ox, Y + 3, { font: 's', align: 0.5 }); }
}
function gear() {
  const x = W - 24, y = lobby() && screen === 'gym' ? lobbyY() : Math.max(4, oy - 6); buttons.push({ id: 'gear', x: x - 4, y: y - 4, w: 28, h: 28, go: () => { setup = 1; } }); panel(q, x, y, 20, 19, { fill: 'N', hi: 'G', lo: 'n' });
  if (ART.on) { board(q, x, y, 20, 20, 'dark', { depth: 1, down: ptr.btn?.id === 'gear' }); uiIcon(q, 'gear', x + 10, y + 10); return; } const X = x + 10, Y = y + 8; for (const [a, b, w, h] of [[-1, -6, 3, 13], [-6, -1, 13, 3], [-4, -4, 3, 3], [2, -4, 3, 3], [-4, 2, 3, 3], [2, 2, 3, 3], [-3, -3, 7, 7]]) rect(q, X + a, Y + b, w, h, 'c'); rect(q, X - 1, Y - 1, 3, 3, 'n');
}
function setupPanel() {
  buttons = []; dimmer(); const n = (hd ? 1 : 0) + (HANDY ? 1 : 0), y = oy + 78 - n * 18; if (TOON.on) { front(); q.fillStyle = TOON.flat ? 'rgba(226,223,219,.8)' : 'rgba(8,16,34,.72)'; q.fillRect(0, 0, W, H); } if (setup === 3) return creditsPanel(); panel(q, ox - 72, y, 144, 172 + n * 35, { fill: 'n', hi: 'g', lo: 'k' }); text(q, '설정', ox, y + 8, { font: 'b', align: 0.5, color: 'y' });
  const row = (id, i, label, run, o) => btn(id, ox - 62, y + 28 + i * 35, 124, 29, label, run, o), o = save.opt;
  row('snd', 0, `소리 ${o.snd ? '켬' : '끔'}`, () => { o.snd = !o.snd; setSound(o.snd); store(); }); row('vib', 1, `진동 ${o.vib ? '켬' : '끔'}`, () => { o.vib = !o.vib; buzz(30); store(); });
  if (hd) row('cam', 2, `카메라 ${camOn() ? '켬' : '끔'}`, () => { o.cam = !camOn(); store(); });
  if (HANDY) row('pace', 1 + n, `공 빠르기 ${PACES[paceNow()][0]}`, () => { o.pace = (paceNow() + 1) % 3; store(); });
  row('reset', 2 + n, setup === 2 ? '정말? 한 번 더' : '처음부터', () => { if (setup === 1) { setup = 2; return; } setup = 0; go(() => { for (const k of Object.keys(save)) delete save[k]; Object.assign(save, FLOW.fresh(), FULL ? FLOW.newCareerSave(null) : {}, { opt: o }); if (FULL) { save.gym = GYM.newGym(save); PZ.backfill(save); } store(); scene = null; run = null; pick = null; screen = 'title'; m = null; }); }, setup === 2 ? { skin: { fill: 'r', hi: 'O', lo: 'R' } } : {});
  if (TOON.on) { btn('credits', ox - 62, y + 28 + (3 + n) * 35, 58, 29, '만든 이', () => { setup = 3; }); btn('close', ox + 2, y + 28 + (3 + n) * 35, 60, 29, '닫는다', () => { setup = 0; }, { main: true }); return; }
  row('close', 3 + n, '닫는다', () => { setup = 0; }, { main: true });
}
/** 남의 것을 쓴 표시. 아이콘은 CC BY 3.0 이라 꼭 있어야 한다. 전문은 cel/CREDITS.md */
const CREDITS = [['아이콘', 'game-icons.net (CC BY 3.0)', 'Delapouite, Lorc, Skoll', 'creativecommons.org/licenses/by/3.0', '크기와 색을 바꿔 썼다'], ['글꼴 (OFL 1.1)', '도현체, 고딕 A1, 갈무리', '모나12'], ['소리 (CC0)', '박수, 책장, 분필, 나무 소리'], ['그림 (CC0)', 'Kenney 입자, Tiny Treats 오리']];
function creditsPanel() {
  const lines = CREDITS.flat().length, h = 24 + lines * 14 + CREDITS.length * 8 + 40, y = Math.round((H - h) / 2); panel(q, ox - 86, y, 172, h, { fill: 'n', hi: 'g', lo: 'k' }); text(q, '만든 이', ox, y + 8, { font: 'b', align: 0.5, color: 'y' }); let Y = y + 28;
  for (const [t, ...L] of CREDITS) { text(q, t, ox - 76, Y, { font: 'b' }); Y += 14; for (const s of L) { text(q, s, ox - 76, Y, { font: 's', color: 'l' }); Y += 14; } Y += 8; }
  btn('close', ox - 62, y + h - 38, 124, 29, '닫는다', () => { setup = 1; }, { main: true });
}
function title() {
  if (TOON.on) { trial = null; aim('title', { z: 1.03 + Math.sin(now * 0.3) * 0.012 }, 1.2, { z: 1.2, x: ox, y: oy + 60 }); const old = save.tut || Object.keys(save.wins).length > 0; LOBBY.title(old ? `${save.career ? `${yearOf(save.career)}년차 · ` : ''}${FLOW.roadLine(save)}` : null, () => (save.tut ? toGym() : go(() => runTask(FLOW.nextTask(save))))); return; }
  trial = null; aim('title', { z: 1.09 + Math.sin(now * 0.22) * 0.04, y: oy + (ART.on ? 196 : 168) + Math.sin(now * 0.17) * 6, t: Math.sin(now * 0.31) * 6 }, 1.2, { z: 1.3, x: ox, y: oy + 60 });
  gymBack({ bare: true }); veil(lit() ? 'title' : 'off'); front(); const y = Math.max(26, oy + 18), old = save.tut || Object.keys(save.wins).length > 0;
  if (hd) { const g = q.createLinearGradient(0, y - 34, 0, y + 96); g.addColorStop(0, 'rgba(8,8,18,0)'); g.addColorStop(0.3, 'rgba(8,8,18,.72)'); g.addColorStop(0.7, 'rgba(8,8,18,.72)'); g.addColorStop(1, 'rgba(8,8,18,0)'); q.fillStyle = g; q.fillRect(0, y - 34, W, 130); } else if (lit()) { rect(q, 0, y - 12, W, 78, 'k'); rect(q, 0, y - 11, W, 1, 'r'); rect(q, 0, y + 64, W, 1, 'r'); }
  gold('탁구로', ox, y - 4, 2, 0.5); gold('지구 정복', ox, y + 20, 3, 0.5); text(q, '십 년째, 벽하고만.', ox, y + (ART.on ? 60 : 50), { font: 'b', align: 0.5, line: 'k', color: 'c' });
  if (old) { const s = `${FLOW.roadLine(save)}`, w = textW(s, 's') + 16; plate(ox - w / 2, H - 92, w, 16); text(q, s, ox, H - 89, { font: 's', align: 0.5, color: 'y' }); }
  btn('go', ox - 70, H - 70, 140, 36, old ? '이어 친다' : '시작한다', () => (save.tut ? toGym() : go(() => runTask(FLOW.nextTask(save)))), { main: true }); gear();
}

// ── 인트로: 벽만 치던 십 년, 다섯 그림 30초 ────────────────────
function introTick(dt) {
  const c = introC, b = c.t, P = FLOW.introOf(save)[c.i], pic = P.pic ?? c.i; c.t += dt; const at = (t) => b < t && c.t >= t;
  if (pic === 0) for (const t of [0.6, 2.1, 3.6]) if (at(t)) { c.n += 1; sfx.hit(0, 0); } if (pic === 1 && (at(0.5) || at(0.8))) sfx.lamp(); if (pic === 3) for (const t of [0.5, 0.8, 1.1, 1.4, 1.7]) if (at(t)) sfx.ui(); if (pic === 4 && at(2.8)) sfx.hit(1);
  if (c.t >= P.len) introNext();
}
/** 인트로의 대화: 오순자가 걸어 들어온 뒤부터 한 줄씩 */
const talk0 = (P) => (P.head ? 2.6 : 0.4), talkAt = (P, t) => Math.min(P.say.length - 1, Math.floor((t - talk0(P)) / FLOW.TALK));
function introNext() { const P = FLOW.introOf(save)[introC.i]; if (P.comic) { const at = COMIC.tapTo(P.comic, introC.t); if (at < Infinity) { introC.t = at; sfx.page(); return; } } else if (P.pic === 1) { const n = talkAt(P, introC.t) + 1; if (n < P.say.length) { introC.t = talk0(P) + n * FLOW.TALK; sfx.ui(); return; } }
  if (introC.i + 1 < FLOW.introOf(save).length) introC = { i: introC.i + 1, t: 0, n: introC.n }; else if (!wipe) go(introEnd); }
function introScreen() {
  const { t } = introC, P = FLOW.introOf(save)[introC.i], i = P.pic ?? introC.i, say = P.say.map((l) => l[1]), scout = P.pic != null, tapOn = () => { buttons.push({ id: 'tap', x: 0, y: 0, w: W, h: H, go: introNext }); btn('skip', W - 52, i === 'c' ? H - 34 : 12, 48, 28, '넘기기', () => go(introEnd)); };
  if (i === 'r') { reportScreen(say, t, { head: P.head }); tapOn(); return; } if (i === 'c') { comicPage(P.comic, t); tapOn(); return; }
  const last_ = i === 4, walk = scout && !P.head ? 1 : Math.min(1, Math.max(0, (t - 1.1) / 1.5)), sx = i === 1 ? ox + 100 - (ART.on ? 38 : 64) * walk : ox + (ART.on ? 62 : 36), sy = oy + 190;
  aim(`i${i === 3 ? 2 : i}`, [{ z: 1.12 + t * 0.045, x: ox - 40, y: oy + 132 }, { z: 1.1 + walk * 0.04, x: ox + 18 - walk * 18, y: oy + 156 }, {}, {}, { z: 1.14 + Math.min(0.2, t * 0.04), x: ox - 6, y: oy + 152 }][i], 2.6, [{ z: 1.1, x: ox - 30, y: oy + 150 }, { z: 1.02, x: ox + 20, y: oy + 160 }, { z: 1.16, x: ox, y: oy + 130 }, null, { z: 1.12, x: ox - 30, y: oy + 156 }][i]);
  if (i === 2 || i === 3) { lookUp(i === 3 ? 1 : Math.min(1, t / 1.1)); bigPegs(oy + 120, i === 3 ? Math.floor((t - 0.5) / 0.3) : -1); veil('half'); } else {
    room('room', alley); dents(); pegs(oy + 92); door(null, false); gymTable(false);
    if (i === 0) { wallMinku(ox - 56, t + 0.9); veil('off'); } else {
      const up = last_ && t > 2.4; shadow(ox - 56, oy + 181, 32); drawFigure(q, heroKey(), last_ ? 'again' : 'idle', last_ ? (up ? 3 : Math.min(2, Math.floor(t * 2))) : Math.floor(t * 2) % 2, ox - 56, oy + 182);
      if (last_ || t > 1.1 || walk === 1) { shadow(sx, sy - 1); drawFigure(q, 'sunja', last_ ? 'ready' : walk < 1 ? 'step' : 'idle', i === 1 && walk < 1 ? Math.floor(t * 9) % 4 : Math.floor(t * 1.8) % 2, sx, sy, { flip: true, face: last_ ? 'happy' : null }); }
      if (i === 1 && (!scout || P.head) && (t < 0.5 || (t > 0.62 && t < 0.8))) veil('off');
    }
  }
  front(); if (i === 0) { const n = String(9998 + Math.min(2, Math.max(0, introC.n - 1))), last = introC.n >= 3; text(q, n, ox, Math.max(44, oy + 24), { font: 'b', k: 3, align: 0.5, line: 'k', color: last ? 'y' : 'c' }); if (t > (scout ? 0.5 : 1.2)) { const l = say[1] && t > 3.8 ? say[1] : say[0], w = textW(l, 'b') + 20; plate(ox - w / 2, H - 78, w, 20); text(q, l, ox, H - 74, { font: 'b', align: 0.5 }); } }
  if (i === 1 && scout) { const n = talkAt(P, t); if (n >= 0) { const me = P.say[n][0] === 'minku'; balloon(say[n], me ? ox - 56 : sx, me ? oy + 112 : sy - 60); } else if (P.head && t > 0.9) { const w = textW(P.head, 'b') + 20; plate(ox - w / 2, H - 78, w, 20); text(q, P.head, ox, H - 74, { font: 'b', align: 0.5 }); } } else if (i === 1 && walk >= 1) { balloon(say.slice(0, !scout && t > 4.5 ? 2 : 1), sx, sy - 60); } if (i === 2 && t > 1.4) balloon(say.slice(0, t > 3.4 ? 2 : 1), ox + 40, oy + 210); if (i === 3 && t > 0.4) balloon(say.slice(0, t > 3.2 ? 2 : 1), ox + 40, oy + 210); if (i === 3) { front(); ['구', '시', '전국', '아시아', '세계'].forEach((l, j) => { if (t > 0.5 + j * 0.3) text(q, l, ox + (j - 1.5) * (ART.on ? 27 : 30), oy + 152, { font: 's', align: 0.5, color: j === 4 ? 'y' : 'c', line: 'k' }); }); } if (last_) { if (t > 0.4) balloon(say[0], sx, sy - 60); if (t > 2.8) balloon(say[1], ox - 56, oy + (scout ? 116 : 126)); }
  front(); rect(q, 0, 0, W, 10, 'k'); rect(q, 0, H - 30, W, 30, 'k'); tapOn();
}
function drawWipe() { if (!wipe) return; const k = wipe.to ? Math.min(1, wipe.t / WIPE) : Math.max(0, 2 - wipe.t / WIPE), n = 8, h = Math.ceil(H / n), w = Math.ceil(W * k); for (let i = 0; i < n; i++) rect(q, (i % 2) === (wipe.to ? 0 : 1) ? 0 : W - w, i * h, w, h, 'k'); }

/** 벽 연습: 가르쳐 주는 사람이 옆에 서서 말풍선으로 말한다 */
function coach(s) {
  stage(); const x = ox + 70, fy = oy + 182, done = !!drill.done; shadow(x, fy - 1); drawFigure(q, s.who, 'idle', Math.floor(now * 1.8) % 2, x, fy, { flip: true, face: done ? 'happy' : null }); balloon(done ? PRAISE[drill.name] : s.say, x, s.target && !done ? oy + 92 : fy - 60);
  for (let i = 0; i < s.need; i++) { const X = ox - s.need * 9 + i * 18, on = i < drill.n || done; if (on || TOON.on) ballIcon(X + 9, oy + 32, on, 1.5); else { rect(q, X + 3, oy + 26, 13, 13, 'k'); rect(q, X + 5, oy + 28, 9, 9, 'n'); } }
  if (s.thumb && !done && drill.n === 0) thumb(s.thumb);
}
/** 엄지 그림: 밀기, 떼면서 튕기기 */
function thumb(k) {
  const c = now % 1.5 / 1.5, y0 = H - 26, cx = ox - 50; let x = cx, y = y0, press = true; if (k === 'drag') x += Math.round(Math.sin(c * 6.283) * 20); else { const f = Math.max(0, (c - 0.5) / 0.22); press = f < 1; const d = Math.round(Math.min(1, f) * 30); if (k === 'side') x += d; else y += k === 'down' ? Math.round(d * 0.5) : -d; if (k === 'down') y -= 14; }
  if (k === 'drag') for (const e of [-1, 1]) for (let j = -4; j <= 4; j++) { const w = 5 - Math.abs(j); rect(q, cx + e * 34 - (e < 0 ? w : 0), y + j, w, 1, 'y'); }
  if (TOON.on) { TN.thumb(q, x, y, press); return; }
  if (press) for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283; rect(q, x + Math.cos(a) * 11, y - 4 + Math.sin(a) * 11, 1, 1, 'y'); }
  rect(q, x - 6, y - 8, 13, 22, 'k'); rect(q, x - 5, y - 10, 11, 24, 'k'); rect(q, x - 5, y - 7, 11, 21, '#f0b48c'); rect(q, x - 4, y - 9, 9, 3, '#f0b48c'); rect(q, x - 3, y - 7, 7, 5, '#ffd9bd'); rect(q, x + 4, y - 4, 2, 18, '#c98560');
}
let notePage = 0;
const techType = (t) => Object.values(TYPES).find((k) => k.tech === t).name;
const KNOW = [
  ['상성', ['보라 공(커트)에는 드라이브', 'p'], ['파란 공(드라이브)에는 커트', 'u']],
  ['흔들기', ['상대에게서 먼 구석으로 보낸다', 'r'], ['가까우면 버틴다', 'k'], ['빗맞으면 안 흔들린다', 'k'], ['흔들리면 더 아프고', 'k'], ['그 공에는 자세를 못 되찾는다', 'k']],
];
function noteScreen() {
  room('room', alley); dimmer(); const x = ox - 82, y = Math.max(16, oy), h = 226; if (ART.on) board(q, x - 4, y - 4, 172, h + 9, 'paper', { depth: 1 }); else { rect(q, x - 2, y - 2, 168, h + 4, 'k'); rect(q, x, y, 164, h, 'c'); } for (let i = 26; i < h; i += ART.on && !notePage ? 48 : 14) rect(q, x, y + i, 164, 1, ART.on ? '#e6d3ab' : '#d9e3e6'); rect(q, x + 12, y, 1, h, ART.on ? '#d98a7a' : 'q');
  text(q, notePage ? '알아 둘 것' : '기술 노트', x + 20, y + 8, { font: 'b', color: 'R' }); let yy = y + 32;
  if (!notePage) for (const [t, d] of Object.entries(TECH)) { const n = save.note[t] ?? 0, own = save.tech.includes(t), seen = n > 0 || own; text(q, seen ? d.name : '???', x + 20, yy, { font: 'b', color: 'k' }); if (ART.on) { howto(q, x + 118, yy, t, seen); if (own) { chip('익힘', x + 25 + textW(d.name, 'b'), yy - 1, 'R'); } else noteBar(t, x + 20, yy + 38); } else if (own) text(q, '내 기술', x + 156, yy, { align: 1, color: 'm' }); else noteBar(t, x + 86, yy + 2); wrap(own ? d.how : seen ? (FULL ? `${techType(t)} 상대에게서 배운다` : `${RIVALS[d.from].name}한테서 배운다`) : '아직 만나지 못한 기술', ART.on ? 97 : 140, 's').forEach((l, i) => text(q, l, x + 20, yy + (ART.on ? 16 : 14) + i * (ART.on ? 13 : 11), { font: 's', color: 'B' })); yy += ART.on ? 48 : own && textW(d.how, 's') > 140 ? 40 : 30; }
  if (notePage) {
    for (const [name, ...lines] of KNOW) { text(q, name, x + 20, yy, { font: 'b', color: 'k' }); lines.forEach(([l, c], i) => text(q, l, x + 20, yy + 14 + i * 14, { font: 's', color: c })); yy += 22 + lines.length * 14; }
    text(q, `최고 벽 연속 ${save.best}`, x + 20, y + h - 20, { font: 's', color: 'k' });
  }
  btn('back', ox - 82, H - 42, 100, 28, FULL ? '수첩으로' : '탁구장으로', () => { notePage = 0; if (FULL) go('book'); else toGym(); }, { main: true }); if (!FULL) btn('page', ox + 24, H - 42, 58, 28, notePage ? '앞장' : '뒷장', () => { notePage = 1 - notePage; });
}
/** 경기 앞 카드의 규칙 줄. 제노의 결승에는 지붕 한 줄이 더 붙는다 */
const ruleOf = (K, r) => [...(K?.rule ?? (isDeep() ? DEEP[r].rule : RULE[r])), ...(m.R.sky === 'roof' ? AIR.roof.rule.slice(0, 1) : [])];
function intro() {
  if (TOON.on) { const k = introLen(mode.rival) - introT, r = mode.rival, K = mode.foe ? SEASON.card0() : null; dimmer(); LOBBY.versus(k, mode.look ?? r, { name: m.R.name, c: col(mode.foe?.c ?? 'P'), what: K ? K.what : mode.spar ? '진심으로 한 판' : '새마을 탁구장 첫 판', title: K?.title ?? m.R.title, say: K ? K.say : SAY[r].intro, rule: ruleOf(K, r), to: `${m.to}점 먼저` }); return; }
  const k = introLen(mode.rival) - introT, r = mode.rival, s = Math.min(1, k / 0.18), y = oy + 96; dimmer(); rect(q, 0, y, W, 84, 'k'); rect(q, 0, y + 2, W, 80, BAND[r][0]); for (let i = 0; i < 18; i++) rect(q, ((i * 47 + now * -260) % (W + 40) + W + 40) % (W + 40) - 40, y + 5 + (i * 13) % 74, 34, 1, BAND[r][1]);
  const K = mode.foe ? SEASON.card0() : null;
  q.save(); q.beginPath(); q.rect(0, y + 2, W, 80); q.clip(); drawFigure(q, heroKey(), 'ready', 0, ox - 44 - (1 - s) * 90, y + 78); drawFigure(q, mode.look ?? r, 'ready', 0, ox + 48 + (1 - s) * 90, y + 78, { flip: true }); q.restore();
  const what = K ? K.what : mode.king ? `방어전 · ${run.i + 1}명째` : mode.night ? `${NIGHTS[save.night.stage].name} ${FLOW.ROUND[save.night.i]} · 공 ${save.night.balls}개` : mode.league ? `동네 리그 ${save.league.week + 1}주째 · ${LG.TEAMS[save.league.tie.foe].short}` : mode.spar ? '진심으로 한 판' : FULL ? '새마을 탁구장 첫 판' : `예선 · 도장 ${LADDER.indexOf(r) + 1}/5`, ww = textW(what, 's') + 14; plate(ox - ww / 2, y - 48, ww, 15); text(q, what, ox, y - 45, { font: 's', align: 0.5, color: 'c' });
  text(q, K?.title ?? m.R.title, ox, y - 26, { font: 'b', align: 0.5, color: 'y' }); text(q, '도민구 대 ' + m.R.name, ox, y - 12, { font: 'b', align: 0.5 }); text(q, `"${K ? K.say : mode.league ? '한 수 배우죠.' : isDeep() ? DEEP[r].intro : mode.night ? WARM_SAY[r] ?? SAY[r].intro : SAY[r].intro}"`, ox, y + 92, { align: 0.5 }); text(q, mode.king ? `${run.i + 1}번째   ${m.to}점 먼저${mode.king.lap ? `   ${m.score.me}:${m.score.opp}에서 시작` : ''}` : `${m.to}점 먼저`, ox, y + 108, { font: 's', align: 0.5, color: 'l' });
  ruleOf(K, r).forEach((t, i) => text(q, t, ox, y + 128 + i * 15, { font: 's', align: 0.5, color: 'y', line: 'k' }));
}
function draw() {
  buttons = []; tilt = [0, 0]; aimed = false; cam.low = 0; HDS.cards.length = 0;
  if (hd) { hd.begin(); hd.q.setTransform(1, 0, 0, 1, 0, 0); if (!TOON.on) hd.q.clearRect(0, 0, W * 2, H * 2); ui.setTransform(1, 0, 0, 1, 0, 0); ui.clearRect(0, 0, cv.width, cv.height); q = ui; } base();
  if (SEASON?.screens[screen]) return SEASON.screens[screen]();
  if (screen === 'gym') return gym(); if (screen === 'title') return title(); if (screen === 'intro') return introScreen(); if (screen === 'ladder') return ladderScreen(); if (screen === 'hands') return handScreen(); if (screen === 'ledger') return ledger(); if (screen === 'decor') return decorScreen(); if (screen === 'guide') return guideScreen(); if (screen === 'note') return noteScreen(); if (screen === 'night') return nightScreen(); if (screen === 'visit') return visit(); if (screen === 'king') return kingScreen(); if (screen === 'shelf') return shelfScreen(); if (screen === 'league') return leagueScreen(); if (screen === 'board') return boardScreen(); if (screen === 'relay') return relayScreen(); if (screen === 'tie') return tieScreen();
  if (shake > 0.3 && !paused) { tilt = [0, 0].map(() => Math.round((Math.random() - 0.5) * shake * 2)); base(); if (hd) hd.shift = tilt; }
  matchCam(); const ink = court(); tilt = [0, 0]; front(); base(); if (!ink && !(TOON.on && (introT > 0 || m.over && overT >= 1.1))) hud(); drawPops();
  if (drill?.done) { if (drill.lesson) { text(q, `${HANDS[drill.name].name}, 내 것!`, ox, oy + 150, { font: 'b', align: 0.5, line: 'k', color: 'y', k: 1.5 }); if (drill.put) text(q, '빈 칸에 끼웠다', ox, oy + 172, { font: 'b', align: 0.5, line: 'k' }); } if (TECH[drill.name]) text(q, `${TECH[drill.name].name}, 내 기술!`, ox, oy + 150, { font: 'b', align: 0.5, line: 'k', color: 'y', k: 1 }); }
  if (m.over && overT < 1.1 && hd) buttons = buttons.filter((b) => b.id !== 'pause');
  if (introT > 0) intro(); else if (m.over) { endScreen(); if (mode?.pay && overT > 1.1) duesStrip(); }
  if (paused) { buttons = []; dimmer(); text(q, '쉬는 중', ox, oy + 90, { font: 'b', k: 2, align: 0.5, line: 'k' }); btn('go', ox - 60, oy + 136, 120, 32, '계속', () => { paused = false; }, { main: true }); btn('quit', ox - 60, oy + 176, 120, 28, save.tut ? '탁구장으로' : '처음 화면으로', () => (save.tut ? toGym() : go(() => { paused = false; drill = null; screen = 'title'; m = null; }))); }
}

const SEASON = FULL ? makeSeason({ save, own, store, go, btn, push: (b) => buttons.push(b), text, textW, rect, col, board, gold, big, bust, drawFigure, handIcon: (id, x, y, c, k) => icon(id, x, y, c, k), ballIcon, racketIcon, RACKET, PEG, sfx, heroKey, gearOf, batName: () => CL.GOODS[save.wear.rubber]?.name, toGym, enterGym, whyLine, dim: dimmer, strokeIcon, lesson: (id) => go(() => startLesson(id)), know: () => { notePage = 1; go('note'); }, TECH, NEED, fx: { list: () => (TOON.flat ? Object.keys(CL.FX).filter((id) => CL.owned(save, id)) : []), name: (id) => CL.GOODS[id].name, draw: (...a) => CL.flare(q, ...a) },
  view: () => ({ q, W, H, ox, oy, now }), back: () => { room('room', alley); dimmer(); }, screen: () => screen, show: (id) => { screen = id; m = null; }, start, mode: () => mode, m: () => m, overT: () => overT, visit: () => { visitT = 0; screen = 'visit'; m = null; },
  replay, ending: showEnding, next: () => (FLOW.nextScene(save) ? { label: '탁구장으로', run: toGym } : onward()) }) : null;
const LOBBY = TOON.on ? (TOON.flat ? makeFlatLobby : makeLobby)({ save, sfx, text, textW, btn, push: (b) => buttons.push(b), col, go, front, heroKey, balloon, guests, view: () => ({ q, W, H, ox, oy, now }), m: () => m, mode: () => mode, down: (id) => ptr.btn?.id === id,
  pegs: (xs, y, k) => PEGS.forEach((r, i) => { if (r !== 'minku' && !save.hung.includes(r)) return; racketIcon(xs[i], y, PEG[r], true, TOON.flat && k ? k : 0.9); if (TOON.flat) return; q.fillStyle = TN.INK; q.beginPath(); q.arc(xs[i], y - 9.5, 1.7, 0, 7); q.fill(); }),
  go0: (k) => room(k, alley), put, propSize, look: lookNow, kids: () => save.gym?.mem ?? 0, child: (i, x, y) => child(q, i, Math.floor(now * 1.7 + i * 0.6) % 4 === 0 ? 1 : 0, x, y, x > ox),
  figure: (id, x, y, flip) => drawFigure(q, id, 'idle', 0, x, y, { flip, far: true }), big: (key, x, y, size) => TN.figure(q, key, 'sign', 0, x, y, { size, now }), word: (id) => SEASON.word(id), news: () => GYM.news(save), setup: () => { setup = 1; },
  grew: () => { store(); sfx.win(); }, build: () => { tab = 'item'; go('decor'); },
  goal: () => { if (save.career?.season) go(() => (save.career.phase === 'cup' ? SEASON.open('cup') : SEASON.open('table'))); else go('path'); },
  dues: () => { const g = save.gym; shownDues ??= g.dues; if (shownDues !== g.dues) { const d = g.dues - shownDues, s = Math.max(1, Math.ceil(Math.abs(d) * 0.09)); shownDues = Math.abs(d) <= s ? g.dues : shownDues + Math.sign(d) * s; } return shownDues; }, say: (s) => { toast = { s, t: now }; sfx.whiff(); } }) : null;
function lobbyToast() {
  const g = save.gym; if (g && GYM.news(save).ledger && g.told !== GYM.goal(save)) { g.told = GYM.goal(save); store(); toast = { s: `회비로 ${GYM.ITEMS[g.told].name} 놓을 수 있다`, t: now, len: 3.2 }; }
  if (toast && now - toast.t < (toast.len ?? 2)) { const w = textW(toast.s, 's') + 16, y = H - 146; board(q, ox - w / 2, y, w, 16, 'dark'); text(q, toast.s, ox, y + 3, { font: 's', align: 0.5 }); }
}
layout(); addEventListener('resize', layout);
let last = performance.now();
function frame(t) { if (hd) { keepPace(t - last); frameDt = Math.max(0, Math.min(0.05, (t - last) / 1000)); } const dt = Math.max(0, Math.min(0.05, (t - last) / 1000)); last = t; update(dt); if (screen === 'match' && !m) enterGym(); draw(); if (setup) setupPanel(); front(); drawWipe(); if (hd) { if (!aimed) { cam.cut(); shotId = ''; } hd.cam = cam.view; hd.draw(now); } requestAnimationFrame(frame); }
requestAnimationFrame(frame);
window.__pops = () => pops;
window.__p = { dbg: () => (why && now - why.t < 0.3 ? (why.run ? 'run' : 'hold') : learn && now - learn.t < 0.3 ? 'learn' + save.note[learn.sg] : ''), get m() { return m; }, get screen() { return screen; }, get buttons() { return buttons; }, get ptr() { return ptr; }, get W() { return W; }, get H() { return H; }, get drill() { return drill; }, get scene() { return scene; }, get introC() { return introC; }, enterGym, go, get run() { return run; }, start, startDrill, startLesson, save, get overT() { return overT; }, STOP_BEFORE };
