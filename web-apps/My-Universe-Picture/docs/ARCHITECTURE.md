# 구조

```mermaid
flowchart LR
    Files["공개 Markdown·JSON"] --> Validate["content:validate"]
    Validate --> Index["생성 JSON 인덱스"]
    Index --> UI["React 및 HashRouter"]
    UI --> Static["정적 Vite 빌드 → Pages"]
    UI --> API["풀스택 모드 → 같은 출처의 Express"]
    Files --> Seed["최초 초기화"]
    Seed --> SQLite["SQLite"]
    API <--> SQLite
    Artwork["공개 미니룸·갤러리"] --> UI
    UI <--> Storage["브라우저 설정·즐겨찾기"]
    UI --> Chat["기존 Attic AI Worker · Turnstile"]
```

`src/pages`에는 모드를 공유하는 화면, `src/components`에는 공용 UI, `src/features`에는 브라우저 상태와 API 연결을 둡니다. 정적 모드는 Vite의 생성 JSON만 읽습니다. 풀스택 모드는 기본 공개 게시글의 주소를 보존하면서 SQLite의 현재 공개 콘텐츠를 가져옵니다. API가 실패해도 삭제된 글이나 비공개로 전환된 글을 정적 데이터에서 대신 표시하지 않습니다.

`backend/src`에서는 Express 라우팅, 관리자 인증, DB 쿼리를 분리합니다. 게시글 가시성과 인증은 서버가 검사합니다. `shared/contracts.ts`는 API 입력 검증과 화면 타입을 공유합니다. `database/migrations`와 `scripts/manage.ts`는 스키마 변경과 데이터 관리를 담당합니다.
