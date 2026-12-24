// 웹 체험판 규칙: 스토어 주소가 있을 때만 아마추어 리그까지로 제한한다. 저장은 지우거나 바꾸지 않는다. DOM 무관 순수 로직.
import { LEAGUES } from '../core/index.js?v=1798101398';

export const TRIAL_LEAGUE = LEAGUES[0];
/** https 주소만 인정한다 (빈 값·오타면 전체판) */
export function storeUrlOf(edition) {
  const u = edition?.storeUrl;
  return typeof u === 'string' && /^https:\/\/\S+$/.test(u) ? u : null;
}
/** 이 시즌이 체험판 범위를 넘었나 (다음 리그로 승격했거나 2회차) */
export const seasonLocked = (state) => !!state && (state.league !== TRIAL_LEAGUE || (state.cycle ?? 1) > 1);
/** 연승 도전 다음 상대가 체험판 범위를 넘었나 */
export const foeLocked = (foe) => foe.league !== TRIAL_LEAGUE || foe.cycle > 1;
