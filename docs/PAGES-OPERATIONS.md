# AI-Web-Lab Pages 운영

포털이 제공하는 다섯 앱 경로는 `/AI-Web-Lab/business-toolbox/`, `/AI-Web-Lab/hwaro-samjung/`, `/AI-Web-Lab/Frontier/`, `/AI-Web-Lab/EnglishTown/`, `/AI-Web-Lab/My-Universe-Picture/`입니다. 화로삼중과 Frontier는 기존 하위 페이지를 HTTP 경로로 제공하고, 나머지 앱은 기존 해시 경로를 사용합니다. 정의되지 않은 HTTP 경로에는 포털의 404 페이지를 제공합니다.

통합 빌드는 앱마다 독립된 잠금 파일로 설치합니다. 배포 아티팩트에는 포털 정적 파일, Business Toolbox의 정적 배포본, 네 Vite 앱의 빌드 결과, 배포 커밋을 나타내는 `version.json`이 들어갑니다. 종속성이나 빌드 설정을 확인하려면 [프로젝트별 개발 명령](../README.md#프로젝트별-개발)을 사용합니다.

Pages 소스가 **Deploy from a branch**인 동안 포털은 기존 공개 앱 주소를 사용합니다. 통합 빌드에서만 포털 링크를 신규 경로로 연결합니다. **Settings → Pages → Source**를 **GitHub Actions**로 전환하면 다음 `main` 워크플로 실행부터 통합 아티팩트가 배포됩니다.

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

## 원본 저장소 관리

| 원본 | 브랜치 및 공개 운영 |
| --- | --- |
| Business Toolbox | 별도 수정 PR [#2](https://github.com/munwonwe/business-toolbox/pull/2), [#3](https://github.com/munwonwe/business-toolbox/pull/3)이 각각 `main`보다 한 커밋 앞섭니다. `feature/business-toolbox-v3`의 마지막 커밋은 이미 `main`에 포함됩니다. 기존 Pages는 `main`에서 게시합니다. |
| 화로삼중 | `main`과 별도 Pages 워크플로를 운영합니다. |
| Frontier | `main`과 별도 Pages 워크플로를 운영합니다. |
| EnglishTown | `main`과 별도 Pages 워크플로를 운영합니다. |
| My-Universe-Picture | `attic-ai-turnstile-ci`와 `main`이 같은 커밋을 가리킵니다. 별도 Pages 워크플로와 Turnstile·Worker 연동이 있습니다. |

조사 시점에 다섯 저장소의 GitHub Releases에는 게시된 릴리스가 없었습니다. Business Toolbox의 두 PR은 원래 저장소에서 먼저 검토하고, 채택할 변경만 후속 통합 PR에서 반영하는 편이 이력을 추적하기 쉽습니다. 각 원본 Pages 주소는 별도로 운영하고, 외부 문서나 북마크는 실제 신규 주소를 확인한 뒤 갱신합니다.

## 복구

통합 배포에 회귀가 있으면 AI-Web-Lab에서 문제가 발생한 배포 변경의 되돌림 PR을 만든 뒤 병합합니다. `main`의 워크플로가 이전 구성을 다시 배포하며, `/AI-Web-Lab/version.json`과 공개 검사로 재배포 커밋을 확인할 수 있습니다. 워크플로 도입 자체를 되돌릴 때는 도입 PR의 Merge Commit을 첫 번째 부모 기준으로 되돌리고, AI-Web-Lab의 **Settings → Pages → Source**를 **Deploy from a branch → main → /(root)**로 복구합니다. 원본 앱에서도 필요한 경우 JSON으로 내보낸 데이터를 같은 앱에서 복원할 수 있습니다.
