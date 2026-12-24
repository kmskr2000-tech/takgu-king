// 선수 도감 · 도전과 업적 · 연승 도전 · 저장 백업 화면. 데이터는 game/collection.js, game/backup.js
import { h } from './dom.js?v=1798101398';
import { FOES, SURVIVAL_WIN_SCORE } from '../game/collection.js?v=1798101398';
import { LEAGUE_NAMES } from '../game/season.js?v=1798101398';
import { RIVAL_STORY, PROTAGONIST } from '../game/story.js?v=1798101398';
import { LEAGUES } from '../core/index.js?v=1798101398';
import { portrait, namePalette } from './screens.js?v=1798101398';
import { PALETTES } from './sprites.js?v=1798101398';

const btn = (text, onclick, cls = '') => h('button', { class: `btn ${cls}`.trim(), type: 'button', onclick }, text);
const back = (onBack) => btn('돌아가기', onBack, 'back-top');
const bar = (value, goal) => h('span', { class: 'cbar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': goal, 'aria-valuenow': value }, h('i', { style: `width:${Math.round((value / goal) * 100)}%` }));
const face = (f, cls = 'opp') => portrait(f.rival ? PALETTES.rival : namePalette(f.name), cls, f.name);

export function dexScreen({ foes, onBack }) {
  const beaten = FOES.filter((f) => (foes[f.id]?.w ?? 0) > 0).length;
  return h('section', { class: 'screen dex' },
    back(onBack), h('h2', {}, '선수 도감'),
    h('div', { class: 'dex-total' }, h('b', {}, `${beaten} / ${FOES.length}`), h('small', {}, '이긴 상대'), bar(beaten, FOES.length)),
    ...LEAGUES.map((lg) => h('div', { class: 'dex-league' },
      h('h3', {}, LEAGUE_NAMES[lg]),
      h('div', { class: 'dex-grid' }, ...FOES.filter((f) => f.league === lg).map((f) => {
        const r = foes[f.id];
        return h('div', { class: `dex-card${f.rival ? ' rival' : ''}${r ? '' : ' unknown'}${r?.w ? ' beaten' : ''}` },
          r ? face(f) : h('span', { class: 'avatar', 'aria-hidden': 'true' }, '?'),
          h('b', {}, r ? f.name : f.rival ? '라이벌' : '???'),
          h('small', {}, r ? `${r.w}승 ${r.l}패` : '아직 못 만남'),
          r?.w > 0 && f.rival && h('p', {}, `“${RIVAL_STORY[lg].blurb}”`));
      })))));
}

export function goalsScreen({ weekly, achievements, onClaimWeekly, onClaimAchievement, onBack }) {
  const row = (g, onClaim, icon) => h('div', { class: `goal-row${g.claimed ? ' claimed' : g.done ? ' done' : ''}` },
    icon && h('span', { class: 'g-ico', 'aria-hidden': 'true' }, icon),
    h('div', { class: 'g-main' }, h('b', {}, g.label), g.desc && h('small', {}, g.desc), bar(g.value, g.goal), h('small', { class: 'g-num' }, `${g.value.toLocaleString()} / ${g.goal.toLocaleString()}${g.unit ?? ''}`)),
    g.claimed ? h('span', { class: 'g-got' }, '받음') : h('button', { class: `btn${g.done ? ' primary' : ''} g-claim`, type: 'button', disabled: g.done ? null : true, 'aria-label': `${g.label} 보상 ${g.reward}포인트 받기`, onclick: () => onClaim(g.id) }, `+${g.reward}P`));
  const order = (a) => (a.claimed ? 2 : a.done ? 0 : 1); // 받을 수 있는 것 먼저, 받은 것은 맨 아래
  return h('section', { class: 'screen goals-screen' },
    back(onBack), h('h2', {}, '도전과 업적'),
    h('h3', {}, `이번 주 도전 · ${weekly.daysLeft}일 남음`),
    ...weekly.goals.map((g) => row(g, onClaimWeekly, '📅')),
    h('p', { class: 'g-note' }, `세 가지를 모두 받으면 +${weekly.allBonus}P 추가`),
    h('h3', {}, `업적 ${achievements.filter((a) => a.done).length} / ${achievements.length}`),
    ...[...achievements].sort((a, b) => order(a) - order(b)).map((a) => row(a, onClaimAchievement, a.icon)));
}

export function survivalScreen({ run, foe, best, onStart, onGiveUp, onBack }) {
  return h('section', { class: 'screen survival' },
    back(onBack), h('h2', {}, '연승 도전'),
    h('div', { class: 'sv-score' }, h('div', {}, h('small', {}, '현재'), h('b', {}, `${run?.n ?? 0}연승`)), h('div', {}, h('small', {}, '최고'), h('b', {}, `${best}연승`))),
    h('div', { class: 'sv-card' },
      face(foe), h('small', {}, `${(run?.n ?? 0) + 1}번째 상대 · ${LEAGUE_NAMES[foe.league]}${foe.cycle > 1 ? ` · ${foe.cycle}바퀴째` : ''}`), h('b', {}, foe.name), foe.rival && h('em', {}, '라이벌')),
    h('p', { class: 'sv-rule' }, `${SURVIVAL_WIN_SCORE}점 단판. 한 번 지면 처음부터예요. 상대는 점점 강해져요.`),
    btn(run?.n ? '이어서 도전' : '도전 시작', onStart, 'primary'),
    run?.n > 0 && btn('여기서 그만두기', onGiveUp));
}

export function survivalResultScreen({ won, score, foe, result, onNext, onHome }) {
  return h('section', { class: `screen result survival-result ${won ? 'is-win' : 'is-lose'}` },
    h('div', { class: `res-hero ${won ? 'won' : 'lost'} animate` },
      h('div', { class: 'rays', 'aria-hidden': 'true' }),
      h('h2', { class: won ? 'res-win' : 'res-lose' }, won ? `${result.streak}연승!` : '도전 끝'),
      h('p', { class: 'score' }, h('b', { class: 'sc-me' }, String(score.me)), ' : ', h('b', { class: 'sc-opp' }, String(score.opp))),
      result.isBest && h('p', { class: 'gain' }, '최고 기록 갱신!')),
    h('p', { class: 'quote' }, won ? `${foe.name} 상대로 승리!` : `${foe.name} 앞에서 멈췄다. ${result.streak}연승으로 마감. “다시.” — ${PROTAGONIST.name}`),
    btn(won ? '다음 상대' : '처음부터 다시', onNext, 'primary'), btn('홈으로', onHome));
}

/** 체험판 끝: 앱 안내. 저장은 그대로 있고 코드로 옮길 수 있다 */
export function trialEndScreen({ storeUrl, survival = false, onBackup, onBack }) {
  return h('section', { class: 'screen survival trial-end' },
    h('h2', {}, '체험판은 여기까지'),
    h('div', { class: 'sv-card' }, portrait(null, 'opp', '차하늘'), h('small', {}, survival ? '4번째 상대부터' : '다음 무대 3부 리그'), h('b', {}, '“아저씨 몇 살이에요?”')),
    h('p', { class: 'sv-rule' }, '남은 네 리그와 라이벌, 이야기는 앱에서 이어져요. 지금까지의 저장은 지워지지 않아요.'),
    h('a', { class: 'btn primary', href: storeUrl, target: '_blank', rel: 'noopener' }, '앱에서 이어 하기'),
    btn('저장 코드 복사해서 옮기기', onBackup),
    btn(survival ? '홈으로' : '타이틀로', onBack));
}

export function backupScreen({ code, onImport, onBack, copy = (t) => globalThis.navigator?.clipboard?.writeText(t) }) {
  const out = h('textarea', { class: 'bk-text', readonly: true, rows: 4, 'aria-label': '백업 코드' }, code);
  const inp = h('textarea', { class: 'bk-text', rows: 4, placeholder: '백업 코드를 붙여 넣으세요', 'aria-label': '불러올 백업 코드' });
  const note = h('p', { class: 'g-note', role: 'status' }, '');
  return h('section', { class: 'screen backup' },
    back(onBack), h('h2', {}, '저장 백업'),
    h('h3', {}, '내보내기'), h('p', {}, '코드를 복사해 메모장이나 메신저에 보관하세요. 다른 기기에서 불러올 수 있어요.'), out,
    btn('코드 복사', async () => { try { await copy(code); note.textContent = '복사했어요.'; } catch { out.focus(); out.select(); note.textContent = '자동 복사가 안 돼요. 선택된 글자를 직접 복사해 주세요.'; } }, 'primary'),
    note,
    h('h3', {}, '불러오기'), h('p', {}, '이 기기의 진행 상황은 백업 내용으로 바뀌어요.'), inp,
    btn('불러오기', () => { if (!onImport(inp.value)) note.textContent = '코드가 올바르지 않아요. 처음부터 끝까지 복사했는지 확인해 주세요.'; }));
}
