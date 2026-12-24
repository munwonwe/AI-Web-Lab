# Evergreen English Village v1.0 — Immersive Experience Edition

**A Little Village, A Whole New World.**

영어로 만나는 작은 마을, 그곳에서 시작되는 새로운 세상. Evergreen Village는 영국 시골 마을을 배경으로 한 가상의 온라인 영어 학습 체험입니다.

## 주요 기능

- SVG 마을 지도에서 여덟 장소로 이동하고 공간별 체험을 진행합니다.
- 시그니처 프로그램 10종에 각각 선택형 미션 5개와 정답 해설이 있습니다.
- 입국 심사, 디지털 여권, 첫 완료 시 스탬프와 50 XP, 5단계 레벨, 업적, 참가 인증서 인쇄를 제공합니다.
- 진행 상황은 브라우저 LocalStorage에 저장됩니다. 여권 JSON을 다운로드하거나 복원할 수 있습니다.
- 낮과 밤, 계절 테마, 애니메이션 감소, 날짜 기반 일일 미션과 가상 주간 신문, 보물찾기, 갤러리, 체험 일정 데모를 제공합니다.

## 실행 및 검증

Node.js 24를 사용합니다. React, TypeScript, Vite와 CSS로 구성되어 있으며 API 키가 필요하지 않습니다.

```bash
npm ci
npm run dev
npm run build
npx playwright install chromium
npm test
```

테스트는 `dist`를 `/EnglishTown/` 하위 경로에서 서비스합니다. 시스템 Chromium을 쓰려면 `CHROMIUM_PATH=/usr/bin/chromium npm test`를 실행합니다.

## 파일 구조와 콘텐츠 편집

| 경로 | 역할 |
| --- | --- |
| `src/main.tsx` | 사이트 화면, 해시 라우팅, 언어 및 테마 설정 |
| `src/content.ts` | 장소 목록, 학습 질문, 정답, 해설 |
| `src/Activities.tsx` | 장소별 주문, 단서, 장바구니, 역할극 등 |
| `src/Lesson.tsx` | 선택형 문제 진행과 영어 음성 |
| `src/Map.tsx` | SVG 지도 및 장소 링크 |
| `src/passport.ts` | 여권 저장 데이터, 복원 검증, 보상 |
| `src/style.css` | 화면, 반응형 및 인쇄 스타일 |
| `public/` | 사이트 이미지 |
| `tests/` | 브라우저 검증 및 하위 경로 테스트 서버 |

프로그램을 추가할 때는 `src/content.ts`에 고유 ID, 제목, 한국어 제목, 학습 목표, 난이도, 시간, 미션을 등록합니다. 각 미션에는 상황, 정답, 오답 두 개와 해설이 필요합니다. 여권 복원 검증은 콘텐츠에 등록된 ID를 사용합니다. 날짜별 콘텐츠와 계절 이벤트는 `src/main.tsx`의 데이터에서 편집합니다.

## GitHub Pages

1. GitHub 저장소에서 **Settings → Pages → Build and deployment → Source → GitHub Actions**를 선택합니다.
2. 배포할 변경을 `main`에 반영합니다. `main`에 반영한 뒤 **Actions → GitHub Pages → Run workflow**로 수동 재실행할 수도 있습니다.
3. 워크플로가 완료되면 Actions의 배포 URL을 확인합니다. 상대 Vite base 및 해시 라우팅으로 저장소 하위 경로에서도 정적 리소스와 직접 링크가 작동합니다.

## 이미지와 현재 범위

마을 전경과 갤러리 원본은 이 프로젝트를 위해 OpenAI ImageGen으로 생성했습니다. 외부 이미지나 폰트 파일을 런타임에 요청하지 않습니다. 마을 지도와 건물 아이콘은 프로젝트에서 작성한 SVG입니다.

대화와 해설은 고정 시나리오이며 일부 학습 지시문과 해설은 영어로 유지됩니다. 자유 작성 발표문은 저장 버튼으로 현재 화면에서 읽어 볼 수 있으며 자동 평가나 서버 저장 기능이 없습니다. 영어 음성은 사용자의 브라우저에 설치된 Speech Synthesis 음성에 따릅니다. 여권은 브라우저와 사이트 주소별로 저장되며 회원 계정 및 서버 동기화가 없습니다. 체험 일정은 데모입니다.

향후에는 콘텐츠 번역 분리, 로그인 기반 기기 간 동기화, 예약 백엔드 및 학습 피드백을 추가할 수 있습니다.
