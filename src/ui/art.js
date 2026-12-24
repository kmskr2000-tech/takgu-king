// 제미나이가 그린 그림의 자리. 파일이 있으면 그림을, 없으면 코드로 그린 도트를 쓴다.
// 그림을 넣는 법: docs/image-spec.md 의 파일명대로 tools/import_art.py 로 넣고 tools/release.mjs 를 돌리면 artFiles.js 목록이 갱신돼 바로 보인다.
import { ART_FILES } from './artFiles.js?v=1798099043';

const ids = (names, list) => names.map((n, i) => [n, list[i]]);
/** 선수 이름 → 초상 파일 id (45명 + 주인공) */
export const PORTRAITS = Object.freeze(Object.fromEntries([
  ['도민구', 'mingu'], ['나', 'mingu'], ['오순자', 'sunja'], ['차하늘', 'haneul'], ['마도철', 'docheol'], ['서유나', 'yuna'], ['제노 아르덴', 'xeno'],
  ...ids(['점심시간 박과장', '새벽반 영희', '막내 준호', '배달왕 대성', '고딩 민재', '야간조 미라', '터줏대감 할배', '슬리퍼 철수'], ['parkgwajang', 'younghee', 'junho', 'daesung', 'minjae', 'mira', 'halbae', 'cheolsu']),
  ...ids(['번개손 민수', '회전마녀 소라', '돌직구 태호', '그림자 지훈', '불꽃 서연', '철가면 동혁', '바람 도윤', '황소 상철'], ['minsu', 'sora', 'taeho', 'jihoon', 'seoyeon', 'donghyuk', 'doyun', 'sangcheol']),
  ...ids(['칼날 서진', '안개 하윤', '쇠망치 대현', '여우 지아', '폭풍 우빈', '늑대 재민', '느림보 거북', '독수리 채원'], ['seojin', 'hayoon', 'daehyun', 'jia', 'woobin', 'jaemin', 'turtle', 'chaewon']),
  ...ids(['백전노장 오사장', '총알 현우', '얼음여왕 세아', '천재소년 리안', '강철 마동', '질풍 다온', '달인 구본', '검은 호랑이'], ['ohsajang', 'hyunwoo', 'seah', 'rian', 'madong', 'daon', 'gubon', 'tiger']),
  ...ids(['은빛 칼날 이안', '불사조 사라', '북극성 선', '번개왕 장', '침묵의 사냥꾼', '황금손 마르코', '폭군 이반', '안개 속 하루'], ['ian', 'sara', 'polaris', 'jang', 'hunter', 'marco', 'ivan', 'haru']),
]));

const have = new Set(ART_FILES);
/** 그림 주소. 아직 없는 그림이면 null */
export const artUrl = (path, files = have) => (files.has(path) ? `assets/art/${path}` : null);
export const portraitUrl = (name) => (Object.hasOwn(PORTRAITS, name) ? artUrl(`portraits/${PORTRAITS[name]}.png`) : null);
export const arenaUrl = (league) => artUrl(`arenas/${league}.png`);
export const storyUrl = (league) => artUrl(`story/${league}.jpg`);
export const titleUrl = () => artUrl('title.jpg');
