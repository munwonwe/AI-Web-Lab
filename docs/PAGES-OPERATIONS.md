# AI-Web-Lab Pages 운영

포털이 제공하는 다섯 앱 경로는 `/AI-Web-Lab/business-toolbox/`, `/AI-Web-Lab/hwaro-samjung/`, `/AI-Web-Lab/Frontier/`, `/AI-Web-Lab/EnglishTown/`, `/AI-Web-Lab/My-Universe-Picture/`입니다. 화로삼중과 Frontier는 기존 하위 페이지를 HTTP 경로로 제공하고, 나머지 앱은 기존 해시 경로를 사용합니다. 정의되지 않은 HTTP 경로에는 포털의 404 페이지를 제공합니다.

통합 빌드는 앱마다 독립된 잠금 파일로 설치합니다. 배포 아티팩트에는 포털 정적 파일, Business Toolbox의 정적 배포본, 네 Vite 앱의 빌드 결과, 배포 커밋을 나타내는 `version.json`이 들어갑니다. 종속성이나 빌드 설정을 확인하려면 [프로젝트별 개발 명령](../README.md#프로젝트별-개발)을 사용합니다.

포털의 앱 링크는 통합 아티팩트 안의 하위 경로를 사용합니다. 로컬에서는 저장소 루트에서 `python3 scripts/preview-portal.py`를 실행하면 배포와 동일한 경로로 서비스합니다. 공개 배포는 AI-Web-Lab의 **Settings → Pages → Source → GitHub Actions**에서 관리하며, 정상 배포 커밋은 공개 `/AI-Web-Lab/version.json`과 Actions에서 대조할 수 있습니다.

일상 CI에서 개별 앱 테스트 후 통합 아티팩트를 빌드합니다. 빌드 산출물의 원본 저장소·Pages URL을 검사하고, 통합 브라우저 검사는 아티팩트의 동일 출처·하위 경로 요청만 허용합니다. 기존 사이트 비교는 이 검사와 별도로 **Run workflow → compare_original_sites**를 선택했을 때만 실행합니다. 이전 비교 결과와 이력은 [마이그레이션 기록](MONOREPO-MIGRATION.md)에 있습니다.

## 새 프로젝트 추가

1. 독립 앱을 `web-apps/<프로젝트>/`에 두고 의존성이 있으면 자체 잠금 파일을 커밋합니다.
2. `web-apps/index.html`에 상대 링크를 추가합니다. 루트 기준 Vite 경로는 `/AI-Web-Lab/<프로젝트>/`로 빌드하며, 하위 페이지 직접 접속 방식도 함께 확인합니다.
3. `scripts/pages.py`에 앱의 배포 산출물을 포함하고, 워크플로의 앱 검사 목록, `scripts/test-project.sh`와 `scripts/check-pages.mjs`에 테스트 및 대표 경로를 등록합니다. `README.md`에 독립 실행 방법을 적습니다.
4. 저장 키의 프로젝트별 범위를 확인하고, Worker나 CDN이 필요하면 브라우저 페이지 검사와 별개의 외부 연동 검사를 둡니다.

## 브라우저 데이터 및 외부 연동

기존 GitHub Pages와 신규 경로는 모두 `https://munwonwe.github.io` 출처입니다. 같은 브라우저 프로필에서는 경로를 바꿔도 `localStorage`를 이어서 사용합니다. 기존 탭에서 이동하면 해당 탭의 `sessionStorage`도 접근할 수 있습니다. 다른 출처나 별도 브라우저 프로필에 저장한 값은 해당 출처의 앱에서 관리합니다.

| 앱 | 기존 키 | 데이터 이전 |
| --- | --- | --- |
| Business Toolbox | `business-toolbox-v1` | 다른 출처로 옮길 때는 앱의 JSON 백업 및 복원 사용 |
| 화로삼중 | `hwaro-*` | 언어·즐겨찾기는 브라우저 프로필, 견적·예약 초안은 동일 탭 기준 |
| Frontier | `frontier-*` | 브라우저 데모 상태 및 탭별 역할 |
| EnglishTown | `evergreen-*` | 다른 출처로 옮길 때는 여권 JSON 내보내기 및 불러오기 사용 |
| My-Universe-Picture | `rainy-attic-picture.*` | 동일 출처의 환경 설정과 브라우저 대화 기록 사용 |

프로젝트 간 키 이름은 겹치지 않습니다. 공개 경로 전환을 위해 스토리지 키, JSON 형식 또는 실사용 데이터를 옮기는 스크립트를 추가할 필요가 없습니다. 전환을 검증할 때는 새 브라우저 컨텍스트와 합성 데이터만 사용합니다.

Attic AI의 Worker, 허용 출처, Turnstile 호스트와 액션은 종전 설정을 사용합니다. 기존 Playwright 채팅 검사는 모의 Turnstile과 Worker 응답을 사용합니다. 통합 배포의 공개 검사는 실제 Worker의 CORS 프리플라이트와 Turnstile 위젯을 확인합니다. 실제 질문 한 건을 확인하려면 Actions에서 **AI-Web-Lab Pages → Run workflow → verify_chat_answer**를 선택합니다. 실제 인증이 완료된 경우에만 질문을 전송합니다.

이번 정리에서는 사용자가 통합 운영 채팅에서 실제 답변이 표시됨을 확인했습니다. 자동 검사는 실제 CORS와 위젯 초기화, 모의 응답·오류·대화 기록을 각각 검증합니다. Worker 배포와 Turnstile 설정 관리는 원본 GitHub 저장소 삭제 여부와 별개로 유지합니다.

## 원본 저장소 관리

| 원본 | 보존된 개발 결과와 Git 참조 |
| --- | --- |
| Business Toolbox | [PR #2](https://github.com/munwonwe/business-toolbox/pull/2)의 지침은 앱 범위의 `AGENTS.md`로 반영했습니다. 원본 커밋 `768a6241a25e15c8a50aa7b570a933360c804aaa`는 `archive/business-toolbox/pr-2-guidelines`에 보존합니다. [PR #3](https://github.com/munwonwe/business-toolbox/pull/3)의 흑백 인트로·세이지 디자인과 원래 커밋 `f7b2e315cbd7798aee71a324f768af00c598d367`는 `archive/business-toolbox/pr-3-monochrome-sage`에 보존합니다. `feature/business-toolbox-v3`의 끝 커밋 `f84e2fa63665521e8081ec0b0c03c86a8d2119ec`는 통합 `main`의 조상입니다. |
| 화로삼중 | `v1.1.0` → `hwaro-samjung/v1.1.0`. 두 태그가 가리키는 커밋은 `15b6ee46407b02bf190eeb27d9e6c48bde81e299`입니다. |
| Frontier | 원본 `main` 이력은 통합 `main`에서 조회할 수 있습니다. 조사 당시 별도 원격 브랜치와 태그가 없었습니다. |
| EnglishTown | 원본 `main` 이력은 통합 `main`에서 조회할 수 있습니다. 조사 당시 별도 원격 브랜치와 태그가 없었습니다. |
| My-Universe-Picture | 원본 `attic-ai-turnstile-ci`와 `main`은 같은 `bab3ec64c638b14d81e4644745abee839c99b038`를 가리키며, 통합 `main`에서 조회할 수 있습니다. |

Business Toolbox PR #3은 `index.html`과 인트로·브랜드·테마 관련 `dist/` 파일 등 12개를 변경합니다. 현재 운영 디자인에서 해당 경로의 원본 변경이 적용 가능한지 확인했습니다. 향후 디자인 변경이 승인되면 보존 브랜치의 패치를 `web-apps/business-toolbox/` 아래에 적용하는 신규 PR을 만들고 디자인과 기능을 검증합니다. 보존 브랜치의 트리는 원래 프로젝트 루트 구조입니다.

다섯 원본의 공개 GitHub Releases 목록은 비어 있었습니다. Git 이력과 태그에는 원본 게시 주소, PR 번호·대화·리뷰, 이슈·라벨, Actions 실행·아티팩트, Pages 설정 또는 저장소 권한이 포함되지 않습니다. 원본 삭제 전 필요한 메타데이터를 저장하고 외부 링크·북마크를 통합 URL로 갱신합니다. [마이그레이션 기준 커밋과 다섯 원본 트리](MONOREPO-MIGRATION.md)

## 복구

정리 시작 전 기준 커밋은 `77f40ef58e8a815d639c4a2e74c4793128d7b323`입니다. 원본 저장소를 정리한 이후에는 **독립 검증을 통과한 마지막 성공 배포 커밋**을 복구 기준으로 사용합니다. 필요한 변경만 되돌리는 PR을 만든 뒤 Merge Commit으로 병합하면 Actions가 새 아티팩트를 게시합니다. 재배포의 `version.json`과 공개 검사를 확인합니다. 브라우저 데이터는 앱의 JSON 내보내기 및 복원으로 별도 복구합니다.
