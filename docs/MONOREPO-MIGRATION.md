# AI-Web-Lab 웹 프로젝트 통합

기준일: 2026-12-28 (KST)

이 문서는 최초 통합 기준점과 검증 이력을 기록합니다. 정리 후 운영 절차, 보존 브랜치·태그 매핑 및 복구 기준은 [Pages 운영 문서](PAGES-OPERATIONS.md)를 참고합니다.

목적: 별도 운영 중인 공개 웹 프로젝트 다섯 개의 Git 이력과 파일을 기존 AI-Web-Lab 아래에 보존·통합한다. 프로젝트 기능, 디자인, 기존 배포 주소 및 원본 저장소를 변경하지 않는 것이 우선이다.

## 원본 기준점 (GitHub main 조회 결과)

| 저장소 | main 커밋 | 루트 트리 | 추적 파일 수 |
|---|---|---|---:|
| [AI-Web-Lab](https://github.com/munwonwe/AI-Web-Lab) | `916790cb924b8037b3d959579b7e1c7d23ea26f7` | `85d67400010dda950905f5a17f37389bbfbfd9d2` | 7 |
| [business-toolbox](https://github.com/munwonwe/business-toolbox) | `cb3881fd8bfe0d17d484f0503aed559a7604c663` | `885efd2442aea189a8e49db07e4b470a89e52382` | 32 |
| [hwaro-samjung](https://github.com/munwonwe/hwaro-samjung) | `28111e9157174d0ef8cc24cfae59a7f3e6523d63` | `3d77a229d226633a7c4eb63879e151931350b19e` | 119 |
| [Frontier](https://github.com/munwonwe/Frontier) | `b37e78474cc33844480324518f0eb8e061153dcb` | `e162af57cb793a4193918eb2a15ad8cff4ef17c7` | 46 |
| [EnglishTown](https://github.com/munwonwe/EnglishTown) | `5a911b8739675412d3af003f1f76d6de2c935ee8` | `5144cbbed0f20d27a69a82f653dbaecf89df5301` | 23 |
| [My-Universe-Picture](https://github.com/munwonwe/My-Universe-Picture) | `bab3ec64c638b14d81e4644745abee839c99b038` | `fef5879195760802b21056d887cae695322781eb` | 77 |

다섯 원본 프로젝트의 트리에는 총 297개 blob 항목이 있으며, 조회한 트리 응답은 모두 잘리지 않았다. Git submodule 항목은 없었다. LFS 포인터와 과거 이력 내 기밀정보 여부, 로컬 작업 상태, 실제 배포 동작 여부는 아직 검증하지 않았다.

## 대상과 구조

대상: `munwonwe/AI-Web-Lab`, 작업 브랜치: `integration/web-monorepo`.

기존 포털과 `archive/`, `experiments/`, `prototypes/`, `web-apps/index.html`을 유지한다. 기존 분류를 활용해 다음 다섯 독립 디렉터리를 추가한다.

```text
web-apps/
  index.html                # 기존 목록 페이지
  business-toolbox/
  hwaro-samjung/
  Frontier/
  EnglishTown/
  My-Universe-Picture/
```

비공개 My-Universe와 ING-Robotics, 빈 Inner-Universe, 접근 미확인 Web-Projects는 제외한다. 기존 저장소 삭제·아카이브, visibility 변경, 기존 CI·Pages 설정 변경, main 머지 및 강제 푸시는 금지한다.

## 실행 조건 및 절차

이번 실행에는 사용자의 지시에 따라 1번과 6번의 Claude 호출 조건을 적용하지 않았다.

1. Windows 로컬 Codex에서 AI Bridge `claude_status`를 실행한다. `ask_claude`로 공개·비식별 구조 요약과 합의된 제약만 전달하여 이전 방식과 위험을 독립 검토한다. 이 협업이 요구된 경우 도구 불가 또는 호출 실패 시 임의로 GPT 단독 작업을 진행하지 말고 알린다.
2. 새 작업 폴더에 AI-Web-Lab과 각 공개 원본을 안전하게 clone/fetch한다. 로컬 기존 작업 폴더도 읽기 전용으로 점검하여 미커밋 작업과 원격 미푸시 커밋을 보고한다. 원본 변경은 하지 않는다. 저장소별 열린 PR, 다른 활성 브랜치, LFS, submodule, 특수 파일 및 현재/과거 이력의 기밀·개인·회사 자료 노출 가능성을 확인한다. 위험이 있거나 조회 기준 SHA가 변경됐으면 보고하고 필요 시 결정받는다. 전체 이력을 공개 대상으로 재푸시할 때 민감정보 재노출 여부를 특히 확인한다.
3. 작업 브랜치만 체크아웃하고 깨끗한 작업 트리에서 각 원본 SHA를 가져온 뒤, `git subtree add --prefix=web-apps/<repo> <source-commit>` (squash 없이) 또는 검증된 동등 방식으로 통합한다. 기존 디렉터리와 충돌하면 중단한다. 원본 .github/workflows는 중첩된 원본 기록으로 보존되지만 통합 저장소의 루트 Actions로 자동 실행되지 않는다.
4. **무변경 검증:** 각 앱의 `git rev-parse HEAD:web-apps/<repo>`가 표의 원본 루트 트리 SHA와 일치하는지 확인한다. `git merge-base --is-ancestor <source-commit> HEAD`와 Git 객체 무결성 검사를 수행한다. 원본 기준과 경로·파일 모드·blob SHA의 차이를 확인하고 원본 main과 대상 main이 그대로인지 재확인한다.
5. 앱별 원본 환경과 빌드/테스트 명령을 확인하여 별도로 실행한다. lockfile과 기존 파일을 수정하지 않고, 실패를 원본 대비로 구분한다. 원본과 통합본에서 기존 경로·페이지·주요 기능·브라우저 저장값·모바일 화면 등의 동일 동작을 검증한다. 공개 키와 관리용/비밀 키를 구분하고 실제 사용자 데이터·토큰을 수집하거나 전송하지 않는다.
6. Claude 독립 리뷰 후 결과를 보고한다. 검증 완료 후 작업 브랜치만 push하고 draft PR을 생성한다. 실제 main 병합과 Pages 변경은 사용자 검토 후 별도 단계로 남긴다.

## 배포 분리

이 단계에서는 실제 배포를 변경하지 않는다. 이후 필요 시 각 앱의 Vite base, 라우팅, 정적 자산 경로, deep-link/404 처리, canonical/OG URL, 브라우저의 origin 단위 저장소 키 충돌, 인증 및 외부 연동 허용 도메인을 점검한다. 필요한 배포 경로 설정 처리만 별도 커밋에서 검토한다. 기존 배포와 새 주소는 병행할 수 있어야 하며, 기존 링크를 끊지 않는다.

## 검증 결과

다섯 프로젝트를 squash 없이 `git subtree add`로 가져왔다. 각 하위 트리 ID가 위 표와 일치했고, 파일 경로·모드·blob 비교에서 차이가 없었다. 원본 `main`에서 접근 가능한 28개 커밋을 원래 커밋 ID로 추적할 수 있으며, `git fsck --full`을 통과했다. 가져온 이력에서 Git LFS 포인터나 서브모듈을 발견하지 않았고 Gitleaks 탐지 항목은 0건이었다. Business Toolbox의 별도 PR 브랜치는 원본 저장소에 있다.

Node.js 24.22.3과 시스템 Chromium으로 원본과 통합본을 각각 검증했다.

| 프로젝트 | 단위 테스트 | 브라우저 테스트 | 빌드 |
| --- | ---: | ---: | --- |
| business-toolbox | 27 통과 | 샘플 대시보드 확인 | 정적 파일 |
| hwaro-samjung | 5 통과 | 11 통과 | 원본과 동일 |
| Frontier | 3 통과 | 17 통과 | 원본과 동일 |
| EnglishTown | — | 4 통과 | 원본과 동일 |
| My-Universe-Picture | 3 통과 | 8 통과 | 원본과 동일 |

각 프로젝트의 독립 개발 서버와 모바일 포털에서 다섯 앱을 여는 동작을 확인했다. 화로삼중·Frontier·My-Universe-Picture의 타입 검사와 린트도 통과했다. 로컬 실행 절차는 [AI-Web-Lab README](../README.md)에 있다. My-Universe-Picture의 채팅 검증에는 기존 테스트의 모의 응답을 사용했다.
