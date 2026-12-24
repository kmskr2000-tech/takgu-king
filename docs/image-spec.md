# 탁구왕 이미지 명세 (확정)

그림은 제미나이로 만들고, 코드는 이 파일명만 본다. 아래 이름 그대로 한 폴더에 담아 전달하면 된다. 그림이 없는 자리는 코드로 그린 그림이 대신 나오므로 나눠서 보내도 된다.

## 요약

| 종류 | 장수 | 전달 파일명 | 전달 크기 | 게임 안 위치 |
|---|---|---|---|---|
| 선수 초상 | 40 | `portraits/<이름>.png` | 1024×1024 | `assets/art/portraits/<이름>.png` (256×256) |
| 리그 경기장 | 5 | `arenas/<리그>.png` | 1600×1120 | `assets/art/arenas/<리그>.png` (160×112) |
| 스토리 장면 | 6 | `story/<이름>.png` | 1920×1080 | `assets/art/story/<이름>.jpg` (960×540) |
| 타이틀 배경 | 1 | `title.png` | 1080×1920 | `assets/art/title.jpg` (1080×1920) |
| 스토어 배너 | 1 | `feature-graphic.png` | 1024×500 | 게임에 넣지 않고 스토어에 직접 올림 |

모두 53장이다. 주인공과 라이벌 5명의 초상은 이미 들어가 있고, 앱 아이콘은 지금 것을 쓴다.

## 공통 규칙

- PNG 또는 JPG, RGB, 투명 배경 아님. 글자, 로고, 워터마크, 테두리 없음.
- 한 파일에 그림 하나. 여러 명을 한 장에 그렸다면 잘라서 보낸다.
- 화풍 기준은 이미 만든 초상 6장이다. 제미나이에 참조 이미지로 함께 올린다 (`assets/art/portraits/`).
- 파일명은 소문자 영어 그대로.

공통 프롬프트(모든 프롬프트 앞에 붙인다):

> Match the attached reference portraits exactly: crisp 16-bit pixel art, clean dark outline, warm friendly Korean sports-comedy tone. No text, no logo, no watermark, no border.

## 1. 선수 초상 40장

> Single character portrait, square, front-facing, head and shoulders, face centered in the upper half, looking at the viewer, flat single-color pastel background. Character: (아래 묘사)

화면에서는 원 안에 들어가므로 모서리에는 중요한 것을 두지 않는다. 얼굴이 가로 폭의 45~60%를 차지하게 한다.

| 파일명 | 선수 | 묘사 |
|---|---|---|
| `portraits/parkgwajang.png` | 점심시간 박과장 (아마추어) | office worker in his 40s, loosened tie |
| `portraits/younghee.png` | 새벽반 영희 (아마추어) | cheerful woman in her 50s, jogging visor |
| `portraits/junho.png` | 막내 준호 (아마추어) | 12-year-old boy, big grin |
| `portraits/daesung.png` | 배달왕 대성 (아마추어) | delivery rider in his 20s, helmet pushed up |
| `portraits/minjae.png` | 고딩 민재 (아마추어) | high-school student, earphones around neck |
| `portraits/mira.png` | 야간조 미라 (아마추어) | tired night-shift woman, low ponytail |
| `portraits/halbae.png` | 터줏대감 할배 (아마추어) | old man, white moustache, towel on neck |
| `portraits/cheolsu.png` | 슬리퍼 철수 (아마추어) | man in his 30s, messy hair, tank top |
| `portraits/minsu.png` | 번개손 민수 (3부) | young man, sharp eyes, headband |
| `portraits/sora.png` | 회전마녀 소라 (3부) | mysterious woman, long wavy purple hair |
| `portraits/taeho.png` | 돌직구 태호 (3부) | sturdy man, crew cut |
| `portraits/jihoon.png` | 그림자 지훈 (3부) | young man half hidden by a dark hood |
| `portraits/seoyeon.png` | 불꽃 서연 (3부) | woman, short fiery-red hair |
| `portraits/donghyuk.png` | 철가면 동혁 (3부) | stern man, square jaw, metallic grey training top |
| `portraits/doyun.png` | 바람 도윤 (3부) | young man, windswept light-brown hair |
| `portraits/sangcheol.png` | 황소 상철 (3부) | huge man, thick neck |
| `portraits/seojin.png` | 칼날 서진 (2부) | man, silver undercut, narrow eyes |
| `portraits/hayoon.png` | 안개 하윤 (2부) | calm woman, misty grey bob |
| `portraits/daehyun.png` | 쇠망치 대현 (2부) | bald man, thick eyebrows |
| `portraits/jia.png` | 여우 지아 (2부) | sly woman, orange hair, smirk |
| `portraits/woobin.png` | 폭풍 우빈 (2부) | young man, spiky navy hair |
| `portraits/jaemin.png` | 늑대 재민 (2부) | wild-haired man, fang-like smile |
| `portraits/turtle.png` | 느림보 거북 (2부) | sleepy old man, round glasses |
| `portraits/chaewon.png` | 독수리 채원 (2부) | proud woman, sharp high ponytail |
| `portraits/ohsajang.png` | 백전노장 오사장 (1부) | veteran man in his 60s, neat grey beard |
| `portraits/hyunwoo.png` | 총알 현우 (1부) | focused young man, buzz cut |
| `portraits/seah.png` | 얼음여왕 세아 (1부) | elegant pale woman, ice-blue hair |
| `portraits/rian.png` | 천재소년 리안 (1부) | 14-year-old genius boy, glasses |
| `portraits/madong.png` | 강철 마동 (1부) | massive man, steel gaze |
| `portraits/daon.png` | 질풍 다온 (1부) | quick young woman, green headband |
| `portraits/gubon.png` | 달인 구본 (1부) | master in his 50s, slicked-back hair |
| `portraits/tiger.png` | 검은 호랑이 (1부) | man, black hair with orange tiger-stripe highlights |
| `portraits/ian.png` | 은빛 칼날 이안 (세계) | silver-haired European man |
| `portraits/sara.png` | 불사조 사라 (세계) | Middle Eastern woman, red scarf |
| `portraits/polaris.png` | 북극성 선 (세계) | young woman, star hairpin |
| `portraits/jang.png` | 번개왕 장 (세계) | Chinese man, lightning-shaped fringe |
| `portraits/hunter.png` | 침묵의 사냥꾼 (세계) | silent man, plain black mask over his mouth |
| `portraits/marco.png` | 황금손 마르코 (세계) | Italian man, golden earring |
| `portraits/ivan.png` | 폭군 이반 (세계) | stern Eastern European man, heavy brow |
| `portraits/haru.png` | 안개 속 하루 (세계) | quiet Japanese woman, eyes closed |

## 2. 리그 경기장 5장

경기 화면 위쪽 35%에 깔린다. 게임에서 160×112로 줄이므로 큰 덩어리 위주로 그린다.

> Background only, view across a table tennis arena toward the spectator stand. Top 55%: sky or ceiling, light and calm. Bottom 45%: three rows of seated crowd behind a low rail. No table, no players, no floor in front. Low contrast so a small white ball stays visible.

위쪽 20%에는 검은 글씨로 이름과 점수가 올라가므로 밝고 단순해야 한다.

| 파일명 | 장면 |
|---|---|
| `arenas/amateur.png` | neighborhood community yard, wooden bleachers, clear daytime sky |
| `arenas/third.png` | district gym with open roof, green bleachers, orange sunset |
| `arenas/second.png` | indoor arena, lavender lighting, purple stands, small pennants |
| `arenas/first.png` | large indoor stadium, pale teal ceiling, dark red stands, red and white pennants |
| `arenas/world.png` | grand world championship arena, pale blue and gold ceiling, navy stands with gold rail, colorful pennants without flags |

## 3. 스토리 장면 6장

시즌 시작, 중간 이야기, 우승 화면에 가로로 나온다. 같은 리그의 이야기에 함께 쓰이므로 특정 승패가 드러나지 않게 한다. 인물은 참조 초상과 같은 얼굴이어야 한다.

| 파일명 | 장면 |
|---|---|
| `story/amateur.png` | 새벽 탁구장. 노란 티셔츠의 도민구가 벽에 공을 치고, 뒤에서 초록 운동복의 오순자가 지켜본다 |
| `story/third.png` | 구민 체육관. 하늘색 유니폼의 차하늘과 도민구가 나란히 새벽 연습을 한다 |
| `story/second.png` | 작은 레슨장. 붉은 재킷의 마도철이 커피 두 잔을 들고 도민구를 맞는다 |
| `story/first.png` | 큰 체육관 벤치. 보라색 유니폼의 서유나가 노트를 들고 도민구와 마주 앉아 있다 |
| `story/world.png` | 텅 빈 세계대회 연습장. 흰 제복의 제노와 도민구가 말없이 랠리한다 |
| `story/ending.png` | 세계대회 시상대. 도민구가 라켓을 들고 웃고, 라이벌 다섯이 둘러싸 축하한다 |

프롬프트 틀: `Wide 16:9 scene, medium shot, main characters centered, same faces and clothes as the reference portraits. Scene: (묘사)`

## 4. 타이틀 배경 1장

`title.png`, 세로 1080×1920.

> Vertical key art. Top 25%: calm bright sky, empty, reserved for a logo. Middle 40%: simple background only, it will be covered by a menu. Bottom 35%: the young man in the yellow shirt from the reference lunging to hit a table tennis ball toward the viewer, five rivals small behind him.

휴대폰 비율에 따라 좌우가 최대 10%씩 잘리므로 인물은 가로 가운데 80% 안에 둔다.

## 5. 스토어 배너 1장

`feature-graphic.png`, 가로 1024×500. 왼쪽 절반은 비워 두고(제목은 나중에 얹는다) 오른쪽에 랠리 중인 도민구와 제노를 둔다.

## 넣는 방법

1. 받은 폴더로 `python3 tools/import_art.py <폴더>`를 실행한다. 이름, 크기, 비율을 검사하고 게임 크기로 줄여 넣는다. 빠진 그림도 알려 준다.
2. `node tools/release.mjs`를 실행하면 게임에 바로 보인다.
