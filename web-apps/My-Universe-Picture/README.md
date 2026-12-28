# My-Universe-Picture · 비 오는 다락방

AI-Web-Lab의 다락방 개발 원본입니다. 홈, 주인장, 게시판, 사진 갤러리, Attic AI는 하나의 React 프론트엔드를 공유합니다. GitHub Pages에서는 공개 Markdown·JSON을 사용하고, 풀스택 환경에서는 Express와 SQLite로 게시글 및 관리자 기능을 제공합니다.

The Rainy Attic은 기존 해시 경로를 보존하면서 작은 책상 `#/journal`, 천장 너머 `#/night-sky`, 환경 설정 `#/settings`를 추가합니다. 기존 게시판·갤러리·관리자·Attic AI 주소와 기존 저장 키를 유지합니다. 다섯 가지 실내 환경과 선택형 합성 소리를 지원합니다. 자동 전환은 기기의 현지 시각을 사용합니다.

## 정적 모드 · PowerShell / VS Code

Node.js 24.22.3과 npm 11.19.1 기준입니다. GitHub Desktop에서 `https://github.com/munwonwe/AI-Web-Lab.git`을 복제한 뒤 VS Code로 `web-apps/My-Universe-Picture/`를 엽니다. 테스트 전에 Chromium을 설치합니다.

```powershell
npm.cmd ci
npm.cmd run dev
# 개발 서버를 별도 터미널에서 종료하거나, 진행 중인 터미널과 분리하여 실행
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run test
npm.cmd run build
npx.cmd playwright install chromium
npm.cmd run test:e2e
npm.cmd run preview
```

개발 주소는 `http://localhost:5173/My-Universe-Picture/`, Preview 주소는 `http://localhost:5174/My-Universe-Picture/`입니다. VS Code는 저장소 루트를 열고 **Tasks: Run Task → Rainy Attic Static 개발 서버** 또는 내장 터미널의 `npm.cmd run dev`를 사용합니다. 서버가 실행되면 **Run and Debug → Rainy Attic Static (Edge)**로 디버깅할 수 있습니다.

- [콘텐츠 편집](docs/CONTENT_GUIDE.md) · [개발 가이드](docs/DEVELOPMENT_GUIDE.md) · [아키텍처](docs/ARCHITECTURE.md)
- [GitHub Pages 배포](docs/DEPLOYMENT_GUIDE.md) · [원본 대응](docs/SOURCE_MAPPING.md) · [기능 비교](docs/FEATURE_MATRIX.md) · [테스트](docs/TEST_REPORT.md)
- [자산과 라이선스](design/ASSET_LICENSES.md) · [학습 가이드](docs/LEARNING_GUIDE.md)

운영 주소는 [비 오는 다락방](https://munwonwe.github.io/AI-Web-Lab/My-Universe-Picture/)입니다.

[Attic AI 설정과 로컬·운영 검증 방법](docs/ATTIC_AI.md)

## 풀스택 모드

Node.js 24와 npm을 사용합니다. 프로젝트 디렉터리에서 아래 명령을 실행한 뒤 `#/admin` 관리자 화면으로 이동합니다. 개발 주소는 `http://127.0.0.1:4173/My-Universe-Picture/`입니다.

```sh
npm ci
npm run build:fullstack
npm run admin:create
npm start
```

프론트엔드의 핫 리로드가 필요하면 첫 터미널에서 `npm run dev:api`, 두 번째에서 `npm run dev:fullstack`을 실행하고 `http://localhost:5173/My-Universe-Picture/`를 엽니다. Vite는 같은 출처의 콘텐츠 API 요청을 4173번 포트로 전달합니다.

운영 환경 변수, API, 데이터베이스 백업·복원은 [풀스택 운영 가이드](docs/FULLSTACK.md)를 참고하세요. 공개 반영 대상은 [공개 검수 문서](docs/PUBLIC_REVIEW.md)에 있습니다.
