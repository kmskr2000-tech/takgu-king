import { h } from './dom.js?v=1798099043';
import { portraitUrl, storyUrl, titleUrl } from './art.js?v=1798099043';
import { placeSpotlight } from './spotlight.js?v=1798099043';
import { ICON_PADDLE, ICON_PALETTE, BALL, BALL_PALETTE, drawSprite, SPRITES, PALETTES, palettesFor } from './sprites.js?v=1798099043';
import { drawLogo, LOGO_W, LOGO_H, LOGO_TEXT } from './logo.js?v=1798099043';
import { drawTitleBackground, TB_W, TB_H } from './titlebg.js?v=1798099043';
import { SHOT_TYPES, SHOT_ORDER } from '../game/controls.js?v=1798099043';
import { drawRuleDiagram, ruleCards, DIAGRAM_W, DIAGRAM_H } from './rules.js?v=1798099043';
import { PROTAGONIST, CATCHPHRASE } from '../game/story.js?v=1798099043';
import {
  LEAGUE_NAMES, rivalFor, standings, nextMatch, GRIPS, RACKETS, effectiveStats, unlockCondition,
} from '../game/season.js?v=1798099043';
import { statCurve, statEfficiency } from '../game/statcurve.js?v=1798099043';
import { MIN_TAPS_FOR_RATE, RECORD_LABELS } from '../game/records.js?v=1798099043';
import { TRAIN_WIN_POINTS } from '../game/training.js?v=1798099043';
import { reviewPanel, buildStrip, legacyPanel, growthPanel } from './careerScreens.js?v=1798099043';
import { rivalRecordText, ensureRogue } from '../game/roguelike.js?v=1798099043';
import { CHAMPION_PERKS, DEFAULT_SKIN, wonLeagues, titleName } from '../game/perks.js?v=1798099043';

const STAT_INFO = {
  power: { label: '파워', desc: '스매시 위력↑, 상대 리턴 난이도↑' },
  spin: { label: '스핀', desc: '회전량↑, 스핀 샷 효과↑' },
  focus: { label: '집중', desc: '타이밍 판정 구간↑, 실수율↓' },
};

/** 적용 스탯(곡선 적용 후)은 소수가 될 수 있다: 정수면 그대로, 아니면 소수 한 자리 */
const fmt = (v) => String(Math.round(v * 10) / 10);

const tourTag = (el, id) => { el.setAttribute('data-tour', id); return el; }; // 가이드 투어가 가리킬 요소
const backTop = (onBack) => h('button', { class: 'btn back-top', type: 'button', onclick: onBack }, '돌아가기'); // 상단 고정 뒤로가기 (스크롤해도 보임)
const btn = (text, onclick, cls = '') => h('button', { class: `btn ${cls}`.trim(), onclick, type: 'button' }, text);

/** 도트 로고: 캔버스에 직접 그린 글자. 스크린리더/검색용 텍스트는 숨겨서 함께 둔다 */
function pixelLogo() {
  const cv = h('canvas', { class: 'logo-canvas', 'aria-hidden': 'true', width: LOGO_W, height: LOGO_H });
  cv.width = LOGO_W; cv.height = LOGO_H;
  const c = cv.getContext?.('2d');
  if (c) { c.imageSmoothingEnabled = false; drawLogo(c); }
  return h('h1', { class: 'logo-pixel' }, cv, h('span', { class: 'sr-only' }, LOGO_TEXT));
}

/** 타이틀 배경: 화면 전체를 덮는 도트 경기장 (장식이라 스크린리더에서 숨김) */
/** 스토리 그림 한 장 (리그별 또는 'ending'). 그림이 아직 없으면 자리도 만들지 않는다 */
const storyArt = (id) => { const url = storyUrl(id); return url && h('img', { class: 'story-art', src: url, alt: '', draggable: 'false' }); };

function titleBackground() {
  const url = titleUrl();
  if (url) return h('div', { class: 'title-bg', 'aria-hidden': 'true' }, h('img', { class: 'title-bg-img', src: url, alt: '', draggable: 'false' }));
  const cv = h('canvas', { class: 'title-bg-canvas', width: TB_W, height: TB_H });
  cv.width = TB_W; cv.height = TB_H;
  const c = cv.getContext?.('2d');
  if (c) { c.imageSmoothingEnabled = false; drawTitleBackground(c); }
  return h('div', { class: 'title-bg', 'aria-hidden': 'true' }, cv);
}


/** 멀티 대전 배너: 빨강·파랑 라켓이 마주 보고 가운데 VS, 아래 공 (도트, 장식이라 스크린리더에서 숨김) */
const VS_W = 120; const VS_H = 52;
const VS_LETTERS = { V: ['x...x', 'x...x', 'x...x', '.x.x.', '..x..'], S: ['.xxxx', 'x....', '.xxx.', '....x', 'xxxx.'] };
const RACKET = ICON_PADDLE.map((row, j) => (j >= 10 ? row.slice(0, 11) + '.'.repeat(row.length - 11) : row)); // 라켓만 (스프라이트에 붙어 있는 작은 공은 뺀다)
function versusBanner() {
  const cv = h('canvas', { class: 'versus', width: VS_W, height: VS_H, 'aria-hidden': 'true' });
  cv.width = VS_W; cv.height = VS_H;
  const c = cv.getContext?.('2d');
  if (c) {
    c.imageSmoothingEnabled = false;
    drawSprite(c, RACKET, ICON_PALETTE, 2, 1, { scale: 3 });                                                 // 내 라켓(빨강)
    drawSprite(c, RACKET, { ...ICON_PALETTE, r: '#2a6fd8' }, VS_W - 50, 1, { scale: 3, flipX: true });         // 상대 라켓(파랑)
    drawSprite(c, BALL, BALL_PALETTE, 57, 38, { scale: 2 });                                                 // 공
    [['V', 41], ['S', 62]].forEach(([ch, x0]) => {                                                           // VS: 갈색 그림자 + 금색
      for (const [dx, dy, color] of [[1, 2, '#8A5A00'], [0, 0, '#FFC93C']]) {
        c.fillStyle = color;
        VS_LETTERS[ch].forEach((row, j) => [...row].forEach((cell, i) => { if (cell === 'x') c.fillRect(x0 + i * 3 + dx, 10 + j * 3 + dy, 3, 3); }));
      }
    });
  }
  return cv;
}

/** 인트로 화면: 전체 화면 캔버스 + 타이핑 자막 + 건너뛰기. 화면 어디든 탭하면 건너뜀 */
export function introScreen({ canvas, onSkip }) {
  const caption = h('div', { class: 'intro-caption', 'aria-live': 'polite' }, '');
  const skip = h('button', { class: 'intro-skip', type: 'button', onclick: onSkip }, '건너뛰기 ▶');
  const el = h('section', { class: 'screen intro', onpointerdown: onSkip },
    h('div', { class: 'intro-stage' }, canvas), caption, skip,
    h('div', { class: 'intro-hint' }, '화면을 탭하면 건너뜁니다'));
  return { el, setCaption(text) { caption.textContent = text; } };
}

/** 도민구 소개 컷신 화면: 탭 = 다음 줄, 건너뛰기 = 전부 넘김. who: 말하는 사람 표시(오순자 등), kind: n 나레이션 / m 독백 / s 대사 */
export function storyIntroScreen({ canvas, onAdvance, onSkip }) {
  const who = h('div', { class: 'intro-who' }, '');
  const caption = h('div', { class: 'intro-caption', 'aria-live': 'polite' }, '');
  const skip = h('button', { class: 'intro-skip', type: 'button', onpointerdown: (ev) => ev?.stopPropagation?.(), onclick: (ev) => { ev?.stopPropagation?.(); onSkip(); } }, '건너뛰기 ▶'); // 건너뛰기 누를 때 '다음 줄' 탭으로 번지지 않게
  const el = h('section', { class: 'screen intro story-intro', onpointerdown: onAdvance },
    h('div', { class: 'intro-stage' }, canvas), who, caption, skip,
    h('div', { class: 'intro-hint' }, '화면을 탭하면 다음 장면'));
  return {
    el,
    setCaption(c) {
      caption.textContent = c ? (c.kind === 'm' || c.kind === 's' ? `“${c.text}”` : c.text) : '';
      caption.className = `intro-caption ${c?.kind ?? ''}`.trim();
      who.textContent = c ? (c.kind === 'm' ? '도민구' : c.who ?? '') : '';
    },
  };
}

export function titleScreen({ hasSave, onContinue, onNew, onTutorial = null, onMulti = null, onSettings, onRules, level = null, onLevel = null }) {
  const icon = h('canvas', { class: 'icon', width: 16, height: 16 });
  icon.width = 16; icon.height = 16;
  const ictx = icon.getContext?.('2d');
  if (ictx) { ictx.imageSmoothingEnabled = false; drawSprite(ictx, ICON_PADDLE, ICON_PALETTE, 0, 0); }
  return h('section', { class: 'screen title' },
    titleBackground(),
    icon,
    pixelLogo(),
    h('p', { class: 'sub' }, '지면 다시. 한 점씩, 한 경기씩.'),
    // 흰색 둥근 카드 패널: 새로 시작(금색) → 이어하기(흰색+주황 테두리, 바로 아래) → 나머지 메뉴
    h('div', { class: 'title-card' },
      btn('새로 시작', onNew, 'primary'),
      // 이어하기는 항상 새로 시작 바로 아래. 저장된 시즌이 없으면 비활성(점선 회색)
      h('button', {
        class: `btn${hasSave ? ' continue' : ''}`, type: 'button', disabled: hasSave ? null : true,
        'aria-disabled': hasSave ? null : 'true', onclick: hasSave ? onContinue : null,
      }, '이어하기'),
      (onTutorial || onMulti) && h('div', { class: 'title-row' }, onTutorial && btn('튜토리얼', onTutorial), onMulti && btn('멀티플레이', onMulti)),
      // 게임 난이도(보통/어려움/매우 어려움): 누를 때마다 다음 단계. 상대 AI 배율(리그 난이도에 곱)
      level && onLevel && h('button', { class: 'btn level', type: 'button', 'aria-label': `게임 난이도 ${level.label}`, onclick: onLevel },
        h('span', { class: 'sname' }, '게임 난이도'), h('span', { class: 'sstate' }, `${level.label} ▸`)),
      h('div', { class: 'title-row' }, btn('설정', onSettings), btn('룰 설명', onRules))));
}

export function settingsScreen({ defs, values, onToggle, onReset, onBack, onBackup = null }) {
  const row = (d) => {
    if (d.type === 'enum') { // 값이 여러 개인 항목: 누를 때마다 다음 값으로
      const cur = d.options.find((o) => o.value === values[d.key]) ?? d.options[0];
      return h('button', { class: 'btn setting enum on', type: 'button', onclick: () => onToggle(d.key) },
        h('span', { class: 'sname' }, d.label), h('span', { class: 'sstate' }, `${cur.label} ▸`), h('small', {}, `${cur.desc} · 누르면 바뀜`));
    }
    return h('button', {
      class: `btn setting${values[d.key] ? ' on' : ''}`, type: 'button', 'aria-pressed': values[d.key] ? 'true' : 'false',
      onclick: () => onToggle(d.key),
    }, h('span', { class: 'sname' }, d.label), h('span', { class: 'sstate' }, values[d.key] ? '켜짐' : '꺼짐'), h('small', {}, d.desc));
  };
  return h('section', { class: 'screen settings' },
    backTop(onBack),
    h('h2', {}, '설정'),
    defs.map(row),
    onBackup && btn('저장 백업·불러오기', onBackup),
    btn('저장 데이터 삭제', onReset, 'danger'),
    h('a', { class: 'privacy-link', href: 'privacy.html' }, '개인정보처리방침'));
}

/** 룰 설명(그림): 도트 다이어그램 카드 6장. 반환 { el, draw(t) } — 앱이 프레임마다 draw(t) 로 그림을 움직인다 */
export function rulesScreen({ onBack, mode = 'simple' }) {
  const canvases = [];
  const cards = ruleCards(mode).map((c) => {
    const cv = h('canvas', { class: 'rule-canvas', width: DIAGRAM_W, height: DIAGRAM_H, 'aria-hidden': 'true' });
    cv.width = DIAGRAM_W; cv.height = DIAGRAM_H;
    const g = cv.getContext?.('2d'); if (g) g.imageSmoothingEnabled = false;
    canvases.push({ id: c.id, g });
    return h('article', { class: 'rule-card' }, cv, h('h3', {}, c.title), h('p', {}, c.text),
      h('div', { class: 'chips' }, c.chips.map(([name, note, color]) => h('span', { class: 'rule-chip', style: `--c:${color}` }, h('b', {}, name), ` ${note}`))));
  });
  return {
    el: h('section', { class: 'screen rules' }, backTop(onBack), h('h2', {}, '룰 설명'), ...cards),
    draw(t) { for (const { id, g } of canvases) if (g) drawRuleDiagram(g, id, t, mode); },
    count: canvases.length,
  };
}

/** 초상화(얼굴+상체): 앞모습 스프라이트 위쪽 10행만 잘라 원형 액자에 넣는다 (장식이라 스크린리더에서 숨김) */
const PORTRAIT_ROWS = SPRITES.opp[0].slice(0, 10);
const SHIRTS = [['#e8e8f0', '#aab0c0'], ['#7fc4f0', '#3f8fc4'], ['#9be07a', '#5aa53c'], ['#f7a35c', '#c46a20'], ['#c9a7f0', '#8a63c4'], ['#f08fb0', '#c4507a'], ['#7fe0d0', '#3ca596'], ['#f0e07a', '#c4b03c']];
const HAIRS = ['#3a2a1a', '#5a5a66', '#1c1c24', '#7a4a20', '#b0b0b8', '#2a1a3a'];
export function namePalette(name = '') {
  let x = 0; for (const ch of String(name)) x = (x * 31 + ch.charCodeAt(0)) >>> 0;
  const [c, d] = SHIRTS[x % SHIRTS.length];
  return { ...PALETTES.opp, c, d, h: HAIRS[(x >>> 3) % HAIRS.length] };
}
/** name: 그려 둔 초상(art.js)이 있으면 그림을, 없으면 팔레트로 칠한 도트 얼굴을 쓴다 */
export function portrait(palette, cls = '', name = '') {
  const url = portraitUrl(name);
  if (url) return h('span', { class: `avatar drawn ${cls}`.trim(), 'aria-hidden': 'true' }, h('img', { class: 'portrait', src: url, alt: '', draggable: 'false' }));
  const cv = h('canvas', { class: `portrait ${cls}`.trim(), width: 12, height: 10, 'aria-hidden': 'true' });
  cv.width = 12; cv.height = 10;
  const c = cv.getContext?.('2d');
  if (c) { c.imageSmoothingEnabled = false; drawSprite(c, PORTRAIT_ROWS, palette, 0, 0); }
  return h('span', { class: `avatar ${cls}`.trim(), 'aria-hidden': 'true' }, cv);
}
const TIER_STARS = { low: 1, mid: 2, high: 3, rival: 4 };
const stars = (n, max = 4) => h('span', { class: 'tier-stars', 'aria-label': `상대 전력 ${n}/${max}` }, ...Array.from({ length: max }, (_, i) => h('i', { class: i < n ? 'on' : '' })));

export function leagueHomeScreen({ state, onPlay, onStats, onBracket, onTitle, onSeasonEnd, onTrain = null, onCup = null, cupLabel = '월간 컵', onEvent = null, eventLabel = '', onDraft = null, onEquip = null, onRevenge = null, onHelp = null, onDex = null, onGoals = null, goalsBadge = 0, onSurvival = null }) {
  const table = standings(state);
  const nm = nextMatch(state);
  const rival = nm?.opp?.rival ? rivalFor(state) : null;
  const header = state.phase === 'tournament' ? '연말 토너먼트' : state.phase === 'seasonEnd' ? '시즌 종료' : `${state.week}주차 / 9`;
  const eff = effectiveStats(state);
  const meRow = table.find((t) => t.me);
  const legacyPts = ensureRogue(state).points;
  let nextLine;
  if (state.phase === 'seasonEnd') nextLine = '시즌이 끝났습니다.';
  else if (!nm) nextLine = '토너먼트 탈락 — 결과를 기다리는 중';
  else nextLine = [h('strong', {}, state.phase === 'tournament' ? '토너먼트 상대: ' : '다음 경기: '), nm.opp.name, rival ? ` (${rival.nickname}) — “${rival.line}”` : '', rival ? h('small', { class: 'rival-record' }, ` · ${rivalRecordText(state)}`) : ''];
  const tile = (text, fn, ico, tour = null) => { const b = btn(text, fn, 'tile'); if (ico) b.setAttribute('data-ico', ico); return tour ? tourTag(b, tour) : b; };
  const statMax = Math.max(10, ...Object.keys(STAT_INFO).map((k) => state.stats[k]));
  return h('section', { class: 'screen home lobby' },
    h('div', { class: 'lobby-top' },
      portrait(palettesFor(state.skin), 'me', PROTAGONIST.name),
      h('div', { class: 'lt-id' },
        h('b', { class: 'lt-name' }, PROTAGONIST.name),
        titleName(state) ? h('p', { class: 'title-badge' }, `「${titleName(state)}」`) : h('small', { class: 'lt-sub' }, `${meRow ? `${meRow.rank}위 · ${meRow.wins}승 ${meRow.losses}패` : ''}`)),
      h('div', { class: 'lt-wallet' },
        h('span', { class: 'coin pt', title: '스탯 포인트' }, h('i', { 'aria-hidden': 'true' }, 'P'), String(state.statPoints)),
        legacyPts > 0 && h('span', { class: 'coin lg', title: '계승 포인트' }, h('i', { 'aria-hidden': 'true' }, '★'), String(legacyPts)))),
    h('header', { class: `league-banner lg-${state.league}` }, h('h2', {}, `${LEAGUE_NAMES[state.league]} ${state.season}시즌${(state.cycle ?? 1) >= 2 ? ` · ${state.cycle}회차` : ''}`), h('span', { class: 'week' }, header)),
    h('div', { class: `next-card${rival ? ' rival' : ''}${nm ? '' : ' idle'}` },
      nm && h('div', { class: 'nc-vs', 'aria-hidden': 'true' },
        portrait(palettesFor(state.skin), 'me', PROTAGONIST.name),
        h('em', { class: 'nc-vs-mark' }, 'VS'),
        portrait(rival ? PALETTES.rival : namePalette(nm.opp.name), 'opp', nm.opp.name)),
      nm && h('div', { class: 'nc-meta' }, h('span', { class: 'nc-label' }, rival ? 'RIVAL MATCH' : state.phase === 'tournament' ? 'TOURNAMENT' : 'NEXT MATCH'), stars(TIER_STARS[nm.opp.tier] ?? 2)),
      h('div', { class: 'next', 'data-tour': 'next' }, nextLine),
      state.phase === 'seasonEnd' && btn('시즌 결과 보기', onSeasonEnd, 'primary'),
      nm && tourTag(btn(state.phase === 'tournament' ? '토너먼트 경기 시작' : '경기 시작', onPlay, 'primary play-cta'), 'play')),
    (onRevenge || onDraft || onEvent) && h('div', { class: 'alerts' },
      onRevenge && btn('🔥 라이벌 설욕전 (이기면 +4pt·계승 +1pt)', onRevenge, 'primary revenge-alert'),
      onDraft && btn('🃏 특성 뽑기 (고르기)', onDraft, 'primary draft-alert'),
      onEvent && btn(eventLabel, onEvent, 'primary event-alert')),
    state.phase === 'regular' && buildStrip(state),
    h('div', { class: 'mystats', 'data-tour': 'stats' },
      Object.entries(STAT_INFO).map(([k, v]) => h('span', { class: `chip st-${k}`, style: `--pct:${Math.min(100, Math.round((state.stats[k] / statMax) * 100))}%` },
        `${v.label} ${state.stats[k]}${fmt(eff[k]) !== String(state.stats[k]) ? ` (${fmt(eff[k])})` : ''}`)),
      h('span', { class: 'chip pts' }, `포인트 ${state.statPoints}`),
      legacyPts > 0 && h('span', { class: 'chip legacy-chip' }, `계승 ${legacyPts}pt`)),
    h('div', { class: 'standings-wrap' },
      h('table', { class: 'standings', 'data-tour': 'table' },
        h('thead', {}, h('tr', {}, ['순위', '선수', '승점', '승', '패'].map((t) => h('th', {}, t)))),
        h('tbody', {}, table.map((t) => h('tr', { class: [t.me ? 'me' : '', t.rank <= 4 ? 'top' : '', t.rank <= 3 ? `medal m${t.rank}` : ''].filter(Boolean).join(' ') },
          h('td', {}, t.rank), h('td', {}, t.name), h('td', {}, t.points), h('td', {}, t.wins), h('td', {}, t.losses)))))),
    h('div', { class: 'actions' },
      tile('스탯 투자', onStats, '💪', 'invest'),
      onEquip && tile('장비·특전', onEquip, '🏓', 'equip'),
      onTrain && tile('훈련 모드', onTrain, '🎯', 'train'),
      onCup && tile(cupLabel, onCup, '🏆'),
      tile('토너먼트 대진표', onBracket, '📋', 'bracket'),
      onSurvival && tile('연승 도전', onSurvival, '🔥'),
      onGoals && (() => { const b = tile('도전과 업적', onGoals, '🎖️'); if (goalsBadge > 0) { b.setAttribute('data-badge', goalsBadge); b.setAttribute('aria-label', `도전과 업적, 받을 보상 ${goalsBadge}개`); } return b; })(),
      onDex && tile('선수 도감', onDex, '📖'),
      onHelp && tile('❓ 가이드 투어', onHelp, null),
      tile('타이틀로 이동', onTitle, '🏠')));
}

/**
 * 시즌 시작 연출: 리그 이름이 떠오른 뒤 이번 시즌 목표가 하나씩 나타나고, 마지막에 라이벌과 시작 버튼.
 * 화면을 탭하면 애니메이션을 건너뛴다(모두 즉시 표시). 동작 줄이기 설정이면 CSS 에서 바로 표시.
 */
export function seasonIntroScreen({ intro, onStart, story = null }) {
  const items = intro.goals.map((g, i) => h('li', { class: 'goal', style: `--i:${i}` },
    h('span', { class: 'goal-icon', 'aria-hidden': 'true' }, g.icon), h('div', {}, h('b', {}, g.label), h('span', {}, g.text))));
  const rival = intro.rival && h('p', { class: 'goal-rival', style: `--i:${intro.goals.length}` }, `라이벌 ${intro.rival.name}${intro.rival.nickname ? ` (${intro.rival.nickname})` : ''} — ${intro.rival.line}`);
  const storyEl = story && h('div', { class: 'si-story', style: '--i:0' }, storyArt(story.league), h('small', {}, `${story.leagueTitle} · ${story.label}`), h('b', {}, story.title), ...story.text.split('\n').map((t) => h('p', {}, t)));
  const startBtn = h('button', { class: 'btn primary goal-start', type: 'button', style: `--i:${intro.goals.length + 1}`, onclick: (ev) => { ev?.stopPropagation?.(); onStart(); } }, '시즌 시작!');
  const el = h('section', { class: 'screen season-intro', onpointerdown: () => { el.className = 'screen season-intro skip'; } },
    h('div', { class: 'si-title' }, h('small', {}, intro.subtitle), h('h2', {}, intro.title)),
    storyEl || '',
    h('div', { class: 'si-head' }, '이번 시즌 목표'),
    h('ul', { class: 'goals' }, ...items), rival || '', startBtn);
  return { el, skip() { el.className = 'screen season-intro skip'; }, count: items.length };
}

/** 트로피 진열장 + 칭호·스킨 고르기 (우승한 리그만 열린다) */
export function perksShelf(state, { onTitle = null, onSkin = null } = {}) {
  const won = wonLeagues(state); const cupN = ensureRogue(state).cupTrophies ?? 0;
  if (!won.length && !cupN) return h('p', { class: 'perks-empty' }, '리그 우승 트로피를 모으면 칭호와 스킨이 열려요.');
  const pick = (cls, label, active, fn) => h('button', { class: `btn perk${active ? ' primary' : ''} ${cls}`, type: 'button', onclick: fn }, label);
  return h('div', { class: 'perks', 'aria-label': '트로피·칭호·스킨' },
    h('h3', {}, '트로피'),
    h('div', { class: 'trophies' }, won.map((lg) => h('span', { class: 'trophy chip' }, `${LEAGUE_NAMES[lg].replace(' 리그', '')} ×${state.trophies[lg]}`)), cupN > 0 && h('span', { class: 'trophy chip cup-trophy' }, `🏆 월간 컵 ×${cupN}`)),
    onTitle && [h('h3', {}, '칭호'), pick('title-none', '칭호 없음', state.title == null, () => onTitle(null)), ...won.map((lg) => pick('title-pick', `「${CHAMPION_PERKS[lg].title}」`, state.title === lg, () => onTitle(lg)))],
    onSkin && [h('h3', {}, '스킨'), pick('skin-pick', '기본', state.skin === DEFAULT_SKIN, () => onSkin(DEFAULT_SKIN)), ...won.map((lg) => pick('skin-pick', CHAMPION_PERKS[lg].skin, state.skin === lg, () => onSkin(lg)))]);
}

export function equipScreen({ state, onChange, onStart, onBack, onTitle = null, onSkin = null }) {
  const row = (title, table, owned, current, kind) => [
    h('h3', {}, title),
    ...Object.entries(table).map(([id, it]) => {
      const has = owned.includes(id);
      return h('button', {
        class: `btn equip${current === id ? ' primary' : ''}`, type: 'button', disabled: has ? null : true,
        onclick: () => onChange(kind, id),
      }, has ? `${it.name} — ${it.desc}` : [`${it.name} — 잠김`, h('small', { class: 'unlock' }, `해금 조건: ${unlockCondition(kind, id) ?? '???'}`)]);
    }),
  ];
  const eff = effectiveStats(state);
  return h('section', { class: 'screen equip' },
    backTop(onBack),
    h('h2', {}, '경기 전 장비 선택'),
    row('그립', GRIPS, state.unlocked.grips, state.grip, 'grip'),
    row('라켓', RACKETS, state.unlocked.rackets, state.racket, 'racket'),
    h('p', { class: 'mystats' }, `적용 스탯 — 파워 ${fmt(eff.power)} / 스핀 ${fmt(eff.spin)} / 집중 ${fmt(eff.focus)}`),
    perksShelf(state, { onTitle, onSkin }),
    btn('경기 시작', onStart, 'primary'));
}

export function seasonResultScreen({ summary, onNext, story = null, onTrain = null, trainLeft = 0, onCycle = null, state = null, onBuy = null }) {
  const unlockedNames = [
    ...summary.unlocked.grips.map((g) => GRIPS[g].name),
    ...summary.unlocked.rackets.map((r) => RACKETS[r].name),
  ];
  return h('section', { class: 'screen season-result' },
    h('h2', {}, summary.champion ? '리그 챔피언!' : '시즌 종료'),
    h('p', {}, `${LEAGUE_NAMES[summary.league]} 정규 ${summary.rank}위`),
    h('p', {}, `우승자: ${summary.championName}`),
    summary.perks && h('div', { class: 'perks-got', role: 'group', 'aria-label': '우승 특전' },
      h('p', { class: 'win' }, summary.perks.first ? `트로피 획득! 칭호「${summary.perks.title}」` : `트로피 ${summary.perks.count}개째!`),
      summary.perks.first && h('p', {}, `스킨「${summary.perks.skin}」 해금 — 경기 전 장비 화면에서 고를 수 있어요`)),
    summary.goals && h('ul', { class: 'season-goals-result', 'aria-label': '시즌 목표 결과' }, ...summary.goals.map((g) => h('li', { class: g.met ? 'met' : 'unmet' }, `${g.met ? '✔' : '✘'} ${g.label}`))),
    summary.review && reviewPanel(summary.review, { season: summary.season }),
    summary.promoted && h('p', { class: 'win' }, `${LEAGUE_NAMES[summary.nextLeague]}로 승격!`),
    story && h('div', { class: 'story-beat' }, storyArt(story.league), h('b', {}, story.title), ...story.text.split('\n').map((t) => h('p', {}, t))),
    !summary.champion && h('p', { class: 'quote' }, `“${CATCHPHRASE}” — ${PROTAGONIST.name}. 같은 리그에서 다음 시즌!`),
    summary.legacy && state && onBuy && legacyPanel({ legacy: summary.legacy, state, onBuy }),
    !summary.champion && h('p', { class: 'retry-note' }, `목표에 닿지 못했어요 — ${LEAGUE_NAMES[summary.league]} ${(summary.retryCount ?? 1) + 1}번째 도전. 훈련 모드로 감각을 다듬고 다시 가요!`),
    !summary.champion && onTrain && btn(`훈련하러 가기 (오늘 남은 ${trainLeft}회)`, onTrain),
    unlockedNames.length > 0 && h('p', {}, `해금: ${unlockedNames.join(', ')}`),
    btn(summary.ending ? '엔딩 보기' : summary.cycleOffer && onCycle ? '세계대회 계속 (다음 시즌)' : '다음 시즌', onNext, 'primary'),
    summary.cycleOffer && !summary.ending && onCycle && btn('2회차 시작 (아마추어부터, 스탯·장비 유지)', onCycle));
}

/** 훈련 모드 화면: 오늘 남은 도전 횟수와 규칙 */
export function trainingScreen({ state, status, onStart, onBack, onDir = null }) {
  const dots = Array.from({ length: status.limit }, (_, i) => h('span', { class: `dot${i < status.left ? ' on' : ''}`, 'aria-hidden': 'true' }, i < status.left ? '●' : '○'));
  return h('section', { class: 'screen training' },
    backTop(onBack),
    h('h2', {}, '훈련 모드'),
    h('p', {}, `${LEAGUE_NAMES[state.league]} 중위권 선수와 연습 경기`),
    h('p', { class: 'train-left' }, ...dots, ` 오늘 남은 도전 ${status.left}/${status.limit}`),
    h('ul', { class: 'train-rules' },
      h('li', {}, '순위·시즌 일정·개인 기록에는 반영되지 않아요'),
      h('li', {}, `이기면 포인트 +${TRAIN_WIN_POINTS} (하루 ${status.limit}회까지)`),
      h('li', {}, '시작하면 도전 1회가 사용돼요. 중간에 나가도 돌려주지 않아요'),
      h('li', {}, '이기면 고른 훈련 방향의 성장 줄기가 한 칸 자라요 (2칸 = 1단계, 3단계 = 프로젝트 해금)')),
    onDir && growthPanel(state, { onDir }),
    status.left > 0 ? btn('훈련 시작', onStart, 'primary') : h('p', { class: 'quote' }, '오늘 도전을 모두 썼어요. 내일 다시 올 수 있어요!'));
}

export function endingScreen({ onNext, story = null, onCycle = null }) {
  return h('section', { class: 'screen ending' },
    h('h1', { class: 'logo' }, '탁구왕 등극!'),
    storyArt('ending'),
    h('p', { class: 'sub' }, '지고, 다시 일어서고, 끝내 정상에 올랐다.'),
    story && h('div', { class: 'story-beat' }, ...story.text.split('\n').map((t) => h('p', {}, t))),
    h('p', { class: 'quote' }, '“지면 다시.” 그 한마디가 탁구왕을 만들었다.'),
    h('p', {}, '세계대회에서 계속 도전하거나, 라이벌이 달라진 모습으로 돌아오는 2회차를 시작할 수 있습니다.'),
    btn('세계대회 계속', onNext, 'primary'),
    onCycle && btn('2회차 시작 (아마추어부터, 스탯·장비 유지)', onCycle));
}

export const LOW_EFFICIENCY = 0.1; // +1 효율이 이 아래면 안내 (게임성 리뷰 #5)
export function statsScreen({ state, onInvest, onBack, onBuy = null }) {
  const growth = growthPanel(state);
  const lowStats = Object.keys(STAT_INFO).filter((k) => statEfficiency(state.stats[k]) < LOW_EFFICIENCY);
  return h('section', { class: 'screen stats' },
    backTop(onBack),
    h('h2', {}, '스탯 투자'),
    h('p', { class: 'pts' }, `보유 포인트: ${state.statPoints}`),
    Object.entries(STAT_INFO).map(([k, v]) => h('div', { class: 'stat-row' },
      h('div', {}, h('strong', {}, `${v.label} ${state.stats[k]}`), h('small', {}, v.desc),
        h('small', { class: 'eff' }, `적용 ${fmt(statCurve(state.stats[k]))} · +1 효율 ${Math.round(statEfficiency(state.stats[k]) * 100)}%`)),
      h('button', { class: 'btn', type: 'button', disabled: state.statPoints < 1 ? true : null, onclick: () => onInvest(k) }, '+1'))),
    lowStats.length > 0 && h('p', { class: 'eff-warn', role: 'note' }, `${lowStats.map((k) => STAT_INFO[k].label).join('·')}은(는) 투자 효율이 ${Math.round(LOW_EFFICIENCY * 100)}% 아래예요. 포인트는 특성 다시 뽑기(2~4pt)나 아래 계승 보너스에도 쓸 수 있어요.`),
    growth,
    onBuy && legacyPanel({ legacy: null, state, onBuy })); // 계승 보너스는 시즌 결산뿐 아니라 여기서도 살 수 있다 (게임성 리뷰 #14)
}

export function bracketScreen({ bracket, preview = null, onBack }) {
  const slot = (m) => h('div', { class: `match-slot${m.me ? ' me' : ''}` },
    h('span', { class: m.winner === m.a ? 'win' : '' }, m.a ?? '?'),
    ' vs ',
    h('span', { class: m.winner === m.b ? 'win' : '' }, m.b ?? '?'),
    m.score ? ` (${m.score})` : '');
  const view = bracket ?? (preview && { semis: preview.semis, final: { a: null, b: null, winner: null } });
  return h('section', { class: 'screen bracket' },
    backTop(onBack),
    h('h2', {}, '토너먼트 대진표'),
    view
      ? [!bracket && h('p', { class: 'bracket-note' }, `현재 순위 기준 예상이에요. 정규 리그 9경기가 끝나면 확정돼요 (${preview.left}경기 남음).`),
        h('h3', {}, '4강'), ...view.semis.map(slot), h('h3', {}, '결승'), slot(view.final),
        !bracket && h('p', { class: 'bracket-note' }, '1위 vs 4위, 2위 vs 3위로 붙고 이긴 두 명이 결승에서 만나요.')]
      : h('p', {}, '정규 리그 9경기가 끝나면 상위 4명이 진출합니다.'));
}

/** 경기 후 상황 정리판: 이번 라운드 결과(내 경기 먼저) + 순위표(변동 화살표, 오르내린 팀은 제자리로 미끄러지며 하이라이트) */
export function recapPanel(recap, { animate = true } = {}) {
  const ROW_H = 30;
  const games = recap.games.map((g, i) => {
    const win = g.winner === 0 ? 'win' : g.mine ? 'lose' : '';
    return h('li', { class: `rg${g.mine ? ' mine' : ''}${win ? ` ${win}` : ''}`, style: animate ? `animation-delay:${i * 110}ms` : null },
      h('b', { class: g.winner === g.a ? 'w' : '' }, g.aName), h('em', {}, `${g.sa} : ${g.sb}`), h('b', { class: g.winner === g.b ? 'w' : '' }, g.bName),
      g.mine && h('small', {}, g.winner === 0 ? '승' : '패'));
  });
  const rows = recap.rows.map((t) => {
    const dir = t.delta > 0 ? 'up' : t.delta < 0 ? 'down' : 'same';
    const mark = t.delta > 0 ? `▲${t.delta}` : t.delta < 0 ? `▼${-t.delta}` : '–';
    return h('div', { class: `rr ${dir}${t.me ? ' me' : ''}`, style: `--dy:${t.delta * ROW_H}px;${animate ? ` animation-delay:${400 + games.length * 110}ms` : ''}` },
      h('span', { class: 'rk' }, t.rank), h('span', { class: 'mv' }, mark), h('span', { class: 'nm' }, t.name),
      h('span', {}, `${t.points}점`), h('span', {}, `${t.wins}승 ${t.losses}패`));
  });
  return h('div', { class: `recap${animate ? ' animate' : ''}` },
    h('h3', {}, `${recap.round}라운드 결과`), h('ul', { class: 'recap-games' }, ...games),
    h('h3', {}, '순위 변동'), h('div', { class: 'recap-table', role: 'table', 'aria-label': '순위표' }, ...rows));
}

/** 경기 요약 카드: 판정 분포 + 카운터·최장 랠리·필살기, 개인 최고와 신기록 배지 */
export function summaryPanel(summary, records = null, broken = []) {
  const pct = (v) => (v == null ? '–' : `${Math.round(v * 100)}%`);
  const isNew = (id) => broken.includes(id);
  const best = (txt) => (records ? h('small', {}, txt) : ''); // 훈련 경기 등 기록 비반영 경기는 최고 기록 줄 없음
  const cell = (id, label, value, bestText) => h('div', { class: `sum-cell${isNew(id) ? ' new' : ''}` },
    h('span', {}, label), h('b', {}, value), isNew(id) ? h('em', {}, '신기록!') : best(bestText));
  return h('div', { class: 'summary', role: 'group', 'aria-label': '경기 요약' },
    h('h3', {}, '경기 요약'),
    h('p', { class: 'sum-grades' },
      h('span', { class: 'g-perfect' }, `PERFECT ${summary.perfect}`), h('span', { class: 'g-good' }, `GOOD ${summary.good}`),
      h('span', { class: 'g-bad' }, `BAD ${summary.bad}`), h('span', { class: 'g-miss' }, `MISS ${summary.miss}`)),
    h('div', { class: 'sum-grid' },
      cell('perfectRate', RECORD_LABELS.perfectRate, pct(summary.perfectRate), summary.taps >= MIN_TAPS_FOR_RATE ? `최고 ${pct(records?.bestPerfectRate)}` : `최고 ${pct(records?.bestPerfectRate)} (${MIN_TAPS_FOR_RATE}타 이상만 갱신)`),
      cell('rally', RECORD_LABELS.rally, `${summary.longestRally}회`, `최고 ${records?.bestRally ?? 0}회`),
      cell('counters', RECORD_LABELS.counters, `${summary.counters}회`, `최고 ${records?.bestCounters ?? 0}회`),
      cell('specials', RECORD_LABELS.specials, `${summary.specials}회`, `최고 ${records?.bestSpecials ?? 0}회`)));
}

/** 결과 등급(별 0~3): 이기면 점수 차로 1~3개, 지면 0개 (점수 차가 2점 이하면 '접전' 표시) */
export function resultStars(result) {
  if (!result.won) return 0;
  const gap = result.score.me - result.score.opp;
  return gap >= 7 ? 3 : gap >= 4 ? 2 : 1;
}
function resultHero(result, animate) {
  const n = resultStars(result);
  const close = !result.won && !result.forfeit && result.score.opp - result.score.me <= 2;
  const confetti = result.won && animate ? h('div', { class: 'confetti', 'aria-hidden': 'true' }, ...Array.from({ length: 14 }, (_, i) => h('i', { style: `--i:${i}` }))) : '';
  return h('div', { class: `res-hero ${result.won ? 'won' : 'lost'}${animate ? ' animate' : ''}` },
    h('div', { class: 'rays', 'aria-hidden': 'true' }), confetti,
    h('h2', { class: result.won ? 'res-win' : 'res-lose' }, result.won ? '승리!' : result.forfeit ? '기권패' : '패배…'),
    h('div', { class: 'res-stars', role: 'img', 'aria-label': `별 ${n}개` }, ...[0, 1, 2].map((i) => h('i', { class: i < n ? 'on' : '', style: `--i:${i}` }))),
    close && h('small', { class: 'res-close' }, '아깝다! 접전'),
    h('p', { class: 'score' }, h('b', { class: 'sc-me' }, String(result.score.me)), ' : ', h('b', { class: 'sc-opp' }, String(result.score.opp))),
    result.gained != null && h('p', { class: 'gain' }, `획득 포인트 +${result.gained}`));
}

export function resultScreen({ result, onNext, reward = null, animate = true }) {
  return h('section', { class: `screen result ${result.won ? 'is-win' : 'is-lose'}` },
    resultHero(result, animate),
    result.training && h('p', { class: 'quote' }, '훈련 경기 — 순위·개인 기록에는 반영되지 않아요'),
    result.revenge && h('p', { class: 'quote' }, '라이벌 설욕전 — 순위에는 영향이 없어요'),
    result.rivalPt > 0 && h('p', { class: 'win' }, `라이벌 격파! 계승 포인트 +${result.rivalPt}pt`),
    result.summary && summaryPanel(result.summary, result.records ?? null, result.broken ?? []),
    result.recap && recapPanel(result.recap, { animate }),
    result.rewarded && h('p', { class: 'win' }, `보상 지급! 포인트 +${result.gained} 추가`),
    result.story && storyBubbles(result.story.lines), // 라이벌전: 상대의 승리/패배 대사 (진 경우 주인공의 "…다시." 까지)
    !result.won && !result.story && h('p', { class: 'quote' }, `“${CATCHPHRASE}” — ${PROTAGONIST.name}`), // 그 밖의 패배: 주인공의 입버릇
    reward && btn(reward.label, reward.onClick),
    btn('계속', onNext, 'primary'));
}

export function matchScreen({ oppName, oppStyle = '', oppTags = null, canvas, onQuit, quitLabel = '포기', onSwing = null, ticker = false }) {
  const oppScore = h('span', { class: 'opp-score' }, '0');
  const meScore = h('span', { class: 'me-score' }, '0');
  // 점수판: '나'와 '상대'를 라벨·색으로 구분. 점수를 딴 쪽은 +1 이 튀어 오른다. 서브권은 ● 점
  const oppPlus = h('span', { class: 'plus' }, ''); const mePlus = h('span', { class: 'plus' }, '');
  const oppServe = h('i', { class: 'srv' }, ''); const meServe = h('i', { class: 'srv' }, '');
  const oppPanel = h('div', { class: 'panel opp', 'aria-label': '상대 점수' }, h('div', { class: 'who' }, oppServe, '상대'), oppScore, oppPlus);
  const mePanel = h('div', { class: 'panel me', 'aria-label': '내 점수' }, h('div', { class: 'who' }, meServe, '나'), meScore, mePlus);
  const incoming = h('div', { class: 'incoming', 'aria-live': 'polite' }, '');
  const laneChip = h('div', { class: 'lane-chip' }, '');
  // 상성 안내(작게, 코트 아래 모서리): 탑스핀 > 커트 > 일반 > 탑스핀. 색은 공/버튼 색과 같다
  const rps = h('div', { class: 'rps', 'aria-label': '상성: 탑스핀은 커트에, 커트는 일반에, 일반은 탑스핀에 강함' },
    ...[['topspin', SHOT_TYPES.topspin], ['cut', SHOT_TYPES.cut], ['normal', SHOT_TYPES.normal], ['topspin', SHOT_TYPES.topspin]].flatMap(([k, t], i) => [
      i > 0 && h('i', { class: 'arrow' }, '›'), h('b', { class: `k ${k}`, style: `color:${t.color}` }, t.label)]));
  const pbTitle = h('b', {}, ''); const pbDetail = h('span', {}, ''); const pbTip = h('small', {}, '');
  const pointBanner = h('div', { class: 'point-banner', 'aria-live': 'assertive' }, pbTitle, pbDetail, pbTip);
  const judge = h('div', { class: 'judge' }, '');
  const tip = h('div', { class: 'tip', 'aria-live': 'polite' }, '');
  const coachHead = h('div', { class: 'coach-head' }, ''); const coachText = h('div', { class: 'coach-text' }, '');
  const coachGoals = h('div', { class: 'coach-goals' }, ''); const coachFb = h('div', { class: 'coach-feedback' }, '');
  const coachCv = h('canvas', { class: 'coach-diagram', width: DIAGRAM_W, height: DIAGRAM_H, 'aria-hidden': 'true' }); coachCv.width = DIAGRAM_W; coachCv.height = DIAGRAM_H;
  const coachG = coachCv.getContext?.('2d'); if (coachG) coachG.imageSmoothingEnabled = false;
  let coachDiagram = null;
  const coach = h('div', { class: 'coach', 'aria-live': 'polite' }, coachHead, h('div', { class: 'coach-body' }, coachCv, h('div', { class: 'coach-main' }, coachText, coachGoals, coachFb)));
  // 샷 선택 바(간단 조작): 공이 오기 전에 미리 고르는 큰 버튼. 마지막 선택이 유지된다
  const shotBtns = {};
  const bar = h('div', { class: 'shotbar', role: 'group', 'aria-label': '샷 종류 선택' },
    SHOT_ORDER.map((k) => {
      const t = SHOT_TYPES[k];
      // 버튼을 누르는 순간(pointerdown)이 곧 스윙: onclick 은 손을 뗄 때(80~150ms 뒤)라 PERFECT 가 거의 불가능해진다.
      // 키보드(Enter/Space)로 누른 click(detail 0)만 별도로 받는다. 터치 뒤의 click 은 무시.
      shotBtns[k] = h('button', {
        class: 'shot-btn', type: 'button', 'data-shot': k, style: `--c:${t.color}`,
        onpointerdown: (ev) => { ev?.preventDefault?.(); onSwing?.(k); },
        onclick: (ev) => { if (ev?.detail === 0) onSwing?.(k); },
      },
        h('b', {}, t.label), h('em', {}, t.tag), h('small', {}, t.desc));
      return shotBtns[k];
    }));
  // 첫 경기 안내 오버레이: 화면 전체를 덮어 아래(코트·샷 버튼)로 터치가 새지 않는다. '다음'(click)으로만 넘어간다
  const gTitle = h('b', { class: 'g-title' }, ''); const gStep = h('small', { class: 'g-step' }, ''); const gText = h('p', { class: 'g-text' }, '');
  let guideNext = null; let guideSkip = null;
  const gNext = h('button', { class: 'btn primary g-next', type: 'button', onclick: () => guideNext?.() }, '다음');
  const gSkip = h('button', { class: 'btn g-skip', type: 'button', onclick: () => guideSkip?.() }, '안내 건너뛰기');
  const gHole = h('div', { class: 'spot-hole off' }); const gCard = h('div', { class: 'guide-card', 'data-pos': 'high' }, gStep, gTitle, gText, gNext, gSkip);
  const guide = h('div', { class: 'guide', role: 'dialog', 'aria-live': 'assertive' }, gHole, gCard);
  const guideTargets = { shotbar: bar, court: canvas, incoming }; // 안내가 가리킬 수 있는 요소
  // 리그전 속보 한 줄: 같은 라운드 다른 경기 스코어가 '오순자 2-1 김탁구' 식으로 흘러간다. 득점하면 그 경기로 넘어가 득점한 쪽이 반짝
  const tkA = h('b', { class: 'tk-a' }, ''); const tkS = h('em', { class: 'tk-sc' }, ''); const tkB = h('b', { class: 'tk-b' }, '');
  const tkTag = h('small', { class: 'tk-tag' }, ''); const tkIdx = h('small', { class: 'tk-idx' }, '');
  const tickerEl = ticker ? h('div', { class: 'ticker', role: 'status', 'aria-label': '리그 다른 경기 속보' }, h('span', { class: 'tk-live' }, '속보'), h('span', { class: 'tk-line' }, tkA, tkS, tkB), tkTag, tkIdx) : null;
  let tkN = 0;
  const badge = h('div', { class: 'serve-badge' }, '');
  const banner = h('div', { class: 'serve-banner', 'aria-live': 'polite' }, '');
  let flashes = 0; let pops = 0; let banners = 0; let presses = 0; let judgeN = 0;
  return {
    // 캔버스를 화면 폭 가득 쓰고, 점수·상대 정보·판정·포기는 캔버스 위 오버레이, 힌트는 캔버스 아래
    el: h('section', { class: 'screen match' },
      h('div', { class: 'match-stage' },
        canvas,
        h('div', { class: 'hud' },
          // 윗줄: [빈칸 | 상대 이름·칩 | 포기]. 포기 버튼을 흐름 안에 둬서 점수판·칩과 겹치지 않는다
          h('div', { class: 'hud-top' },
            h('span', { class: 'hud-side', 'aria-hidden': 'true' }),
            h('div', { class: 'opp-info' }, h('b', { class: 'opp-name' }, oppName),
              // 특징 칩: 라이벌 / 플레이 스타일(커트 위주·올라운더) / 실력대. (oppTags 없으면 예전처럼 한 줄 설명)
              h('div', { class: 'opp-tags' }, ...(oppTags ?? (oppStyle ? [{ label: oppStyle, kind: 'all' }] : [])).map((t) => h('span', { class: `opp-tag ${t.kind}` }, t.label)))),
            h('button', { class: 'btn quit', type: 'button', onclick: onQuit }, quitLabel)),
          h('div', { class: 'scoreboard' }, oppPanel, h('span', { class: 'vs' }, ':'), mePanel),
          // 판정·공 종류·코스 라벨은 고정 px 가 아니라 점수판 아래로 흐른다 (이름·칩이 두 줄이 돼도 안 겹침)
          h('div', { class: 'hud-sub' }, badge, judge, incoming, laneChip)),
        banner, pointBanner, rps,
        // 힌트는 캔버스 아래 칸이 아니라 캔버스 위에 겹쳐 표시 (비어 있어도 자리를 차지하던 빈 줄 제거)
        tip),
      tickerEl, bar, coach, guide),
    /** 속보 한 줄 갱신: v = { aName, bName, sa, sb, done, flash('a'|'b'|null), index, total } */
    setTicker(v) {
      if (!tickerEl || !v) return;
      tkN += 1;
      tkA.textContent = v.aName; tkB.textContent = v.bName; tkS.textContent = `${v.sa}-${v.sb}`;
      tkA.className = `tk-a${v.flash === 'a' ? ` hot h${tkN % 2}` : ''}`; tkB.className = `tk-b${v.flash === 'b' ? ` hot h${tkN % 2}` : ''}`;
      tkTag.textContent = v.done ? '종료' : v.flash ? '득점!' : ''; tkIdx.textContent = `${v.index}/${v.total}`;
      tickerEl.className = `ticker${v.done ? ' done' : ''}${v.flash && !v.done ? ' goal' : ''}`;
    },
    /** 첫 경기 안내 한 페이지: { step: '1/3', title, text, last, onNext, onSkip }. 멈춘 동안 화면을 덮는다 */
    showGuide({ step, title, text, last = false, target = null, onNext, onSkip }) {
      gStep.textContent = step; gTitle.textContent = title; gText.textContent = text; gNext.textContent = last ? '시작!' : '다음';
      guideNext = onNext; guideSkip = onSkip; guide.className = 'guide on';
      placeSpotlight({ hole: gHole, card: gCard, target: guideTargets[target] ?? null }); // 가리킬 대상에 하이라이트 박스
    },
    hideGuide() { guide.className = 'guide'; guideNext = null; guideSkip = null; },
    get guideOpen() { return guide.className.includes('on'); },
    /** 포기/나가기 버튼과 같은 동작 (Android 백키 등 외부에서 호출) */
    quit() { onQuit?.(); },
    setTip(text) { tip.textContent = text; tip.className = text ? 'tip on' : 'tip'; },
    /** 샷 선택 바: 간단 조작에서만 보인다 */
    setShotBar(visible) { bar.className = visible ? 'shotbar on' : 'shotbar'; },
    /** 누른 버튼 잠깐 반짝 (선택 상태는 남기지 않는다: 샷 종류는 매번 상대 공을 보고 새로 정한다) */
    flashShot(key) { presses += 1; for (const [k, el] of Object.entries(shotBtns)) el.className = `shot-btn${el.className.includes('hint') ? ' hint' : ''}${k === key ? ` press p${presses % 2}` : ''}`; },
    /** 튜토리얼: 눌러야 할 버튼을 반짝이게 */
    setShotHint(key) { for (const [k, el] of Object.entries(shotBtns)) { const press = el.className.match(/ press p[01]/)?.[0] ?? ''; el.className = `shot-btn${press}${k === key ? ' hint' : ''}`; } },
    /** 튜토리얼 설명 그림(룰 설명과 같은 도트 다이어그램). id 가 없으면 그림 칸을 숨긴다 */
    setCoachDiagram(id) { coachDiagram = id; coachCv.className = id ? 'coach-diagram on' : 'coach-diagram'; },
    drawCoachDiagram(t, mode) { if (coachDiagram && coachG) drawRuleDiagram(coachG, coachDiagram, t, mode); },
    get coachDiagram() { return coachDiagram; },
    /** 튜토리얼 코치 패널: v = tutorial.view (null 이면 숨김) */
    setCoach(v) {
      if (!v) { coach.className = 'coach'; return; }
      coach.className = v.completed ? 'coach on done' : 'coach on';
      coachHead.textContent = v.completed ? '튜토리얼 완료!' : `STEP ${v.index + 1}/${v.total} · ${v.title}`;
      coachText.textContent = v.completed ? '모든 조작을 익혔어요. 잠시 뒤 다음 화면으로 갑니다.' : v.text;
      coachGoals.textContent = v.goals.map((g) => `${g.label} ${g.got}/${g.need}`).join('   ');
      coachFb.textContent = v.feedback;
    },
    /** 항상 보이는 서브 배지: 지금 서브 차례가 누구인지 */
    setServe(side) {
      badge.textContent = side === 'me' ? '내 서브' : side === 'opp' ? '상대 서브' : '';
      badge.className = `serve-badge ${side ?? ''}`.trim();
    },
    /** 서브 차례가 시작될 때 크게 알림 (두 애니메이션을 번갈아 써서 연속으로도 다시 재생된다) */
    flashServe(side, mode = 'simple') {
      flashes += 1;
      banner.textContent = side === 'me' ? (mode === 'simple' ? '내 서브!  샷 버튼을 눌러요' : '내 서브!  화면을 탭하세요') : '상대 서브';
      banner.className = `serve-banner show ${side} f${flashes % 2}`;
      // 동작 줄이기 환경에서는 CSS 애니메이션이 꺼져 배너가 영원히 남는다 → 타임아웃으로 확실히 숨긴다
      clearTimeout(banner._hideT);
      banner._hideT = setTimeout(() => { banner.className = 'serve-banner'; }, 1700);
    },
    setScore(me, opp, server) {
      meScore.textContent = String(me); oppScore.textContent = String(opp);
      meServe.textContent = server === 'me' ? '●' : ''; oppServe.textContent = server === 'opp' ? '●' : '';
    },
    /** 점수를 딴 쪽 패널을 강조하고 +1 을 띄운다 (두 클래스를 번갈아 써서 연속 득점도 다시 재생) */
    flashScore(side) {
      pops += 1; const [on, off, plus, other] = side === 'me' ? [mePanel, oppPanel, mePlus, oppPlus] : [oppPanel, mePanel, oppPlus, mePlus];
      on.className = `panel ${side} scored p${pops % 2}`; off.className = `panel ${side === 'me' ? 'opp' : 'me'}`;
      plus.textContent = '+1'; other.textContent = '';
    },
    /** 득점/실점 배너: p = describePoint 결과 {tone,title,detail,tip} (null 이면 숨김) */
    setPoint(p) {
      if (!p) { pointBanner.className = 'point-banner'; pbTitle.textContent = ''; pbDetail.textContent = ''; pbTip.textContent = ''; return; }
      banners += 1;
      pbTitle.textContent = p.title; pbDetail.textContent = p.detail; pbTip.textContent = p.tip ?? '';
      pointBanner.className = `point-banner show ${p.tone} b${banners % 2}`;
    },
    /** 날아오는 상대 공 종류 칩 (간단 조작). text 가 비면 숨김. key: 색 */
    /** 코스 마커 라벨 (간단 조작): lane 이 null 이면 숨김. 코트를 탭하면 바뀌고, 버튼 스윙이 이 코스로 나간다 */
    setLane(lane) { laneChip.textContent = ''; laneChip.className = lane ? `lane-chip ${lane}` : 'lane-chip'; }, // '코스: …' 문구는 튜토리얼로 배우므로 표시하지 않는다
    /** 상성 안내 표시 여부 (간단 조작·본 경기에서만) */
    setRps(visible) { rps.className = visible ? 'rps on' : 'rps'; },
    setIncoming(text, key = null) { incoming.textContent = text; incoming.className = text ? `incoming on ${key ?? ''}`.trim() : 'incoming'; },
    /** 판정 문구. kind(perfect/good/bad/miss)별 색, perfect 는 크게 튀어 오른다 (두 클래스를 번갈아 써서 연속으로도 재생) */
    setJudge(text, kind = '') { judgeN += 1; judge.textContent = text; judge.className = text && kind ? `judge ${kind} j${judgeN % 2}` : 'judge'; },
  };
}

export function tutorialDoneScreen({ onPlay, onAgain, onTitle, hasSave, mode }) {
  const simple = mode !== 'advanced';
  return h('section', { class: 'screen tutorial-done' },
    h('h2', {}, '튜토리얼 완료!'),
    h('p', { class: 'quote' }, simple ? '타이밍 · 코스 · 샷 고르기 · 상성까지 모두 익혔어요.' : '탭 타이밍 · 코스 · 탑스핀/커트 · 파워까지 모두 익혔어요.'),
    h('ul', {}, ...(simple ? [
      '띠 안에서 샷 버튼, 띠 한가운데의 밝은 줄은 PERFECT',
      '코트 탭 = 코스 (왼쪽 · 가운데 · 오른쪽), 샷 버튼을 누르는 순간 = 스윙',
      '상대 공을 보고 고르기: 탑스핀 > 커트 > 일반 > 탑스핀',
    ] : [
      '노란 띠 안에서 탭, 붉은 띠 한가운데는 PERFECT',
      '탭 위치 = 코스 (왼쪽 · 가운데 · 오른쪽)',
      '위로 쓸기 = 탑스핀, 아래로 쓸기 = 커트',
      '길게 쓸수록 강한 샷 (너무 세면 아웃)',
    ]).map((t) => h('li', {}, t))),
    btn(hasSave ? '내 시즌으로 가기' : '새로 시작하기', onPlay, 'primary'),
    btn('튜토리얼 다시 하기', onAgain),
    btn('타이틀로 이동', onTitle));
}

/** 말풍선 목록: [{who, text}] — 주인공은 오른쪽(노랑), 그 밖의 인물은 왼쪽 */
function storyBubbles(lines) {
  return h('div', { class: 'bubbles' }, lines.map((l, i) => {
    const me = l.who === PROTAGONIST.name;
    return h('div', { class: `bubble-row${me ? ' me' : ''}` }, portraitUrl(l.who) && portrait(null, me ? 'me' : 'opp', l.who),
      h('div', { class: `bubble${me ? ' me' : ''}`, style: `--i:${i}` }, h('b', {}, l.who), h('p', {}, `“${l.text}”`)));
  }));
}

/** 라이벌전 직전 컷: 라이벌 소개(이름·별명·나이·한 줄 설명) + 대사. 시작 버튼으로 경기 화면으로 */
export function rivalCardScreen({ rival, lines, first, onStart, record = '' }) {
  return h('section', { class: 'screen rival-card' },
    h('small', { class: 'rc-tag' }, first ? '라이벌 첫 등장' : '라이벌전'),
    portrait(PALETTES.rival, 'opp big', rival.name),
    h('h2', {}, rival.name),
    h('p', { class: 'rc-nick' }, `“${rival.nickname}” · ${rival.age}세`),
    h('p', { class: 'rc-role' }, rival.role),
    h('p', { class: 'rc-blurb' }, rival.blurb),
    record && h('p', { class: 'rc-record' }, record),
    storyBubbles(lines),
    btn('경기 시작', onStart, 'primary'));
}

/** 시즌 중 스토리 컷(연패·중반·관계·결승): 한 장 */
export function storyBeatScreen({ beat, onNext }) {
  return h('section', { class: 'screen story-beat-screen' },
    h('small', { class: 'sb-tag' }, `${beat.leagueTitle} · ${beat.label}`),
    storyArt(beat.league),
    h('h2', {}, beat.title),
    ...beat.text.split('\n').map((t) => h('p', { class: 'sb-text' }, t)),
    beat.quote && h('p', { class: 'quote' }, `“${beat.quote}” — ${PROTAGONIST.name}`),
    btn('계속', onNext, 'primary'));
}

/**
 * 멀티플레이 로비. 구조:
 *  - 'nick'    : 첫 진입 — 닉네임을 한 번 정한다 (정하면 잠겨서 바꿀 수 없다)
 *  - 'hub'     : 메인 — [⚡ 빠른 대전](랜덤 매칭) / [👥 친구랑 하기]
 *  - 'friends' : 친구랑 하기 — 방 만들기(제목·비밀번호) + 열린 방 목록(🔒 비밀번호 방)
 *  - 'hosting' · 'joining' · 'syncing' · 'matching' : 연결 중 화면 (취소 가능)
 * setMode('menu') 는 "지금 있던 메인 화면으로"(닉네임 전이면 nick, 친구 화면에서 시작했으면 friends, 아니면 hub).
 * 화면은 한 번 만들고 setMode 로 바꾼다 (입력 중인 제목·비밀번호가 사라지지 않게).
 */
export function multiScreen({ onSetNick = () => {}, onHost, onPick = () => {}, onQuick = () => {}, onFriends = () => {}, onHub = () => {}, onRefresh = () => {}, onCancel, onBack, nick = '', prefill = '' }) {
  const status = h('p', { class: 'net-status', 'aria-live': 'polite' }, '');
  const input = (cls, attrs) => h('input', { class: cls, type: 'text', autocomplete: 'off', spellcheck: 'false', ...attrs });
  // ---- 닉네임 정하기 (첫 진입 1회, 이후 잠금) ----
  const nickInput = input('nick-input', { maxlength: '12', placeholder: '닉네임 (2~12자)', 'aria-label': '닉네임', value: prefill });
  const nickBox = h('div', { class: 'net-nick' },
    h('p', { class: 'hint' }, '멀티플레이에서 쓸 닉네임을 정해요.'),
    h('p', { class: 'hint warn' }, '한 번 정하면 바꿀 수 없고, 이미 다른 사람이 쓰는 닉네임은 쓸 수 없어요.'),
    nickInput, btn('닉네임 정하기', () => onSetNick(String(nickInput.value ?? '').trim()), 'primary'));
  const nickLabel = h('div', { class: 'nick-badge' }, '');
  const setNickLabel = (n) => { nickLabel.textContent = n ? `내 닉네임: ${n} 🔒` : ''; };
  // ---- 메인: 빠른 대전 / 친구랑 하기 ----
  const hubBox = h('div', { class: 'net-hub' },
    nickLabel,
    // 카드형: 안쪽 버튼이 카드 전체를 덮어 어디를 눌러도 선택된다 (버튼 글자는 제목만, 설명·아이콘은 카드 안의 별도 요소)
    h('div', { class: 'mode-card quick' }, h('span', { class: 'mc-ico', 'aria-hidden': 'true' }, '⚡'), btn('빠른 대전', () => onQuick(), 'card-btn'), h('small', {}, '랜덤 상대와 바로 한 판')),
    h('div', { class: 'mode-card friends' }, h('span', { class: 'mc-ico', 'aria-hidden': 'true' }, '👥'), btn('친구랑 하기', () => { api.showHome('friends'); onFriends(); }, 'card-btn'), h('small', {}, '방을 만들거나 친구 방에 들어가요 · 비밀번호 가능')));
  // ---- 친구랑 하기 ----
  const titleInput = input('title-input', { maxlength: '20', placeholder: '방 제목 (예: 금요일 탁구)', 'aria-label': '방 제목' });
  const pwInput = input('pw-input', { maxlength: '12', placeholder: '비밀번호 (선택, 4~12자)', 'aria-label': '방 비밀번호 (비워 두면 누구나 입장)' });
  const roomList = h('div', { class: 'room-list', 'aria-live': 'polite' });
  const joinPw = input('pw-input join-pw', { maxlength: '12', placeholder: '비밀번호', 'aria-label': '입장 비밀번호' });
  const joinLabel = h('span', { class: 'join-pw-label' }, '');
  let pendingCode = null;
  const pwPrompt = h('div', { class: 'pw-prompt hidden' }, joinLabel, joinPw,
    btn('입장', () => { if (pendingCode) onPick(pendingCode, String(joinPw.value ?? '').trim()); }, 'primary'),
    btn('취소', () => { pendingCode = null; joinPw.value = ''; pwPrompt.className = 'pw-prompt hidden'; }));
  const friendsBox = h('div', { class: 'net-friends' },
    h('div', { class: 'join-row' }, titleInput, pwInput, btn('방 만들기', () => onHost(String(titleInput.value ?? '').trim(), String(pwInput.value ?? '').trim()), 'primary')),
    h('div', { class: 'room-head' }, h('span', {}, '친구가 만든 방'), btn('새로고침', onRefresh)),
    pwPrompt, roomList);
  // ---- 연결 중 ----
  const roomName = h('div', { class: 'room-name', 'aria-label': '내 방' }, '');
  const lockNote = h('p', { class: 'hint lock-note' }, '🔒 비밀번호 방이에요. 친구에게 비밀번호를 알려 주세요.');
  const waiting = h('div', { class: 'net-wait' }, h('p', { class: 'hint wait-hint' }, '친구가 목록에서 이 방을 누르면 시작해요'), roomName, lockNote, btn('취소', onCancel));
  const busy = h('div', { class: 'net-busy' }, btn('취소', onCancel));
  const backBtn = btn('뒤로', () => api.back());
  const el = h('section', { class: 'screen multi' },
    h('h2', {}, '멀티플레이'),
    h('p', { class: 'quote' }, '실시간 1:1 탁구 대전'),
    versusBanner(),
    status, nickBox, hubBox, friendsBox, waiting, busy, backBtn);
  const show = (node, on) => { node.className = `${node.className.replace(/\s*\bhidden\b/g, '')}${on ? '' : ' hidden'}`; };
  let locked = nick; let home = nick ? 'hub' : 'nick'; let mode = home;
  setNickLabel(nick);
  const MSG = { hosting: '상대를 기다리는 중…', joining: '방에 연결하는 중…', syncing: '시계를 맞추는 중…', matching: '랜덤 상대를 찾는 중…' };
  const api = {
    el, nickInput, titleInput, pwInput,
    /** 닉네임을 잠그고 메인으로 */
    lockNick(n) { locked = n; setNickLabel(n); if (home === 'nick') home = 'hub'; },
    get lockedNick() { return locked; },
    /** 메인 화면(nick/hub/friends)으로. 'friends' 를 고르면 다음 setMode('menu') 도 친구 화면으로 돌아온다 */
    showHome(which) { home = which === 'friends' ? 'friends' : which === 'nick' ? 'nick' : 'hub'; api.setMode('menu'); },
    /** 뒤로: 친구 화면이면 메인으로, 메인/닉네임이면 멀티 나가기 */
    back() { if (mode === 'friends') { home = 'hub'; api.setMode('menu'); onHub(); } else onBack(); },
    /** rooms: [{code,title,host,lock}] 또는 null(불러오는 중) */
    setRooms(rooms, failed = false) {
      roomList.textContent = '';
      if (failed) { roomList.appendChild(h('p', { class: 'hint err' }, '방 목록을 불러오지 못했어요. 새로고침을 눌러 주세요.')); return; }
      if (rooms == null) { roomList.appendChild(h('p', { class: 'hint' }, '방 목록 불러오는 중…')); return; }
      if (!rooms.length) { roomList.appendChild(h('p', { class: 'hint' }, '열린 방이 없어요. 방을 만들어 보세요!')); return; }
      for (const r of rooms) {
        roomList.appendChild(h('button', { class: `room-item${r.lock ? ' locked' : ''}`, type: 'button', 'data-lock': r.lock ? '1' : '0',
          onclick: () => {
            if (!r.lock) { onPick(r.code, ''); return; }
            pendingCode = r.code; joinLabel.textContent = `🔒 ${r.title}`; joinPw.value = ''; pwPrompt.className = 'pw-prompt';
          } },
        h('span', { class: 'room-title' }, r.lock ? '🔒 ' : '', r.title, h('small', { class: 'room-host' }, ` · ${r.host ?? '방장'}`)), h('span', { class: 'room-go' }, '입장')));
      }
    },
    get mode() { return mode; },
    get home() { return home; },
    setMode(m, { title = '', message = '', locked: roomLocked = false } = {}) {
      const eff = m === 'menu' ? (locked ? (home === 'nick' ? 'hub' : home) : 'nick') : m;
      mode = eff;
      if (eff !== 'friends') { pendingCode = null; pwPrompt.className = 'pw-prompt hidden'; }
      show(nickBox, eff === 'nick'); show(hubBox, eff === 'hub'); show(friendsBox, eff === 'friends');
      show(waiting, eff === 'hosting'); show(busy, eff === 'joining' || eff === 'syncing' || eff === 'matching');
      show(backBtn, eff === 'nick' || eff === 'hub' || eff === 'friends');
      show(lockNote, eff === 'hosting' && roomLocked);
      roomName.textContent = title;
      status.textContent = message || MSG[eff] || '';
      status.className = `net-status${message && m === 'menu' ? ' err' : ''}`;
    },
  };
  api.setMode('menu');
  return api;
}

/** 멀티플레이 결과. status: ''(대기) | 'wait'(내가 한 번 더 눌렀다) | 'asked'(상대가 한 번 더 하자고 한다) | 'gone'(상대가 나갔다) */
export function netResultScreen({ won, score, peerName, onAgain, onExit }) {
  const again = btn('한 번 더', onAgain, 'primary'); const note = h('p', { class: 'net-status', 'aria-live': 'polite' }, '');
  const el = h('section', { class: `screen result net-result ${won ? 'is-win' : 'is-lose'}` },
    resultHero({ won, score, gained: null }, true),
    h('p', {}, `상대: ${peerName || '상대'}`), note, again, btn('나가기', onExit));
  return {
    el,
    setStatus(status) {
      note.textContent = status === 'wait' ? '상대가 수락하길 기다리는 중…' : status === 'asked' ? '상대가 한 번 더 하자고 해요!' : status === 'gone' ? '상대가 나갔어요.' : '';
      if (status === 'gone' || status === 'wait') again.setAttribute('disabled', ''); else again.removeAttribute?.('disabled');
    },
  };
}

/**
 * 출석 보상 팝업: 7일 달력(받은 날 도장 · 오늘 칸 강조 · 7일차 큰 보상) + 받기 버튼.
 * onClaim() 은 { amount, day } 또는 null 을 돌려준다. 받고 나면 버튼이 '확인'으로 바뀌고 누르면 onClose.
 */
export function dailyModal({ status, onClaim, onClose }) {
  const cells = status.rewards.map((amt, i) => {
    const d = i + 1;
    const cls = d < status.day ? 'got' : d === status.day ? 'today' : '';
    return h('li', { class: `dl-cell ${cls}${d === 7 ? ' big' : ''}`.trim() },
      h('small', {}, `${d}일차`), h('span', { class: 'dl-coin', 'aria-hidden': 'true' }, d === 7 ? '🎁' : 'P'), h('b', {}, `+${amt}`));
  });
  const note = h('p', { class: 'dl-note' }, status.streak > 1 ? `연속 출석 ${status.streak}일째! 내일도 오면 이어져요.` : '매일 들어오면 보상이 커져요. 하루 거르면 1일차부터 다시!');
  const close = () => { el.remove(); onClose?.(); };
  let claimed = false; // h() 는 addEventListener 로 붙이므로 onclick=null 로는 못 뗀다 → 플래그로 한 번만
  const action = btn('보상 받기', () => {
    if (claimed) return;
    claimed = true;
    const got = onClaim();
    cells[status.day - 1].classList.add('got', 'stamp');
    note.textContent = got ? `스탯 포인트 +${got.amount} 획득!` : '오늘은 이미 받았어요.';
    action.textContent = '확인';
    action.addEventListener('click', close, { once: true });
  }, 'primary dl-claim');
  const el = h('div', { class: 'daily-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': '출석 보상' },
    h('div', { class: 'dl-card' },
      h('h2', { class: 'dl-title' }, '출석 보상'),
      h('ol', { class: 'dl-grid' }, ...cells),
      note, action));
  return el;
}

/** 경기 직전 VS 스플래시: 양쪽 초상이 미끄러져 들어오고 가운데 VS 가 찍힌 뒤 사라진다 (탭하면 즉시 닫힘). 장식 — 스크린리더에는 한 줄 요약만 */
export function versusSplash({ meName, oppName, oppSub = '', label = 'MATCH', rival = false, mePalette, oppPalette, onDone }) {
  const el = h('div', { class: `vs-splash${rival ? ' rival' : ''}`, role: 'status', 'aria-label': `${meName} 대 ${oppName}` },
    h('div', { class: 'vs-side me' }, portrait(mePalette, 'me', meName), h('b', {}, meName)),
    h('div', { class: 'vs-mid', 'aria-hidden': 'true' }, h('small', {}, label), h('em', {}, 'VS')),
    h('div', { class: 'vs-side opp' }, portrait(oppPalette, 'opp', oppName), h('b', {}, oppName), oppSub && h('small', {}, oppSub)));
  let done = false;
  const finish = () => { if (done) return; done = true; el.remove(); onDone?.(); };
  el.addEventListener('pointerdown', finish);
  return { el, finish };
}
