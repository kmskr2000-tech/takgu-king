# 테스트 에디터

주소: `proto/editor/`. 사용자가 게임을 처음부터 다시 하지 않고 장면을 고르고, 밸런스와 그림과 화풍을 바꿔 보는 곳이다(2026-12-25 요청).

- 게임 파일은 고치지 않는다. `play.html` 이 게임을 그대로 켜고 `boot.js` 가 불러오는 길목에서 저장, 시계, 그림, 상수만 바꿔 끼운다. 저장 이름 앞에 `edit:` 가 붙어 실제 기록과 섞이지 않는다.
- `editor.js` 화면과 다섯 갈래(장면, 밸런스, 그림, 화풍, 내보내기), `image.js` 그림 손질, `post.js` 화풍 셰이더.
- 화풍은 다 그린 화면 위에 한 번 더 칠하는 것이라 판정과 규칙에 닿지 않는다.
- 밸런스의 '공통' 끝에 상대의 한 수(`sim.MOVE`)와 야외 날씨(`sim.SKY`)의 값이 있다. 승률 재기는 옛 상대 다섯으로 재서, 이 값들은 숫자에 안 나온다.
- 승률은 `bot.js` 로 재는 자동 선수의 값이다. 바뀐 방향을 보는 용도다.

## 게임 쪽에서 지켜야 하는 것
`main.js` 의 `window.__p`(start, startDrill, go, enterGym, save, m, screen, buttons, run), `index.html` 의 `main.js?v=판`, `sim.js` 의 `export const REACH = 숫자` 꼴, `NIGHTS`·`SERIOUS`·`MOVE`·`SKY`, `main.js` 의 `PACES`(에디터의 `EASE` 와 같은 값), `art.js` 의 `ART.img`, `person()`, `const bank = new Map()`, `const CELL`. 저장 이름 `takgu.wall.hand` 와 주소 `?hand=1&hd=1` 이 바뀌면 `editor.js` 도 고친다.

## 받은 설정을 게임에 넣기
내보낸 글의 마지막 줄 JSON 에서 `tune` 의 열쇠는 `모듈.이름.길` 이다(`sim.$REACH` 는 상수). 값을 해당 파일에 옮기고 테스트를 돌린 뒤 `?v=` 를 올린다. 파일로 받은 `img` 는 `proto/img` 에 넣을 PNG, `adj` 는 `image.js` 의 `adjust()` 로 구워 넣을 색 보정, `look` 은 `post.js` 의 값이다.
