# AI-Web-Lab — CYBERPUNK METROPOLIS

개발 포털은 정적 HTML·CSS·ES 모듈로 작성되며, 기존 다섯 프로젝트의 빌드 및 공개 경로와 분리되어 있다. HOME, WORLDS, RESEARCH, EXPERIMENTS, PROTOTYPES, ARCHIVE, ABOUT, SETTINGS가 각각 독립 HTML 진입점을 가진다. 포털의 공통 리소스는 `portal/`에 있고 `scripts/build-pages.mjs`가 현재 Pages 아티팩트에 복사한다. 기존 Python 진입점은 같은 빌더를 호출한다.

## 독립 구성

- `portal/js/settings.mjs`: 설정 정규화, 브라우저 저장소, 현지 시간 및 랜덤 테마
- `portal/js/scene.mjs`: 이미지 교차 전환, 시차, Canvas 렌더링, 화면 밖과 비활성 탭 정지, 동적 입자 밀도
- `portal/js/projects.mjs`: 프로젝트 레지스트리와 목록·도시 지도
- `portal/js/audio.mjs`: 원본 Web Audio 환경음 합성, 볼륨, 음소거 및 전환
- `portal/js/main.mjs`: 반응형 메뉴, 설정 대화상자, 전체 화면 및 섹션 이동
- `portal/assets/`: 포털의 로컬 시각 자산. 공방, 실험실과 소개 페이지는 통합 경로의 영어 마을 풍경과 다락방 아바타를 함께 사용한다.

환경은 가상 날씨다. 수동 모드에서 일곱 테마를 선택하고, 현지 시각 자동 모드는 05–07시 안개, 07–17시 화창한 날, 17–20시 노을, 그 외 시간에 별이 빛나는 밤을 선택한다. 랜덤 모드는 선택 즉시 및 활성 화면에서 5분 간격으로 전환한다. 설정 키는 `ai-web-lab.dreamscape.settings.v1`이다. 모바일 화면에서는 저사양 모드를 사용하며 기기의 동작 감소 설정을 존중한다. 움직임을 끄면 입자·시차·전환을 중지한다. 환경음은 사용자가 재생을 선택할 때만 시작하며 새로고침 후에는 다시 꺼져 있다.

## 개발과 검증

루트 README의 개별 앱 설치 및 통합 미리보기 절차를 따른다. Node.js 24에서 `node scripts/preview-site.mjs`를 실행한다. Windows PowerShell에서는 npm 대신 npm.cmd를 사용할 수 있다. Chromium 설치 또는 기존 Chrome 경로 지정 후 다음 명령으로 통합 포털의 환경·탐험 기능을 검사한다.

```powershell
$env:BROWSER_EXECUTABLE = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
node scripts/check-portal.mjs http://127.0.0.1:3000/AI-Web-Lab/
node scripts/check-pages.mjs http://127.0.0.1:3000/AI-Web-Lab/
```

`DREAMSCAPE_SCREENSHOTS` 환경 변수에 폴더를 지정하면 화면 캡처를 함께 저장한다. 통합 검사는 1920×1080, 1440×900, 1280×720, 768×1024, 390×844, 360×800에서 동작하며 환경 전환, 설정 저장, 탐험 링크, 키보드, 환경음 제어, 콘솔·자산 오류를 검증한다.

## 자산 출처 및 사용 기록

초기 13개와 멀티페이지 전환용 5개 WebP는 AI-Web-Lab Dreamscape를 위해 내장 ImageGen으로 새로 생성한 독창적인 시각 자료다. 외부 사진, 상표, 기존 캐릭터, 원본 웹앱의 이미지 또는 외부 이미지 URL을 사용하지 않았다. 원본 PNG를 Chromium Canvas로 WebP 품질 84에 최적화했다. 생성 이미지 사용은 생성 서비스의 적용 약관을 따른다. 마크 SVG는 본 프로젝트를 위해 직접 작성했다.

| 파일 | 생성 프롬프트 요약 |
| --- | --- |
| rain.webp | 비 오는 블루아워, 미래의 정원 도시, 운하, 반사되는 호박색 창문, 청보라 안개 |
| snow.webp | 황혼의 미래 도시, 눈 덮인 정원과 건물, 따뜻한 실내 조명 |
| sun.webp | 물과 조경이 어우러진 미래 도시, 밝은 아침 햇살과 푸른 하늘 |
| stars.webp | 깊은 밤의 미래 도시, 별과 은하수, 강과 따뜻한 창문 |
| twilight.webp | 금빛 석양과 보랏빛 하늘, 고요한 운하와 유리 건축 |
| fog.webp | 은빛 안개에 층층이 가려진 미래 도시와 확산되는 조명 |
| storm.webp | 깊은 청색 폭풍 구름, 젖은 도로, 구름 속 부드러운 번개 |
| business.webp | 미래 도시 위 금융·경영 연구센터, 추상적인 분석 화면 |
| hwaro.webp | 프리미엄 정원 식당, 나무·석재와 따뜻한 조명 |
| frontier.webp | 해안 탐험 기지, 여행과 먼 산·바다 |
| english.webp | 푸르른 미래 도시 속 따뜻한 영국 마을과 도서관 |
| attic.webp | 비 오는 도시를 내려다보는 고요한 다락방, 램프와 책 |
| map.webp | 운하, 공원, 다섯 지구가 연결된 미래 정원 도시의 조감도 |
| research.webp | 유리와 석재 연구 관측소, 정원과 산, 따뜻한 기기 조명 |
| experiments.webp | 광학 장치와 연구 벤치가 있는 미래 AI 실험실 |
| prototypes.webp | 정밀 공구, 전자 부품과 설계 작업대가 있는 미래 공방 |
| archive.webp | 곡선형 유리 도서관과 조용한 기록 보관 공간 |
| about.webp | 미래 도시를 바라보는 따뜻한 개인 작업실 |

모든 환경음은 브라우저에서 난수 기반 원본 소음 버퍼에 주파수 필터를 적용해 합성한다. 빗소리, 바람, 겨울 바람, 도시 환경음 및 폭풍 소리를 테마에 맞춰 전환한다. 외부 음원, 음악, 기존 멜로디, 오디오 서비스 또는 유료 API를 사용하지 않는다.

### Metropolis 추가 자산

OpenAI 이미지 생성 도구로 이번 개편에 맞게 제작하고 Chromium에서 WebP로 인코딩했다. 실제 업체나 커뮤니티의 사진이 아니다.

- `portal/assets/metro/`는 같은 전망대에서 본 일곱 날씨와 다섯 구역의 조감도다. 지도 좌표는 3:2 원본 기준이며 원래 Dreamscape 자산도 보관했다.
- `Frontier/public/images/ridge.webp`는 해안 트레킹을 표현한 가상 장면이다.
- `EnglishTown/public/`의 immigration, mystery, market, lab, theatre는 마을의 다섯 장소다. 기존 카페와 역, 도서관 이미지는 그대로 사용한다.
- 다락방 소품은 해당 앱의 `design/ASSET_LICENSES.md`를 따른다. 화로삼중은 기존 콘셉트 이미지와 메뉴 데이터를 사용한다.
