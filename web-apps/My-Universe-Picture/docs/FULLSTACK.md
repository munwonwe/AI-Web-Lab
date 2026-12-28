# 풀스택 개발 및 운영

## 실행과 배포

`npm run build`는 정적 `dist/`를 생성합니다. AI-Web-Lab의 기존 Pages 작업은 같은 빌드를 사용하며 기존 URL과 포털 연결을 유지합니다. 정적 콘텐츠의 수정은 기존처럼 `content/`에서 수행합니다.

`npm run build:fullstack`은 `dist-fullstack/`을 생성합니다. `npm start`는 Express로 이 산출물과 같은 출처의 API를 제공하며, 첫 기동 시 공개 Markdown·JSON에서 DB를 초기화합니다. 미리 `npm run admin:create`로 대화형 관리자 계정을 만듭니다. 배포 시 백엔드, 마이그레이션, 빌드 산출물과 함께 초기화에 사용하는 `content/`, `public/`, `scripts/content.ts`도 유지하세요.

| 환경 변수 | 기본값 / 용도 |
| --- | --- |
| `DB_PATH` | `data/attic.sqlite`. 운영에서는 영속 볼륨의 절대 경로를 사용합니다. |
| `PORT` / `HOST` | `4173` / `127.0.0.1`. 컨테이너 등에서 수신 주소가 필요할 때 지정합니다. |
| `NODE_ENV` | 운영에서 `production`. HTTPS와 Secure 쿠키를 사용합니다. |
| `PUBLIC_ORIGIN` | 운영에서 필수. 경로와 끝 슬래시를 제외한 HTTPS 출처, 예를 들면 `https://attic.example`. |
| `TRUST_PROXY` | 기본 0. 신뢰 가능한 역방향 프록시의 홉 수가 확정된 경우에만 지정합니다. |
| `BACKUP_DIR` | 기본 `backups/`. 백업 및 복원 전 스냅샷을 저장할 별도 보호 경로입니다. |

프록시는 `/My-Universe-Picture/` 경로를 Express에 그대로 전달합니다. 쓰기 요청에는 동일 출처 브라우저 요청과 관리자 세션이 필요합니다. 방문 요청만 관리자 세션 없이 집계할 수 있으며 통합 화면은 방문자를 자동 기록하지 않습니다.

## 기능과 데이터

| API | 기능 |
| --- | --- |
| `GET /api/health`, `GET /api/content` | 상태 및 현재 화면에 필요한 공개 게시글, 카테고리, 프로필, 설정 |
| `GET /api/posts`, `GET /api/posts/:id` | 공개 글 조회. 목록은 검색, 카테고리, 정렬, 페이지 파라미터를 지원합니다. |
| `GET /api/admin/posts`, `GET /api/admin/posts/:id` | 관리자가 초안·비공개 글을 포함해 조회 |
| `POST /api/posts`, `PATCH /api/posts/:id`, `DELETE /api/posts/:id` | 게시글 작성·수정·삭제 및 공개 상태·태그 관리 |
| `/api/categories`, `/api/profile`, `/api/settings` | 공개 읽기와 관리자 쓰기. 게시글이 있는 카테고리는 삭제할 수 없습니다. |
| `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` | 쿠키 세션 로그인·로그아웃·확인 |
| `GET /api/visitors`, `POST /api/visits`, `GET /api/admin/visitors` | 기존 집계 API와 관리자 통계 |

브라우저는 `/My-Universe-Picture/api` 접두사를 사용합니다. `#/admin`에서 게시글, 카테고리, 공개 프로필, 사이트 설정을 관리합니다. 갤러리와 이미지 파일은 두 모드에서 같은 공개 파일을 사용합니다. DB 변경은 Pages의 콘텐츠나 파일로 자동 전파되지 않습니다.

마이그레이션은 `database/migrations/`에 번호순으로 기록합니다. 기본 글의 공개 주소는 기존 slug를 유지합니다. 관리자 등록 글은 재사용되지 않는 SQLite ID로 주소를 부여합니다. 기존 독립 앱의 마이그레이션 번호와 글 ID 구조를 지원하지만, 운영 DB나 기존 계정은 이 작업에서 사용하지 않았습니다.

## 백업과 복원

```sh
npm run db:migrate
npm run db:seed
npm run db:backup
npm run db:backup -- /secure/backup/attic.sqlite
npm run db:restore -- /secure/backup/attic.sqlite
```

`db:backup`은 실행 중에도 SQLite 스냅샷을 만들 수 있습니다. 복원 전에는 앱과 SQLite 연결을 모두 종료하고 터미널에서 `RESTORE`를 입력합니다. 복원은 별도 임시 사본의 무결성과 외래 키를 검사하고 마이그레이션을 적용합니다. 현재 DB가 있으면 먼저 백업하고, 복원한 세션은 폐기하므로 관리자는 다시 로그인합니다. 백업에는 비공개 글과 계정 해시가 포함될 수 있으므로 접근을 제한하고 Git과 Pages에 넣지 마세요.

## 검증 명령

```sh
npm run lint
npm test
npm run build
npm run test:e2e
npm run build:fullstack
npm run test:e2e:fullstack
```

Playwright 테스트는 Chromium이 필요합니다. 설치된 Chromium을 쓰려면 `PLAYWRIGHT_CHROMIUM_EXECUTABLE`에 경로를 지정합니다. 풀스택 브라우저 테스트는 메모리 DB와 테스트 계정으로 실행합니다. 챗봇 테스트는 Worker와 Turnstile을 모의 응답으로 검증합니다. 실제 Worker 응답에 대한 운영 검증은 기존 [Attic AI 안내](ATTIC_AI.md)를 따릅니다.
