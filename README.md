# AI-Web-Lab

AI 기반 웹 개발 및 실험 연구소입니다. 홈페이지의 **테스트용 웹앱** 메뉴에서 다섯 웹 프로젝트를 찾을 수 있습니다.

## 프로젝트별 개발

Node.js 24.22.3, npm, Python 3를 사용합니다. 각 앱은 아래 디렉터리에서 명령을 실행합니다. 브라우저 테스트에 처음 사용하는 환경에서는 각 앱에서 `npx playwright install chromium`을 실행합니다. 시스템 Chromium을 사용할 때는 표의 환경 변수에 실행 파일 경로를 지정합니다.

| 프로젝트 | 설치 및 실행 | 검증 |
| --- | --- | --- |
| [business-toolbox](web-apps/business-toolbox/) | `python3 -m http.server 3000 --bind 127.0.0.1` · `/` | `node --test tests/*.test.mjs` |
| [hwaro-samjung](web-apps/hwaro-samjung/) | `npm ci`, `npm run dev` · `/hwaro-samjung/` | `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run test:browser` (`CHROMIUM_PATH`) |
| [Frontier](web-apps/Frontier/) | `npm ci`, `npm run dev` · `/Frontier/` | `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e` (`FRONTIER_CHROMIUM`) |
| [EnglishTown](web-apps/EnglishTown/) | `npm ci`, `npm run dev` · `/` | `npm run build`, `npm test` (`CHROMIUM_PATH`) |
| [My-Universe-Picture](web-apps/My-Universe-Picture/) | `npm ci`, `npm run dev` · `/My-Universe-Picture/` | `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e` (`PLAYWRIGHT_CHROMIUM_EXECUTABLE`) |

화로삼중과 Frontier의 브라우저 테스트는 둘 다 포트 `4173`을 사용하므로 순서대로 실행합니다. 각 앱의 README에 상세 절차가 있습니다.

## 포털에서 통합본 열기

저장소 루트에서 각 앱의 빌드를 만든 뒤 포털 미리보기를 실행합니다.

```bash
for app in hwaro-samjung Frontier EnglishTown My-Universe-Picture; do
  (cd "web-apps/$app" && npm ci && npm run build) || exit 1
done
python3 scripts/preview-portal.py
```

브라우저에서 `http://127.0.0.1:3000/`을 열고 **테스트용 웹앱**에서 앱을 선택합니다. 포트가 사용 중이면 `--port`로 지정합니다. 미리보기는 각 앱의 기존 URL 경로에서 빌드 결과를 제공합니다. 새로 빌드한 결과를 보려면 미리보기를 다시 실행합니다. 일반 정적 포털의 링크는 각 프로젝트의 기존 GitHub Pages 주소를 가리킵니다.

## 변경 관리

프로젝트 소스, 잠금 파일, 테스트와 원본 워크플로는 `web-apps/<프로젝트>/`에 있습니다. 중첩된 `.github/workflows/`는 원본의 실행 절차를 확인하는 데 사용합니다. 통합 기준 커밋과 파일 검증 절차는 [마이그레이션 계획](docs/MONOREPO-MIGRATION.md)에 기록되어 있습니다.
