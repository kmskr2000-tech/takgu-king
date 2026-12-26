# 카툰판에 쓴 남의 것

게임 안에서는 설정 → 만든 이 에 나온다. 아이콘은 표시가 의무라서 그 화면을 빼면 안 된다.

## 아이콘 (icons.js)
https://game-icons.net , CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/). path 만 뽑아 크기와 색을 바꿔 쓴다.

- Delapouite: notebook, ping-pong-bat, trophy-cup, two-coins, sofa, t-shirt, podium, palette, convergence-target, clockwise-rotation, split-arrows
- Lorc: cog, padlock, flying-flag, trophy, striking-balls, medal, lob-arrow, shield-reflect, linked-rings, sprint, big-wave, fist, stopwatch
- Skoll: bullseye (fist 와 stopwatch 는 Skoll 판도 있어 어느 쪽인지 확인하지 못했다. 화면에는 셋 다 적는다)

## 글꼴
- title.woff2: Do Hyeon, SIL OFL 1.1 (OFL-do-hyeon.txt)
- body.woff2: Gothic A1 700, SIL OFL 1.1 (OFL-gothic-a1.txt)
- ../font.js: Galmuri 11/9/14, SIL OFL 1.1 (../OFL-Galmuri.md)
- ../font-text.js: Mona12 Bold (Monad ABXY, https://github.com/MonadABXY/mona-font), SIL OFL 1.1 (../OFL-text.txt)
- 둘 다 게임에 쓰는 글자만 남겼다. 만드는 도구는 tools/pack_cel_text.py

## 소리 (snd/)
SFX Kit 과 npm game-sound-effects 재배포본, CC0. clap, cheer 는 박수, page 는 책장, chalk 는 분필, knock 은 나무. 길이와 크기를 고쳤다.

## 그림
인물, 방, 소품은 이 게임용으로 그림 생성 도구에서 만들어 다듬었다. 묶는 도구는 tools/pack_cel.py

## 옷장 (flat/fx.png, flat/duck.png)
- 별, 물보라, 외계 신호 효과: Kenney Particle Pack, CC0. 40점 두 색 도트로 굳혔다
- 불꽃 효과: game-icons.net 의 fluffy-flame, CC BY 3.0 (위 아이콘과 같은 표시). 벚꽃과 번개는 직접 그렸다
- 고무 오리: Tiny Treats 의 3D 오리를 도트로 바꾼 것, CC0
- 탁구채, 모자, 옷 무늬는 proto/closet.js 가 코드로 그린다
