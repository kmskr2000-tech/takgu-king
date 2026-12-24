// 제미나이가 그린 그림의 목록. 이름 → 파일 id. 목록에 없는 선수는 screens.js 의 도트 초상(코드로 그린 것)으로 보인다.
// 새 그림: tools/import_portraits.py 로 잘라 넣고 아래에 한 줄 추가한 뒤 tools/release.mjs 로 버전을 올린다.
export const PORTRAITS = Object.freeze({
  도민구: 'mingu', 나: 'mingu', 오순자: 'sunja', 차하늘: 'haneul', 마도철: 'docheol', 서유나: 'yuna', '제노 아르덴': 'xeno',
});
export const portraitUrl = (name) => (Object.hasOwn(PORTRAITS, name) ? `assets/art/portraits/${PORTRAITS[name]}.png` : null);
