# 탁구로 지구 정복 (옛 이름 탁구왕)

도트 스타일 캐주얼 탁구 육성 게임. 빌드 과정 없이 정적 파일로 실행된다.

- 실행: `python3 -m http.server 8123` 뒤 `http://localhost:8123/`
- 화면 점검: `index.html#qa-<화면>` (`home`, `match`, `dex`, `goals`, `survival`, `backup` 등, 저장 데이터를 건드리지 않음)
- 테스트: `node --test tests/*.test.mjs`
- 배포 전: `node tools/release.mjs` (캐시 버전 올리기 + 오프라인용 `sw.js` 생성), 점검만 하려면 `--check`
- 그림: 명세와 넣는 법은 `docs/image-spec.md`
- 스토어 자료: `docs/store/` (소개 글, 스크린샷 만드는 법)
