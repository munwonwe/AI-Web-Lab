# v1.0.0 검증 결과

Debian Cloud, Node 24.22.3, npm 11.19.1 및 시스템 Chromium에서 npm ci, lint, TypeScript 검사, 콘텐츠 검사, Vite 빌드, Vitest 3건과 Playwright 3건을 통과했다. dev 5173 및 preview 5174의 응답을 별도로 확인했다. npm audit 조회는 알려진 취약점 0건을 반환했다.

Playwright는 /My-Universe-Picture/ 하위의 실제 dist 파일만 읽는 정적 서버에서 실행했다. 이 서버에는 SPA 폴백이나 API가 없다. 게시글·갤러리 직접 링크와 새로고침, 검색·즐겨찾기, Markdown 이미지·코드 블록, 키보드 라이트박스, 스킨 저장·초기화, 저장소 차단 폴백, reduced-motion, 빗소리의 메뉴 이동 중 재생, 320~1920px 너비를 검증했다. 원본과 신규 미니룸·아바타 WebP 파일이 바이트 단위로 같음을 확인했다. 신규 데스크톱·모바일 홈과 갤러리 캡처를 검토했다.

원본 로컬 work의 HEAD는 dfd409c였으며 작업 트리는 깨끗했다. 원격 main 38eeada와 work dfd409c, 원본의 Private 상태는 전후 일치했다. 사용자 PC, Windows, Safari·Firefox, 원격 CI 및 실제 GitHub Pages 최초 배포는 검증하지 않았다.

## 단일 프로젝트 통합 검증

- Node 24.22.3에서 npm ci, ESLint, TypeScript, 두 Vite 빌드와 Vitest 14건을 통과했습니다. API 테스트는 인증, 같은 출처 검사, 게시글 가시성, 마이그레이션, 백업과 복원 후 세션 폐기를 포함합니다.
- Chromium에서 정적 모드 9건, 풀스택 모드 6건을 통과했습니다. 양쪽에서 Worker와 Turnstile 모의 응답으로 기존 대화 흐름을 검사했습니다. 풀스택 화면에서 로그인, 초안 작성, 공개 전환, 삭제와 로그아웃을 확인했습니다.
- Vite 개발 프록시를 통해 공개 글 목록을 가져왔습니다. 같은 출처에서 비로그인 글 쓰기는 HTTP 401, 개발 서버의 테스트 SQLite 파일 요청은 HTTP 403이었습니다. CLI로 임시 DB를 백업한 뒤 복원했습니다. 복원 전 사본 생성, SQLite 무결성과 글 개수를 확인했습니다.
- AI-Web-Lab의 기존 Pages 빌드로 포털과 앱 5개를 생성했습니다. 1440px와 390px에서 포털, 앱 진입점, 직접 링크, 새로고침과 저장소 분리를 확인했습니다. 다락방 정적 산출물에는 관리자 번들, API 파일, SQLite 파일이 없었습니다.
- 클라우드 프록시가 운영 Pages와 Worker 연결에 HTTP 403을 반환했습니다. 실제 Turnstile 인증과 Worker 답변, 풀스택 운영 배포는 검증 범위에 포함되지 않았습니다.
