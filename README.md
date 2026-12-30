# AI-Web-Lab

AI 기반 웹 개발 및 실험 연구소입니다. **Cyberpunk Metropolis**의 도시 탐험에서 여섯 웹 프로젝트를 목록과 인터랙티브 도시 지도로 찾아볼 수 있습니다.

포털은 정적 HTML, CSS, JavaScript 모듈과 Canvas, Web Audio API로 구성됩니다. 7가지 가상 도시 환경은 브라우저 현지 시각, 수동 선택 또는 랜덤 모드로 전환됩니다. 환경음은 기본적으로 꺼져 있으며 사용자가 재생할 때만 생성합니다. 포털 소스와 WebP 자산은 `portal/`에 있습니다. [도시 환경 개발 및 자산 안내](docs/DREAMSCAPE.md)

개발을 시작하려면 `git clone https://github.com/munwonwe/AI-Web-Lab.git`으로 통합 저장소를 받습니다. VS Code에서는 AI-Web-Lab 폴더를 열고 앱별 명령은 해당 `web-apps/` 하위 디렉터리에서 실행합니다. My-Universe-Picture의 기존 VS Code 실행 프로필을 사용하려면 그 앱 폴더를 별도 창에서 엽니다. GitHub Desktop에서는 **File → Clone repository → URL**에서 통합 저장소 주소를 사용합니다.

## 프로젝트별 개발

Node.js 24.22.3, npm, Python 3를 사용합니다. 각 앱은 아래 디렉터리에서 명령을 실행합니다. 브라우저 테스트에 처음 사용하는 환경에서는 각 앱에서 `npx playwright install chromium`을 실행합니다. 시스템 Chromium을 사용할 때는 표의 환경 변수에 실행 파일 경로를 지정합니다.

| 프로젝트 | 설치 및 실행 | 검증 |
| --- | --- | --- |
| [business-toolbox](web-apps/business-toolbox/) | `python3 -m http.server 3000 --bind 127.0.0.1` · `/` | `node --test tests/*.test.mjs` |
| [hwaro-samjung](web-apps/hwaro-samjung/) | `npm ci`, `npm run dev` · `/hwaro-samjung/` | `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run test:browser` (`CHROMIUM_PATH`) |
| [내면의 우주](web-apps/Inner-Universe/) | npm ci, npm run dev · /Inner-Universe/ | npm run typecheck, npm run lint, npm test, npm run test:rooms, npm run build, npm run test:e2e |
| [Frontier](web-apps/Frontier/) | `npm ci`, `npm run dev` · `/Frontier/` | `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e` (`FRONTIER_CHROMIUM`) |
| [EnglishTown](web-apps/EnglishTown/) | `npm ci`, `npm run dev` · `/` | `npm run build`, `npm test` (`CHROMIUM_PATH`) |
| [My-Universe-Picture](web-apps/My-Universe-Picture/) | `npm ci`, `npm run dev` · `/My-Universe-Picture/` | `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e` (`PLAYWRIGHT_CHROMIUM_EXECUTABLE`) |

화로삼중과 Frontier의 브라우저 테스트는 둘 다 포트 `4173`을 사용하므로 순서대로 실행합니다. 각 앱의 README에 상세 절차가 있습니다.

## 포털에서 통합본 열기

저장소 루트에서 앱별 의존성을 설치한 뒤 포털 미리보기를 실행합니다.

```bash
for app in hwaro-samjung Frontier EnglishTown My-Universe-Picture Inner-Universe; do
  npm --prefix "web-apps/$app" ci || exit 1
done
node scripts/preview-site.mjs
```

Windows PowerShell에서는 `npm.cmd`를 사용합니다. Node 기반 통합 미리보기는 Python 설치 없이 실행할 수 있습니다. 브라우저에서 `http://127.0.0.1:3000/AI-Web-Lab/`을 열고 **세계 탐험**에서 앱을 선택합니다. 포트가 사용 중이면 `--port`로 지정합니다. 미리보기는 공개 사이트와 동일한 하위 경로로 각 앱의 빌드를 제공합니다. 소스 변경 후 미리보기를 다시 실행하면 새 결과를 볼 수 있습니다. 기존 Python 진입점도 동일한 Node 빌더를 호출합니다.

## GitHub Pages

공개 포털은 [munwonwe.github.io/AI-Web-Lab/](https://munwonwe.github.io/AI-Web-Lab/)입니다. 이 저장소의 **Settings → Pages → Build and deployment → Source**는 **GitHub Actions**를 사용합니다. `main`의 [AI-Web-Lab Pages 워크플로](.github/workflows/pages.yml)가 앱별 테스트와 통합 경로 검사를 통과한 산출물을 배포합니다. 배포 후 공개 URL을 데스크톱과 모바일 폭에서 다시 검사합니다.

스토리지 호환성, 기존 저장소 운영 계획과 복구 절차는 [Pages 운영 안내](docs/PAGES-OPERATIONS.md)에 있습니다.

## 변경 관리

프로젝트 소스, 잠금 파일, 테스트와 원본 워크플로는 `web-apps/<프로젝트>/`에 있습니다. 중첩된 `.github/workflows/`는 원본의 실행 절차를 확인하는 데 사용합니다. 통합 기준 커밋과 파일 검증 절차는 [마이그레이션 계획](docs/MONOREPO-MIGRATION.md)에 기록되어 있습니다.
