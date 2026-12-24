# 제미나이 그림 목록과 붙여넣기 프롬프트

그림은 모두 제미나이가 그린다. 결과물은 아래 도구로 잘라 넣고, `src/ui/art.js`의 `PORTRAITS`에 이름을 추가한 뒤 `node tools/release.mjs`를 실행한다.

## 현재 상태

- 들어간 것: 도민구, 오순자, 차하늘, 마도철, 서유나, 제노 아르덴 (한 칸 약 84px. 미리보기 해상도라서 큰 원본으로 바꾸면 더 선명해진다)
- 없는 것: 일반 선수 40명, 리그 경기장 5장, 스토리 장면, 타이틀 그림. 없는 선수는 코드로 그린 도트 얼굴로 보인다.

## 공통 화풍 (모든 프롬프트 앞에 붙인다. 이미 만든 초상 시트를 참조 이미지로 함께 올린다)

> Match the attached reference sheet exactly: crisp 16-bit pixel art character portrait, clean dark outline, warm friendly Korean sports-comedy tone, front-facing head and shoulders, flat single-color background, no text, no logo, no watermark.

## 일반 선수: 한 장에 8명, 4열 2행

> Draw one sheet, 4 columns x 2 rows, 8 equal square cells, no gaps or borders, one character per cell, face centered, each cell a different flat pastel background. Left to right, top to bottom:

| 시트 | 선수 순서와 묘사 |
|---|---|
| amateur | office worker in his 40s with loosened tie; cheerful woman in her 50s in a morning jogging visor; boy of 12 with a big grin; delivery rider with helmet pushed up; high-school student with earphones; tired night-shift woman with a ponytail; old man with a white moustache and a towel on his neck; man in his 30s with messy hair and a tank top |
| third | young man with sharp eyes and a headband; mysterious woman with long wavy purple hair; sturdy man with a crew cut; young man half hidden by a dark hood; woman with fiery red short hair; stern man with a scar and a square jaw; young man with windswept light hair; huge man with a thick neck |
| second | man with silver undercut and narrow eyes; calm woman with misty grey bob; bald man with thick eyebrows; sly woman with orange hair and a smirk; young man with spiky navy hair; wild-haired man with a fang-like smile; sleepy old man with round glasses; proud woman with a sharp ponytail |
| first | veteran man in his 60s with a neat grey beard; focused young man with a buzz cut; elegant pale woman with ice-blue hair; genius boy of 14 with glasses; massive man with a steel gaze; quick young woman with a green headband; master in his 50s with slicked-back hair; man with black hair and tiger-stripe highlights |
| world | silver-haired European man; Middle Eastern woman with a red scarf; young woman with a star hairpin; Chinese man with a lightning-shaped fringe; silent man with a mask over his mouth; Italian man with a golden earring; stern Eastern European man with a heavy brow; quiet Japanese woman with her eyes closed |

자르기: `python3 tools/import_portraits.py <시트.png> 4 2 id1,id2,...,id8`

## 리그 경기장 (세로 160:112 비율의 윗부분만 쓴다)

> 16-bit pixel art background, view from behind a table tennis table toward the spectator stand, upper part only, no table, no players in front, no text. Low contrast so a white ball stays visible.

- amateur: 동네 복지관 앞마당, 맑은 낮 / third: 구민 체육관, 노을 / second: 보라색 조명의 실내 경기장 / first: 붉은 관중석의 큰 체육관 / world: 금빛 장식의 세계대회 경기장

## 타이틀

> Vertical 9:16 16-bit pixel art key art: the messy-haired young man in the yellow shirt from the reference hitting a table tennis ball toward the viewer, five rivals from the reference looming behind him, empty space in the top third for a logo, no text.
