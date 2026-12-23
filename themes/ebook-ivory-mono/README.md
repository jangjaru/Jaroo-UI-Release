# Numbered project highlighters — 2026-12-23

**CSS 0.3.14 · Indicators 0.3.31** (Clock/Status unchanged)

- `00.`–`10.` prefixes now select 11 distinct pastel highlighter colors regardless of the project name. Existing Korean organization mappings and the irregular paper-marker shape are retained.
- CSS 0.3.14: all decorative project and active title highlighters now use 50% opacity. The two New Chat swipes use 45% and 9% alpha (49.95% combined where they overlap). Palette, marker geometry, numbered markers and functional status/search colors are unchanged.
- Only native project title labels are marked. A split title is marked once; renamed or non-numbered labels are reconciled by the existing sidebar update pass. No title changes, new observers, network requests or sorting changes.
- Install/update both [CSS](https://raw.githubusercontent.com/jangjaru/Jaroo-UI-Release/main/themes/ebook-ivory-mono/theme.user.css) and [Indicators](https://raw.githubusercontent.com/jangjaru/Jaroo-UI-Release/main/themes/ebook-ivory-mono/indicators.user.js), keeping the existing extension entries, then refresh ChatGPT.
- Verified JavaScript syntax and 64 mock-DOM/static checks (numbered titles, all legacy groups, split labels, rename cleanup, chat exclusion and 11 distinct CSS colors). Chromium launcher lacks its executable; signed-in browser rendering remains unverified.

---

# E-book Input Priority & Reading Controls — 2026-12-18

**CSS 0.3.11 · Indicators 0.3.30 · Clock 3.11.59 · Status 6.9.20**

- 기존 E-book 색상·격자·폰트·기본 크기(15.5px)·폭·사이드바·Clock·Status 기본 시각 설계와 기존 기능 유지. 입력/IME 시 비긴급 작업을 병합하여 우선 처리하고 실제 전송·첨부·탐색 작업은 기존 의미 보존. 비긴급 마커 업데이트는 잠시 지연될 수 있음.
- Search: Alt+Shift+F (IME 제외), 현재 불러온 질문·답변 미리보기·제목의 검색어 강조, 현재 읽는 위치 표시/목록 이동. 전체 대화 본문이나 서버에 있는 과거 대화 전체 검색은 아님. 위치 추적은 Search를 열었을 때만 수행하며 닫으면 해제.
- Search 하단 '읽기 설정 · 성능 진단': 본문 글자 크기(기본 15.5px, 14/17/19px), 본문 폭(기본, 최대 640/1040px), 기본값 복원. 현재 브라우저에 두 개 설정값만 저장하며, 편집기/코드/표 등의 원래 타이포그래피 유지. 넓게는 네이티브 DOM 폭 구조에 의존.
- '8초 성능 측정': 입력 이벤트→다음 프레임 콜백 p95, Long Task(지원 환경), Indicators/Clock/Status 모듈별 동기 실행 횟수 및 평균/최대. 요청 시에만 실행하고 입력 텍스트·대화 내용·ID·URL을 수집하지 않으며 측정 결과를 저장/전송하지 않음. 지원하지 않는 모듈은 별도 표시. 실제 화면 출력 시간과는 다른 참고 지표.
- 검사: 3개 JS 구문 검사, 기존 입력우선 7개 모의·원문 검증 그룹 및 신규 8개 검증 그룹 통과. 512 scheduler · 540 button classifier · 320 keyboard/IME 조합과 새 검색 리터럴/단축키/위치·설정 저장 및 복원·진단/기존 CSS와 core 원문 대조. 합성 모형에서 visual pass 50→4, visibility probe 540→300, key route/closest 640→2 (실측 렌더링 속도 또는 체감 성능 개선율 아님). 실제 로그인 Chrome 렌더링·한글 IME·확장 프로그램 상호작용은 미검증(실행 바이너리 없음).
- 설치: [CSS](https://raw.githubusercontent.com/jangjaru/Jaroo-UI-Release/main/themes/ebook-ivory-mono/theme.user.css) → [Indicators](https://raw.githubusercontent.com/jangjaru/Jaroo-UI-Release/main/themes/ebook-ivory-mono/indicators.user.js) → [Clock](https://raw.githubusercontent.com/jangjaru/Jaroo-UI-Release/main/themes/ebook-ivory-mono/clock.user.js) → [Status](https://raw.githubusercontent.com/jangjaru/Jaroo-UI-Release/main/themes/ebook-ivory-mono/status.user.js). 기존 이름/namespace 항목을 업데이트하고 중복 활성화 금지. Ctrl+Shift+R. 다른 테마 및 공유 Mapper 변경 없음.
- 복구 기준: 3e2b899d1bd58c12276f05512cbdc2af97b90de8. 이 판본을 보존하며 필요시 브라우저 확장 프로그램에서 해당 파일로 수동 복원. 진단은 코드/모의 검증 범위와 실제 사용 환경을 구분.

---

# Input priority — verification candidate (2026-12-18)

- Candidate only; stable main and automatic-install URLs are not changed. Base: 3e2b899d1bd58c12276f05512cbdc2af97b90de8.
- Indicators 0.3.29: input/IME-aware coalescing of nonurgent NAV/SENT/HEADER work (intentional wait limited to 500ms; old 180ms scroll cap retained). Explicit navigation bypasses the gate. Existing composer quiet timer is reused instead of reset on every key; hidden-tab cleanup and a fallback editable-mutation guard. Native editor contents, attachment events, CSS, outline and existing status evidence are not rewritten.
- Status 6.9.19: ignore ordinary keys/IME before expensive submit checks; classify plausible native STOP/SEND/VOICE controls by existing exact evidence before requiring the unchanged visibility check. Reuse click classification. RUN/DONE and synchronization/state-machine logic unchanged.
- CSS 0.3.10 and Clock 3.11.58: byte-identical to base. Original typography, grid, colors, spacing, and all UI styles preserved. No new timers, observers, network requests, or permissions.
- Verification: both scripts pass node --check; 7 mock/byte-parity groups passed (512 idle scheduler conditions; 540 button combinations; 320 keyboard/IME combinations). A simulation with 50 visual requests over 2 seconds produced 50 → 4 visual passes; mock button classification needed 540 → 300 visibility checks; route/closest operations in keyboard test 640 → 2. These are synthetic operation counts, NOT measured browser speed. Local Chromium launcher has no installed executable; real Chrome timing, actual signed-in DOM and Korean IME visual/interaction regression are NOT verified. Delay of nonurgent presentation updates is intentional.
- Test only on an isolated Chrome profile, replacing existing same-name modules (no duplicates); validate typing, attachments, project role/order, Search, status transitions and tab sync. Then review main promotion separately. Rollback: restore both scripts from the fixed base revision; CSS/Clock need no change, and no profile values are migrated.

# Calm reading — CSS v0.3.10 / Indicators v0.3.28 (2026-12-18)

- 사용자 선택: 기존 모눈종이 격자선 불투명도 9% → 1.8%(80% 감소); 기존 22px 간격, 배경색, 종이 질감 보존. JS 첫 페인트 브리지도 동일.
- 일반 문장·전송한 질문: Pretendard Variable(로컬, 일반 Pretendard/맑은 고딕 등 대체 가능), 15.5px / 450 / 행간 1.75 / 기본 자간. 본문 제목의 기존 크기와 강조 계층, 표·코드·위젯·사이드바·Clock/Status 및 작성 중인 입력창은 유지.
- 기존 전송 메시지의 읽기 전용 서식 보정 루틴만 새 CSS 토큰을 따르도록 조정. 기존 복원 로직 사용; 새 감시기·네트워크·타이머 없음. JS 구문 및 7개 모의/원문 검증 통과; 실제 로그인 Chrome 렌더링은 사용자 적용 후 확인. 이전 기준 d708c02386577f7286f2af3b61f6ea9125a80277.

# Paper theme rollback — CSS v0.3.9 / Indicators v0.3.27 (2026-12-18)

- 사용자 요청으로 Paper 전환 기능 도입 전 상태(CSS v0.3.7 / Indicators v0.3.25)로 복구. 기존 격자, 색상, Search 및 프로젝트 카운터 제거 상태를 그대로 유지. Clock v3.11.58 / Status v6.9.18 변경 없음.
- 기존 설치의 자동 업데이트를 위해 버전만 상향. 복구 파일을 이전 버전과 역비교하여 버전 문자열 외의 차이가 없음을 확인. Indicators JS 구문 검사 통과. CSS와 JS 모두 업데이트 후 새로고침.
- 복구 기준 커밋: 9709a354bacdbe693bf021b741a74d6d704ad75d. Paper 실험은 이전 커밋에 보존.

# Quiet Reading Paper — CSS v0.3.8 / Indicators v0.3.26 (2026-12-18)

- 본문 격자 제거. Warm Ivory(기본, 은은한 질감), E-Ink Mono(무질감), Vintage Paper(따뜻한 미세 질감) 세 프리셋. 본문/사용자 말풍선/입력창 색감과 일반 답변 행간을 조정. 기존 사이드바, 브랜드, 역할 색상, Clock/Status, 글꼴 크기와 코드/표 구조는 유지.
- 기존 대화 Search 옆 Paper 버튼에서 즉시 전환. 선택값은 해당 브라우저의 localStorage에 프리셋 ID만 기록하며, 새로고침/대화 이동 및 같은 출처의 다른 탭에 적용. CSS가 없거나 이전 버전이면 버튼 숨김. CSS 단독 사용 시 Warm Ivory. 프로젝트 홈/새 채팅에는 마지막 선택을 적용하고, Paper 버튼은 대화 화면에서 제공.
- 기존 Search의 Shadow DOM/수명주기 재사용. 외부 요청/추가 주기 작업/새 MutationObserver 없음. 선택 팝업은 Search와 동시에 열리지 않으며 Esc, 외부 클릭, 선택으로 닫힘. CSS/JS 두 파일을 함께 업데이트.
- 검증: JS 구문 및 모의 테스트 14개 통과(기본값/3종 전환/저장·복원/잘못된 값/저장 차단/팝업·Search/탭 동기화/해제/기존 실행 패스/CSS 검토). 실행 환경에 Chromium 실행 바이너리가 없어 실제 렌더링 테스트는 미실시. 실제 로그인 Chrome DOM에서의 시각 검수는 사용자 적용 후 확인 필요. 이전 기준 커밋 9709a354bacdbe693bf021b741a74d6d704ad75d.

# Indicators v0.3.25 — 프로젝트 대화 수 카운터 제거 (2026-12-14)

- 사용자 보고: 접힌 프로젝트에서 '?' 표시, 일부 카운트 불일치 및 마우스 위치에 따른 숨김. 기존 구현은 현재 로딩된 네이티브 DOM 또는 명시된 총계 속성만 사용하므로 전체 대화 수를 계속 보장하지 못함. 사용자의 조건부 제거 요청에 따라 프로젝트 대화 수 표시를 폐지. 캐시/추정, 비공개 API 요청, 자동 프로젝트 펼치기 없음.
- 프로젝트 카운트 집계·배지 생성·고정 레이어·개별 좌표 갱신·카운터 전용 hover/focus 리스너 4종과 총계 전용 감시 속성 6종 제거. 이전 런타임 잔여 배지를 1회 정리. 기존 rail 마커는 사이드바 글꼴/스크롤바/공유 탐색 범위 호환을 위해 유지(숫자 계산 없음). 고정 상단의 위치 갱신 및 네이티브 Dot 숫자 서식, 프로젝트 정렬과 역할/색상, 대화 검색, Clock/Status는 유지. CSS v0.3.7은 기존 디자인 보호를 위해 원문 유지(카운터 전용 규칙은 미사용).
- 검증: JS 구문, 집계 및 위치 코드 제거, 공유 헬퍼 원문 보존, 11개 모의 조건(레거시 정리, rail/Dot 유지, 스크롤 병합/복귀·정리) 통과. 실제 사용자 브라우저의 화면·성능은 적용 후 확인. 기준 9c0456a072b147641d3d40daf6b6d9b229cf0b88 보존.

# Clock v3.11.58 — 브랜드 심볼 상단 정렬 (2026-12-14)

- v3.11.57의 흑백 SVG를 그대로 사용. 신규 app-shell의 기존 모드 버튼 영역을 활용해 확인된 검색/사이드바 버튼 SVG 상단선에 심볼을 맞추고, 회사명은 아래에서 정상 문서 흐름 유지. 중복 심볼은 제거하지 않고 조건부 숨김. 기존 제목·형광펜·하단 정보는 보존.
- 실제 버튼·클리핑·너비·배율을 검증하고, 좁은 영역에서는 최소 24px 조건 내에서만 크기 조정. 안전한 상단 위치를 확인할 수 없으면 기존 v3.11.57 배치 유지. 기존 모드 버튼 접근성·클릭 복구, 다른 네이티브 컨트롤 미변경, 해제 시 속성 복원. 추가 감시기·타이머·네트워크 없음.
- JS 구문 및 10개 기하 모의 조건 통과. 실제 로그인 Chrome의 상단 픽셀 정렬은 사용자 적용 후 확인. 이전 커밋 a10f577e107b817dbe6ca25f0dc282ee28cd77a4 보존.

# Clock v3.11.57 — Jaroo 흑백 브랜드 심볼 (2026-12-14)

- 대표님 제공 사이트 로고 캡처 기준으로 보라색 타일을 검은색(#000000) 라운드 사각형으로, 내부의 J형 기하학 심볼을 흰색(#FFFFFF)으로 재구성. 사이트 원본 벡터 파일은 미확보로 캡처 기반 재현.
- 기존 Shadow DOM 브랜드 버튼의 제목 위에 32px 인라인 SVG 배치(좁은 폭에서는 26px). 기존 Jaroo's Company 제목, 형광펜, 서브카피, 메뉴 클릭/접근성, LIFE CLOCK/Status 로직 유지. 외부 요청·새 타이머·옵저버 없음.
- JS 구문 및 변경 원문 역비교 통과. 실제 로그인 UI 표시·전체 사이드바 높이는 적용 후 확인. 이전 커밋 5da68ed2ca726d10861cb7514c03ab91b1c05c73 보존.

# Clock v3.11.56 — 신규 ChatGPT 사이드바 호환성 보완 (2026-12-11)

- 사용자 진단: v3.11.55 host 생성, state=hidden, reason=flow-anchor-unavailable. 신규 aside.app-shell-left-panel 및 button[data-initial-home-action="new-chat"] 확인. 모드 버튼은 인식 중. 신규 메뉴 삽입 경로 실패에 대한 보완.
- 새 app-shell에서 확인된 New Chat 속성을 우선 탐색. 해당 버튼 조상 경로의 실제 세로 레이아웃과 폭을 검증하고 display:contents 래퍼는 삽입 참조로만 사용. 가로 toolbar/미검증 grid/좁거나 숨겨진 영역은 제외. 기존 겹침 방지와 신규 헤더 기하 가드 적용. 이전 탐색·삽입 경로 유지.
- CSS, Status, Indicators, Mapper, Calendar, 기존 Clock 계산/개인 설정/날씨/시각 디자인 변경 없음. 추가 타이머·감시·네트워크·권한 없음. JS 구문 및 12개 합성 선택/배치 조건 통과. 실제 로그인 DOM 전체와 브라우저 시각 검증은 별도 사용자 확인 필요. 이전 커밋 4716b48ace6cb7ff5b07e33180d41dcdcd9cc22d 보존. 기존 업데이트 URL 유지.

# Indicators v0.3.24 — 스크롤 경합 완화 / 표시 연산 경량화

- 기준 b14ba37640195f0967278afff5e0e331198ea9c8 (0.3.23). 기존 CSS, Clock, Status, Mapper 및 모든 색·글꼴·카운터·역할·검색·입력 구조 유지. 스크롤 중 발생한 비긴급 NAV/SENT/HEADER 표시 패스를 110ms 정지 구간으로 병합하고, 요청 후 180ms의 의도적 대기 상한을 적용. 화면 프레임/브라우저 스케줄링에 따른 추가 지연은 별도. 실제 페이지 이동, 최초/복귀, 입력/첨부 레이아웃은 즉시 경로 유지. 기존 수동/자동 스크롤 위치 처리 및 Status 증거 감시/통신은 변경하지 않음.
- 기존 passive scroll 리스너의 시각만 재사용; 스크롤 자체는 전체 재탐색을 요청하지 않음. 비활성/종료 시 1회 지연 타이머 정리. 카운터의 모양·글꼴 CSS 변수는 해당 모양이 변경된 경우에만 재적용하고 위치는 기존처럼 갱신. 보낸 메시지 직접 텍스트 검사 중간 배열 제거. 종이 질감은 별도 합성 Chromium 샘플에서 정적 PNG와 스크롤 차이가 작아 변경하지 않음.
- 검증: JS 구문, 실제 스케줄러 모의 시간(연속 스크롤, 대기 상한, 요청 병합, 경로·편집 우선, 숨김/복귀) 통과. 실제 로그인 Chrome의 FPS/CPU/RAM은 미측정이며 지연된 표시 보정은 잠깐 뒤 반영될 수 있음. 기존 원복 기준은 위 커밋.

# Indicators v0.3.23 — 초기 화면 전환 완화

- 기준 4953b38ac8f4ee64b0ecaf5c0139761493237897. 기존 E-Book CSS v0.3.7, Clock/Status/Mapper, 모든 레이아웃과 상태 통신 불변. document-start에서 Stylus의 실제 CSS 버전 토큰이 아직 없다면 기존 색·로컬 글꼴·22px 모눈·확인된 입력창 외곽선의 경량 임시 CSS만 적용. 실제 Stylus가 인식되면 제거하며 최대 1.6초 후 무조건 제거. 화면을 숨기거나 원격 CSS를 가져오지 않음. 낮은 선택자 우선순위로 정식 CSS 우선. Stylus를 의도적으로 비활성화한 경우 잠시 임시 스타일이 나타날 수 있으므로 Indicators도 함께 비활성화.
- Navigation API currententrychange에서 실제 pathname 변경을 기존 rAF 스케줄러에 전달; 같은 경로 중복 생략. 기존 MutationObserver와 복귀 경로 유지. 상태 신호·입력·IME·스크롤·디자인·개인정보 변경 없음.
- 구문, 임시 CSS 즉시/지연 루트·정식 CSS 발견·타임아웃·dispose 4가지 모의 검증, 경로 변경 중복 억제 검사. 실제 로그인 Chrome의 cold reload/SPA 프레임 시간은 미측정. Chrome 또는 확장 프로그램 주입 이전 프레임 및 실제 DOM 생성 이후의 동적 표시 차이는 완전 제거 보장하지 않음.

# 성능 최적화 2차 — Clock v3.11.55 / Indicators v0.3.22 / Status v6.9.18 / Mapper v1.3.7 (2026-11-25)

- 기준: 25292b482cd477e6db0645c323a525b4c89a41d7. Stylus CSS v0.3.7 및 기존 JS의 디자인 CSS, 글꼴, 애니메이션, 설치 URL 유지. Calendar 및 Dracula CSS/Clock/Status 미변경. 공용 Mapper만 표시 전용 최적화 적용.
- Clock: KST 일자·은퇴일별 이후 근무시간 합계 캐시, 현재일 근무시간만 계산. 근무·점심·주말·은퇴 경계 및 시간 역행의 기존 계산 결과 보존.
- Indicators: 숨김 탭의 sidebar/composer/mode/outline 감시 및 UI ResizeObserver 3개, 예약 frame·타이머 정지. 복귀 시 전체 갱신 및 열린 검색의 검색어·상태 보존. MutationRecord 배열 복제·이미 완료된 pass의 탐색 생략, sent typography 선언 목록 재사용. Status 독립 감시 유지.
- Status: 대량 childList 배치의 행 재사용 판정에서 변경 노드 집합과 조상 체인 이용, 작은 배치 기존 방식 유지. 카운터 단일 순회, 팝업 클릭 경로 재사용. RUN/DONE, 네이티브 상태 전이, 리스, 탭 통신 및 ACK 정책 변경 없음.
- Mapper: 숨김 탭의 감시·복구 interval·예약 frame 정지, 복귀 시 재연결·갱신, 최초 중복 frame 제거 및 진단 버전 일치.
- SHA256 목록의 기존 E-book 4개 값이 6.9.12 시점에 머무른 것을 과거 커밋의 실제 해시로 확인하여 최신 값으로 정정.
- 검증: JS 4개 전후 구문, 근무시간 19578조건, 자체 변경 판정 128조건, 행 이동 300개 모의 배치, Indicators/Mapper 숨김·복귀·정리 상태 모의 검증. 실제 로그인 Chrome/IME/동기화 장시간 회귀·CPU/메모리/프레임 실측, 개발 저장소 동기화는 별도. 실제 절감률은 미측정.
- 문제가 발생하면 위 기준 커밋의 파일로 복원. 설치 및 업데이트 URL 유지.

# Status v6.9.17 — 리뷰 목록 헤더 가독성 개선

- Only tasks to review 아래 `Running · Completed` 및 우측 건수(숫자와 건 단위) 글자 크기를 12px에서 14px로 확대. 단위는 부모 em의 크기를 상속. 기존 글꼴·굵기·색·자간·줄높이 비율·정렬 및 간격 규칙 유지. 빈 목록 안내와 채팅 항목, Running/Completed 팝업 및 최적화 로직은 변경하지 않음.
- JS 전체 구문 및 변경 범위 역검사, 헤더 DOM 구조와 크기 상속 정적 확인. 실제 사용자 Chrome 시각 검수 및 개발 저장소 동기화 미실시. Status만 업데이트.

# Status v6.9.16 — 팝업 닫기 버튼 우측 정렬

- Running / Completed 공통 헤더를 `justify-content:space-between`으로 변경하여 창 내부 우측 끝에 닫기 버튼을 정렬. 기존 20px 최소 간격, 글꼴·색상·버튼 크기·팝업 폭·기능 유지. 완료 목록 지우기 버튼에는 변경 없음.
- JS 전체 구문 및 변경 범위 역검사, 공통 헤더 DOM 및 Stylus 충돌 규칙 정적 확인. 실제 사용자 Chrome 시각 검수와 개발 저장소 동기화 미실시. Status만 업데이트.

# 성능 최적화 1차 — Clock v3.11.54 / Indicators v0.3.21 / Status v6.9.15 (디자인 동결)

- 기준: b1d08f0a215c6895a4b2826d41b07d2e3641f2a8. Stylus v0.3.7 원본 그대로 유지. CSS 279개 블록 구조와 동일 범위의 완전 동일 스타일 블록을 점검했으나 안전한 완전 동일 중복 블록을 찾지 못해 cascade/호환 규칙을 제거하지 않음.
- Clock: 프로필별 불변 근무시간·기준일 계산과 시간 포맷 캐시(32개 상한), 한 tick의 Date 공유, 변경되지 않은 접근성 속성 갱신 생략, 숨겨진 탭 UI 타이머 중지 및 표시 시 즉시 갱신, 분리된 사이드바 참조 정리. 화면 스타일과 계산식 및 기상 API 주기는 유지.
- Indicators: 같은 제목 컨테이너 탐색 공유, 관찰 이벤트 조기 종료, 대화 제목 fallback 검색 시 메시지·사이드바 하위 트리 제외, 숨겨진 탭 전역 표현 감시/복구 타이머 중지 및 복귀 시 전체 재동기화. Status의 독립 관찰 경로에는 영향 없음.
- Status: 다중 writer 상태 집계 1회 그룹화, 실제 관찰 중인 RUN만 tick 검사, 네이티브 상태 전이 역순 인덱스로 선형 복원(기존 순서 유지), refresh 내 행 가독성/목록 재사용, 리뷰 OFF 시 불필요한 탐색 생략, 팝업 중복 집계 방지 및 새 실행 토큰으로 ACK 핸들러 갱신. 기존 transport/lease/heartbeat/판정 정책은 유지.
- 검증: 전체 JS 구문 3개, 변경 역검사, Clock/Status 삽입 디자인 CSS 및 Stylus 원본 유지, 시간 계산/포맷 2,464조건, 상태 전이 100배치(5,450 이벤트), writer 스냅샷 70조건(선택 결과 3,854건 일치, peer Map.get 35,749회→0회; 그룹화 Map 연산은 별도), 상태 버스 모의 14단계, 숨김/복귀 타이머 7조건. 첫 역검사 도구의 문자열 치환 오류를 수정하여 위치 기반 역검사로 재검증 후 통과. 실제 사용자 Chrome의 CPU/메모리/프레임/DOM/시각·다중 탭 장시간 회귀 및 개발 저장소 동기화 미검증. 측정 전 실제 자원 절감률을 주장하지 않음. JS 3개만 업데이트.
- 문제가 있을 경우 위 기준 커밋의 세 JS 파일로 복원. 서로 다른 버전의 상태 통신 프로토콜은 변경하지 않음.

# Clock v3.11.53 — Jaroo's 핑크 형광펜 (디자인 확정 후보)

- A안 적용: Jaroo's 글자의 중간부터 아래쪽에만 대표실과 동일한 색상 토큰 `--eb-project-mark-exec`(기본 #F3B9CB)을 사용한 단일 형광펜 강조 추가. 불규칙한 가장자리의 CSS pseudo-element로 글자 뒤에 배치. Company·슬로건·기존 줄바꿈·글꼴·자간·레이아웃 및 나머지 위젯은 변경하지 않음. 외부 이미지·추가 JS 동작 없음.
- 전체 JS 구문 검사, 변경 범위 역검사, 실제 브랜드 마크업과 대표실 색상 토큰 대조 완료. 사용자 Chrome 시각 검수와 개발 저장소 동기화는 미실시. Clock만 업데이트. 최적화 작업은 사용자 적용 확인 후 기존 디자인을 보존하는 별도 단계로 관리.

# Stylus CSS v0.3.7 — 일반 텍스트·코드 블록 본문 가독성 개선

- 기존 일반 본문 글자 크기 규칙의 pre/code 내부 제외에 대응하여 답변의 펜스형 일반 텍스트/코드 블록 본문을 16px, 줄높이 1.55로 명시. 내부 텍스트 노드 및 하이라이트용 span의 글자 크기도 일치. 인라인 코드, 블록 헤더·복사 버튼, 편집 영역, 배경·폰트 계열·가로 스크롤/줄바꿈 규칙은 유지. 테마 진단 버전도 배포 버전으로 일치시킴.
- 변경 범위 역검사 및 적용 범위 정적 확인. 실제 ChatGPT DOM의 해당 블록과 사용자 Chrome 시각 검수는 미실시. 개발 저장소 동기화 미실시. Stylus CSS만 업데이트.

# Status v6.9.14 — 리뷰 토글 영역 하단 액센트 구분선

- Only tasks to review OFF에서는 토글 영역 하단, ON에서는 펼쳐진 리뷰 목록의 하단에 기존 액센트색 1px 구분선과 10.5px 하단 패딩 적용. ON일 때 목록 시작 전 4px 여백 추가, 목록 내부의 기존 연한 상단 구분선과 행 간격 유지. 같은 영역에 하단 구분선이 중복되지 않도록 인접 목록의 hidden 상태를 기준으로 CSS 분기. 최소/최대 폭 공통.
- JS 전체 구문 검사 및 변경 범위 역검사, 기존 DOM 인접 관계와 hidden 전환 코드 확인. 실제 사용자 Chrome 시각 검수 및 개발 저장소 동기화는 미실시. Status만 업데이트.

# Clock v3.11.52 — LIFE CLOCK 최소·최대 폭 두 줄 배치 통일

- 은퇴까지·남은 근무시간·은퇴 이후에 기존 379px 이하의 두 줄 그리드 배치를 모든 일반 폭에 적용. 첫 줄은 항목명과 시간 수치, 둘째 줄은 기준과 분·초·백분율을 좌우 정렬. 기존 3px 행 간격, 4px 열 간격, 글꼴·자간·줄높이·60% 시간 단위 유지. 백분율 앞 간격은 작은 폭 기준 2px로 통일. 179px 이하의 극소 폭 예외 및 다른 위젯은 유지.
- JS 전체 구문 검사, 기존 소폭 규칙과 신규 공통 규칙의 선언 대조 및 변경 범위 역검사. 실제 사용자 브라우저 렌더링과 개발용 저장소 동기화는 별도 확인 필요. Clock만 업데이트.

# Status v6.9.13 — Running / Completed 팝업 제목과 닫기 간격 통일

- 공통 팝업 헤더의 제목과 닫기 버튼 사이 간격을 8px에서 20px로 확대하고, 가변 여백 대신 동일한 고정 gap을 사용. 닫기 버튼은 제목 뒤에 배치되어 두 상태의 제목 길이와 무관하게 간격이 유지됨. 제목·버튼 스타일, 외곽·목록·상태 처리 및 배치 로직 유지.
- JS 전체 구문 및 변경 범위 역검사, 재구성 Chromium DOM에서 3개 뷰포트 폭 × 2개 상태 × 3개 건수 × 2개 목록 제목 길이(36조건)의 20px 간격과 버튼 영역 확인. 실제 사용자 Chrome 화면 및 개발 저장소 동기화는 미검증. Status만 업데이트.

# Clock v3.11.51 / Stylus CSS v0.3.6 / Indicators v0.3.20 — LIFE CLOCK 단위 및 완료 제목·프로젝트 테두리

- LIFE CLOCK의 은퇴까지·남은 근무시간·은퇴 이후 숫자는 유지하고 `시간` 단위만 기존 숫자 대비 60%로 조정. 단위 앞 공백을 명시적 간격(.8333ch, 축소된 글자 기준)으로 교체해 기존 간격의 약 절반으로 표현. 좁은 폭에서 단위 크기를 덮어쓰던 규칙 제거. LIFE PROGRESS, 시계, 계산, 설정 유지.
- 프로젝트명 선택 시 marquee에 적용되던 1px 테두리 제거. 프로젝트명 텍스트 영역만 border/outline/shadow 제거, 조직색·행·폴더·카운터·네이티브 동작 유지.
- `[완료]` 제목의 역할 점 pseudo-element 및 flex 간격 제거. 완료 제목은 연한 회색과 취소선을 유지하며, 네이티브 Running/Completed 작업 상태 아이콘은 별도 유지. 제목 변경을 관찰하는 기존 경로에서 lifecycle 갱신 및 glyph가 사라진 재사용 제목의 stale role 제거. `[중단]`·`[보류]` 디자인 유지.
- 기존 배포 파일 기준으로 변경 범위 검사, JS 구문 검사, 제목 분류·상태 전환 단위 검증. 사용자 Chrome에서 실제 클릭·렌더링·Tampermonkey/Stylus 업데이트는 별도 확인 필요. Status v6.9.12 변경 없음.

# Status v6.9.12 — 빠른 작업 팝업 통일 및 탭 간 목록 상태 표시

- Running/Completed 팝업 제목 15px/700 및 액센트 색상, 제목 아래 연한 구분선, 쿨그레이 #EEF1F2 배경과 통일된 외곽선 적용. 텍스트 상태 태그 대신 기존 확인 목록의 회전 링/고정 체크를 재사용. 하단 브라우저 프로필 안내 삭제, 닫기 및 완료 표시 지우기 기능 유지. 기존 Stylus CSS의 팝업 전용 우선순위를 제한적으로 덮어쓰므로 Status만 업데이트 필요.
- 기존 네이티브 목록은 탭 자체 상태만 표시하던 구조. 카운터가 사용하는 공유 상태 스냅샷을 ID별로 연결하여 자체 상태 표시가 없는 행에 보조 아이콘 추가. 네이티브 상태가 있으면 중복 표시하지 않으며, 공유 상태 해제·만료 시 제거. 원래 data-sidebar-indicator 속성과 상태 판정·저장·완료·동기화 로직은 변경하지 않음. 아이콘은 절대 배치, 가로 폭·행 높이·패딩·줄간격 불변, 네이티브 메뉴 사용 시 표시만 숨김. 기존 제목과 일부 겹칠 수 있는 끝부분에는 테마 배경으로 처리. display:contents 등 위치 기준을 잡을 수 없는 행은 보조 표시를 생략.
- JS 구문, 변경 범위 역검사, 공유 아이콘 표시·중복 방지·재사용·완료/해제 전환 7개 모의 조건, 기존 상태 로직 원문 대조, 이전/신규 SHA-256 및 배포본 검증. 실제 Chrome 두 탭의 DOM/호버/애니메이션과 개발 저장소 동기화는 미검증. Status만 업데이트.

# Status v6.9.11 — 확인 목록 회전 부드럽게 및 가로 스크롤 제거

- 실행 중 표시를 고정 16px 슬롯 내부의 14px CSS 원형 링으로 교체. 0.9초 선형 transform 회전과 컴포지팅 힌트, 슬롯 paint containment/overflow 제한으로 회전 영역이 목록 폭을 늘리지 않도록 처리. 완료 체크 아이콘, 접근성 및 reduced-motion 정지 유지.
- 확인 작업 목록에 가로 overflow 숨김 및 minmax(0,1fr) + 16px 그리드 적용. 제목은 한 줄 말줄임 유지, 세로 스크롤만 허용. 변경되지 않은 작업 행/애니메이션 노드는 재사용해 다른 작업의 상태 변경 때 불필요한 재생 초기화 방지. 상태 계산 및 탭 동기화는 변경하지 않음.
- 분리 Chromium의 동등 구조/스타일 재현에서 폭 8종 × CSS 확대율 4종(32조건) 가로 넘침 및 한 줄 배치 검사. 60회 animation-frame 샘플에서 57개 서로 다른 transform 값, 가로 넘침 0회, reduced-motion 검사 통과. 실제 브라우저 GPU/표시 프레임률을 보장하는 테스트는 아님. 모의 DOM 행 재사용, 완료/제거/빈 목록 검증, JS 구문·변경 범위·SHA-256·배포본 대조. 실제 사용자 Chrome과 개발 저장소 동기화는 미검증. Status만 업데이트.

# Status v6.9.10 — 확인 작업 목록 제목 한 줄 말줄임

- 확인 작업 목록의 제목만 기존 두 줄 제한에서 한 줄 말줄임(white-space:nowrap / text-overflow:ellipsis)으로 변경. 전체 제목 데이터와 기존 정상 링크의 마우스 오버 툴팁은 그대로 유지. 13px 글자 크기, 줄높이, 행 여백, 우측 스피너/체크 16px 슬롯, 상단 카운터와 완료 외곽선, 상태 판정/동기화/확인 동작 유지.
- JS 구문 및 변경 범위 역검사, 제목 툴팁·아이콘·완료 확인 코드 보존 확인, 이전/신규 SHA-256 및 배포본 대조. 실제 Chrome 시각 검수 및 개발 저장소 동기화 미실시. Status만 업데이트.

# Status v6.9.9 — 확인 작업 목록의 컴팩트 상태 아이콘

- Only tasks to review 목록의 채팅 제목을 기존 15.333px 기본값에서 13px(메타 글자 크기)로 축소, 최대 두 줄 표시와 전체 제목 툴팁 유지. 우측 Running/Completed 문자 대신 동일한 16px 슬롯 안에 15px SVG 회전 스피너/고정 체크 표시. 좁은 폭에서도 아이콘을 우측에 유지. 상태명은 접근성 레이블과 툴팁으로 제공하며 reduced-motion에서는 회전 정지.
- 상단 Running 점멸 및 Completed 테두리, 카운트, 상태 판정, 완료 확인 및 탭 동기화 로직, 별도 바로가기 팝업은 유지.
- JS 구문, 모의 DOM의 두 상태 아이콘 및 접근성 레이블 검사, 변경 범위 역검사, 기존 상태 렌더러 보존, SHA-256 및 배포본 대조 완료. 실제 Chrome 렌더링과 개발 저장소 동기화는 미실시. Status만 업데이트.

# Indicators v0.3.19 — Search 돋보기 아이콘

- Search 버튼의 세 가로선 SVG 경로를 돋보기(원형 렌즈와 대각선 손잡이)로 변경. 기존 15px 아이콘 크기, 2.8px 획, 중앙 정렬, 버튼 캡슐형 외곽선, 글자, 색상, 그림자 및 검색 동작 유지.
- JS 구문, 변경 범위 역검사, 이전/신규 SHA-256 및 배포본 대조. 실제 사용자 Chrome 화면 검수 및 개발 저장소 동기화 미실시. Status JS 및 완료 판정 로직 변경 없음.

# Status v6.9.8 — 카운트 기준선 및 실행/완료 상태 강조

- 카드 우측 패딩 10px → 6px, CSS Grid last baseline을 사용하여 22px 카운트와 Prompts의 마지막 텍스트 기준선을 정렬. 9+ 상태는 17px 위첨자를 유지하고 잘림 방지를 위해 5px 추가 공간 확보. 카드 높이, 좌측/상하 패딩, 기존 글자 크기 유지.
- Running의 기존 색상은 유지하면서 1.6초 → 1.2초 주기, 최저 opacity .35 → .08로 강화하고 짧은 저점 구간을 적용. 확인 목록의 Running 태그도 동일하게 점멸. reduced-motion 환경에서는 점멸 없이 고정 윤곽 강조. Completed는 미확인 완료가 있을 때에만 1px 액센트 인셋 테두리 및 제목 윤곽 .18px로 정적 강조, 점멸하지 않음. 클릭 영역과 레이아웃 치수 변경을 유발하는 상태별 테두리/폰트 굵기 변경 없음.
- 분리 Chromium의 동일 카드 CSS/구조 재현으로 대체 글꼴 3종 × 너비 10종 × 카운트 2조건 × 카드 2종(120조건)의 Prompts/카운트 기준선 오차 0px, 가로 넘침 0 확인. JS 구문, 변경 범위 역검사, 상태 렌더러 원문 유지, 이전/신규 SHA-256 및 배포본 대조. 실제 사용자 Chrome 화면·애니메이션·실시간 상태 검수 및 개발 저장소 동기화 미실시. Status만 업데이트.

# Indicators v0.3.18 — Search 버튼 캡슐형 라운드

- Search 버튼 외곽 라운드 6px → 999px(완전 둥근 캡슐형). 기존 버튼 색상, 3px 테두리, 크기·패딩·글자·아이콘·그림자 및 검색창/사이드바 동작 유지.
- JS 구문, 변경 범위 역검사, 이전/신규 SHA-256 및 배포본 대조. 실제 사용자 Chrome 화면 검수 및 개발 저장소 동기화 미실시. Indicators만 업데이트.

# Status v6.9.7 — 확인 목록 총건수 타이포그래피

- Running · Completed 우측 총건수의 숫자만 왼쪽 제목과 같은 strong 굵기 및 테마 액센트 색(--eb-accent-ink, 기본 #303438)으로 표시. 단위 '건'은 기존 굵기·색상 유지, 숫자와 단위 사이 .18em(기본 약 2.2px) 간격 추가. 숫자 크기·오른쪽 정렬·실제 건수 계산 및 나머지 UI/기능 유지.
- JS 구문, 총건수 갱신 6개 모의 조건, 변경 범위 역검사, 이전/신규 SHA-256 및 배포본 대조 완료. 실제 Chrome 시각 검수 및 개발 저장소 동기화는 미실시. Status만 업데이트.

# Indicators v0.3.17 / Status v6.9.6 — 검색 목록 하이라이트 및 카드 세로 여백 미세 조정

- Search 팝업의 항목 호버·키보드 포커스·선택 배경만 #DFE3E5 → #E7EAEB로 밝게 조정. Search 버튼 배경, 선택 테두리 및 기존 진한 글자색·윤곽 강조, 검색 동작 유지.
- Running/Completed 카드와 버튼의 기본 최소 높이 52px → 46px, 카드 상하 패딩 각각 6px → 4px. 좁은 폭의 기존 최소 높이 예외, 좌우 여백, 숫자 크기, 9+ 표기, Running 점멸, 스위치 및 구분선 간격 유지. 실제 높이는 글꼴·줄바꿈에 따라 달라질 수 있음.
- 두 JS 구문, 변경 범위 역검사, 기존/신규 SHA-256 및 배포본 대조. 실제 Chrome 시각·동작 검수 및 개발 저장소 동기화는 미실시. Indicators와 Status만 업데이트.

# Indicators v0.3.16 — Conversation. Search 쿨그레이 하이라이트

- Search 버튼, 열린 상태, 검색 항목 호버·포커스·선택 및 다시 읽기 버튼의 기존 노란색을 제공 이미지의 쿨그레이 #DFE3E5로 통일. 선택 테두리는 #B9C1C5. 질문 호버 본문 #252A2E, 선택 본문 #1F2427, 번호 #5A646A/#566066으로 선명하게 보정. 기존 글자 윤곽 강조 두께 및 기본 글꼴, 크기, 행간, 레이아웃, 검색 기능 유지.
- JS 구문 검증, 변경 범위 및 기존 윤곽 값 대조, SHA-256 및 최종 배포본 대조. 실제 Chrome 시각 검수와 개발 저장소 동기화는 미실시. Indicators만 업데이트.

# Status v6.9.5 — 작업 카드 타이포그래피 및 실행 중 글자 점멸

- 승인 시안의 카드 좌우 여백을 9px/10px(좁은 폭 8px/10px)로 확보하고 Running/Completed를 진한 회색 #41494D, 굵기 650, 반응형 11~14px로 확대. Prompts는 연한 회색 #9099A2, 굵기 400, 11~13px. 기존 카드 높이 및 숫자 22px 유지. 글꼴/폭 제약에 따라 긴 레이블 줄바꿈 가능.
- 표시 카운트는 0~8 및 9+ (9개 이상), +는 시안 대비 상대적 약 두 배 크기인 17px 위첨자로 표시. 절대 위치를 사용해 카운트 폭을 변경하지 않음. 실제 전체 개수 및 상태는 기존대로 계산하고 버튼 접근성 명칭/툴팁에 정확한 수치를 유지. 이전 노란/녹색 상태 글자색은 제거. Running 카드(실행 중일 때만)와 확인 목록의 Running 태그에 1.6초 부드러운 opacity 점멸, reduced-motion 설정에서는 정지. 다른 글자·카운트·카드 배치는 점멸하지 않음.
- 빈 목록 문구를 No running or completed tasks. 로 변경. 스위치·목록 구조·상태 감지·확인/동기화·다른 모듈 유지.
- JS 구문, 모의 카운트 및 상태 전환 17건, 변경 범위 역검사, SHA-256 및 최종 배포본 대조. 실제 사용자 Chrome의 글꼴·카드 너비·애니메이션·실시간 상태 동작과 개발 저장소 동기화는 미검증. Status만 업데이트.

# Status v6.9.4 — 작업 현황 카드와 필터 문구 간결화

- 카드의 RUN/DONE 및 한글 부연 문구를 Running / Prompts, Completed / Prompts 2줄로 변경. 중복 상태 아이콘 제거, 우측 카운트 22px/기존 굵기와 색상 유지, 기존 상태별 색상 및 계산/클릭 기능 보존. 좁은 폭 및 큰 카운트에서는 넘침 방지를 위해 글자 줄바꿈을 허용.
- ALL/ONLY 가변 문구 대신 Only tasks to review 고정 레이블을 사용하고 스위치와 문구 전체를 왼쪽에 배치. 필터 행 최소 높이 24px, 아래 패딩 4px로 축소. 확인 목록의 위 구분선 및 내부 여백 조정. 목록 제목 Running · Completed, 상태 태그와 카드의 바로가기 팝업에도 동일한 명칭 사용. 기존 빈 목록 안내 문장은 유지하고 그 아래 도움말 제거. 탭 RUN/DONE 접두어 및 상태 동기화·확인 처리·네이티브 목록 구조는 변경하지 않음.
- 별도 Chromium에서 변경 레이아웃의 축약 재현을 8개 너비 × 3개 카운트(24조건)로 검사: 기본 레이블 줄바꿈, 가로 넘침, 좌측 스위치 위치 및 22px 카운트, 토글 전후 스위치 상자 고정 확인(대체 글꼴). JS 구문, 변경 범위 역검사, 이전/신규 SHA-256 및 배포본 대조 완료. 실제 사용자 Chrome 화면, 설치 글꼴, 실시간 상태 동작 및 개발 저장소 동기화는 미실시. Status만 업데이트.

# Clock v3.11.50 / Status v6.9.3 — 현재 시계 하단 구분선 상하 여백 통일

- 현재 시간 아래 액센트 구분선의 위(시계 하단 패딩 7px→10.5px)와 아래(RUN/DONE 영역 상단 패딩 8px→10.5px)를 LIFE CLOCK 상단 구분선의 21px/2 기준과 동일하게 맞춤. 시계 상단 여백, 상태 영역 하단 여백, 구분선 색·두께, 버튼 크기 및 다른 UI/기능은 유지.
- JS 구문, 변경 범위 역검사, 기존/신규 SHA-256 및 배포본 대조. 실제 Chrome 화면 검수 및 개발 저장소 동기화는 미실시. Clock과 Status만 업데이트.

# Indicators v0.3.15 — Conversation. Search 선택 항목 강조 개선

- 질문 항목의 호버 및 키보드 포커스 윤곽 강조를 본문 .18px→.28px, 번호 .14px→.20px로 조정. 실제 선택 상태(aria-current=location)는 본문 .36px, 번호 .26px 윤곽 강조를 추가하여 마우스가 벗어난 이후에도 선택 표시 유지. 기존 노란색 하이라이트 및 선택 테두리 유지. 기본 글꼴 굵기, 글자 폭, 행간, 레이아웃 관련 CSS 및 기능은 변경하지 않음. 실제 시각적 굵기 및 픽셀 렌더링은 글꼴에 따라 달라짐.
- JS 구문, 변경 범위 역검사, 선택 상태 연결, 이전 사이드바 밀도 롤백 보존 및 이전/신규 SHA-256과 배포본 대조 완료. 실제 Chrome 화면과 개발 저장소 동기화는 미검증. Indicators만 업데이트.

# Clock v3.11.49 — LIFE CLOCK 설정 버튼과 사용자별 설정

- LIFE CLOCK 제목의 오른쪽 끝에 항상 표시되는 작은 설정 버튼 추가. 80세 기준과 동일한 13px / weight 450 / 자간 -.035em / 줄높이 1.02 / muted 색상, 1px 연한 테두리와 3px 라운드. 별도 작은 폭 대응. 기존 LIFE PROGRESS, 시계·날씨, Search 및 사이드바 목록 디자인 유지.
- 설정 버튼으로 생년월일과 사회생활 시작일을 입력·수정. 저장 즉시 기존 65세 은퇴, 80세 계획, 평일 8시간 근무 산식과 개인별 사회생활/근무시간 비율 갱신. 신규 저장은 브라우저 로컬 v2 키에만 보관, 명시적으로 저장한 경우에만 기존 개인 프로필보다 우선. 이전 생년월일 전용 설정 및 2007-08-01 임시 기준은 기존 사용자에게만 호환 유지하며 생년월일과 은퇴일 사이에 유효하지 않은 경우 잔여 비율을 숨김. 다른 개인 날짜나 위치를 배포 파일에 추가하지 않음. 새 네트워크 호출, 권한 없음.
- JS 구문, 설정 저장/호환 및 날짜·산식 19개 코드 테스트, 이전/신규 SHA-256 대조 및 배포본 확인. 실제 로그인 Chrome의 버튼·폼·저장 및 레이아웃 검수와 개발 저장소 동기화는 미실시. Clock만 업데이트.

# Status v6.9.2 / Indicators v0.3.14 — 현재 시간 하단 액센트 및 검색창 호버 강조

- 현재 시계와 RUN/DONE 사이의 구분선을 Status 소유 CSS에서 1px 액센트 색상(--eb-accent-ink, 기본 #303438)으로 변경. LIFE CLOCK 상단과 동일하며 두께와 위치는 유지.
- Search 레이블의 이전 1px 이동 보정을 제거하고 24px 높이/줄높이와 아이콘의 공통 세로 중앙 정렬 적용. 글자 16px/650, 아이콘 크기 및 버튼 나머지 스타일 유지.
- 질문 행 호버/키보드 포커스 시 기존 노란색 배경에 글자 윤곽 .18px(본문), .14px(Q 번호)을 추가해 약 20%의 시각적 강조를 목표로 함. 실제 글꼴 굵기나 글자 폭은 바꾸지 않아 행간 및 줄바꿈 변화를 방지. 정량적인 실제 획 증가율은 글꼴에 따라 달라짐.
- 분리 Chromium 테스트에서 패널 너비 5종 × 확대율 4종, 20개 조건의 아이콘/글자 상자 중앙 정렬 및 호버 전후 질문 행 위치·크기 동일 확인. JS 구문·변경 범위 역검사·SHA-256 및 배포본 대조. 실제 로그인 Chrome 화면 및 개발 저장소 동기화는 미실시. 사이드바 밀도 복원, 시간 계산, 날씨, 검색 및 상태 동작 유지. Status와 Indicators만 업데이트.

# Indicators v0.3.13 — Search 버튼 및 검색창 타이포그래피 조정

- Search 버튼 레이블을 기존 팝업 제목과 같은 16px / weight 650 / letter-spacing -.025em으로 변경. 기존 정렬 보정, 아이콘, 색상, 외곽선, 그림자 유지. 글자 확대에 따른 버튼 자연 높이 변화는 허용.
- 팝업 제목을 Conversation. Search로 변경(접근성 명칭 포함), 16px → 24px(1.5배), 기존 굵기 650 유지.
- Q 질문 행의 본문 굵기 600 → 420, Q 번호 굵기 500 → 350(각 70%). 답변 및 소제목 행의 굵기, 행간, 검색 로직, 레이아웃은 유지. 실제 글꼴이 정적 굵기만 지원하면 가장 가까운 굵기로 렌더링될 수 있음.
- JS 구문, 검색창 CSS/표기와 변경 범위 역검사, 이전/신규 SHA-256 및 배포본 대조 완료. 이전 사이드바 밀도 롤백 보존. 실제 Chrome 화면 검수 및 개발 저장소 동기화는 미실시. Indicators만 업데이트.

# Clock v3.11.48 / Indicators v0.3.12 / Stylus CSS v0.3.5 — 사이드바 목록 밀도 조정 전체 롤백

- 사용자 환경에서 마우스 오버 시 목록이 떨리는 회귀 현상을 보고받아 행 높이·패딩·상위 래퍼·그룹 간격 변경을 철회. CSS는 최초 목록 밀도 변경 이전 v0.3.1 원본으로 정확히 복원(업데이트용 버전 번호만 변경). 기존 네이티브 행과 클릭 영역을 유지하며 추가 밀도 오버라이드는 제거.
- Indicators의 동적 compact row/group 표시 기능 및 실행/종료 호출을 제거. 목록 밀도 변경 이전 v0.3.9 코드에 이후 승인된 Search/Conversation Search 명칭 변경만 반영한 코드와 일치 확인. 정렬, 역할 원, 프로젝트 카운터, 검색 기능과 색상 보존.
- Clock에서 ALL 아래 여백 축소 및 상태 버튼 레이아웃 오버라이드를 제거. 이전 v3.11.45에 이후 승인된 LIFE CLOCK 액센트 구분선 색만 유지한 코드와 일치 확인. 시계·날씨·인생시간·디자인 및 기존 Status JS 유지.
- 신규 버전은 설치 업데이트를 위해 증가. 기준 커밋·이전/신규 SHA-256 검증, JS 구문 검증 및 최종 배포본 원문 대조. 실제 사용자 Chrome의 호버 재현과 해소 여부는 미검증이며 정확한 떨림 원인은 확정하지 않음. 개발 저장소 동기화 미실시. 세 항목 모두 업데이트 후 새로고침 필요.

# Clock v3.11.47 / Indicators v0.3.11 — Conversation Search 명칭 및 LIFE CLOCK 구분선

- 기존 대화 목차 버튼을 Search, 패널 제목을 Conversation Search로 변경. 질문·답변·제목의 현재 로드된 발췌문 검색 및 원문 이동 기능에 맞춰 입력 안내, 접근성 명칭, 오류/진단 문구를 정리. 검색 알고리즘·표시 범위·버튼의 3선 아이콘, 파스텔 노란색, 굵기, 그림자 및 기타 UI 유지. 전체 대화 원문 또는 전체 채팅 검색으로 확장하지 않음.
- 회사명과 LIFE CLOCK 사이의 1px 구분선에 기존 액센트 토큰 --eb-accent-ink(#303438) 적용. 해당 구분선의 두께·길이·여백과 LIFE PROGRESS 등 나머지 구분선·디자인·기능 유지.
- 두 JS 구문, 변경 범위 역검사, 기존 검색 필터 동작 4개 조건, 기존/신규 SHA-256 및 배포본 대조 완료. 실제 Chrome 화면 및 개발 저장소 동기화 미실시. Clock과 Indicators만 업데이트.

# Clock v3.11.46 / Indicators v0.3.10 / Stylus CSS v0.3.4 — ALL 아래 네이티브 목록 밀도 통일

- ALL/ONLY 아래 불필요한 여백을 줄이기 위해 시계 호스트 하단 마진 11px→3px, 작업 현황 하단 패딩 8px→2px. 좁은 폭 ALL/ONLY 단독 행은 36px 높이, 하단 3px 패딩으로 조정하며 RUN/DONE 카드 자체는 유지. LIFE CLOCK, LIFE PROGRESS, 회사명, 날짜·날씨·시계, 기존 계산 및 색상은 유지.
- 기존 NAV 패스에서 새 채팅·Dot·고정/최근 채팅·프로젝트·프로젝트 하위 채팅·섹션 제목·더 보기 등 확인된 네이티브 행과 짧은 단일 행 래퍼를 표시. 목록 전체가 인식된 세로 그룹만 간격 조정. 항목 최소 22px/상하 패딩 1px, 래퍼 상하 여백 제거, 제목 최소 20px/상단 마진 3px, 세로 그룹 간격 2px. 클릭 요소와 글자 크기·색상·아이콘·들여쓰기·정렬·상태 표시 유지. 대화 본문·좌측 앱 레일·상단 네이티브 도구·팝업·스크롤포트 높이·미확인 가상 목록은 강제 변경하지 않음. 새 DOM 재구성, 네트워크 요청, 별도 타이머 없음. 마커는 종료 시 해제.
- JS 구문, 변경 범위 및 기존 산식 보존, 이전/신규 SHA-256·배포본 대조 완료. 실제 로그인 Chrome의 네이티브 DOM별 행 높이 및 스크롤/선택·상태 버튼 동작은 미검증. 개발 저장소 동기화 미실시. Clock, Indicators, Stylus 업데이트.

# Clock v3.11.45 — LIFE PROGRESS 단위 여백 및 회사명 상단 밀착

- 남은시간·지나온시간의 시간 단위 앞에 margin-inline-start:.16em(기본 약 2.1px, 좁은 폭 약 1.7px)을 적용. 기존 수치·단위 크기 및 굵기, 좌우 정렬 유지.
- 회사명 상단의 위젯 외부 margin 5px 및 브랜드 내부 padding 7px을 제거하여 자체 여백을 총 12 CSS px 축소. 접기 버튼 위치도 위로 맞춤(6px→0px). 네이티브 돋보기·사이드바 토글의 배치 및 클릭 영역은 건드리지 않음. 회사명 내부 줄간격·슬로건 간격·아래 구분선 및 나머지 위젯 유지.
- JS 구문 및 변경 범위 역검사, 기존·신규 SHA-256 및 배포본 대조 완료. 실제 Chrome의 네이티브 헤더 간격 및 좁은 화면의 단위 배치는 미검증. 개발 저장소 동기화 미실시. Clock만 업데이트.

# Clock v3.11.44 — LCD 숫자 모서리 부드럽게 보정

- 기존 CSS clip-path의 뾰족한 세그먼트를 동일한 배치 상자 안의 SVG 곡선 경로로 교체. 가로·세로 모서리에 작은 2차 베지어 곡선 및 geometricPrecision 적용. 화면 축소에서 각진 끝을 완화하며, 기존 숫자 크기·세그먼트 상자 두께·색상(#41494D / #D5DADC)·콜론·좌우 배치 유지. 실제 픽셀 밀도에 따른 안티앨리어싱 차이는 남을 수 있음.
- 분리된 Chromium 시계 재현에서 12개 너비 × 5개 CSS 배율(60조건) 숫자 영역 크기 유지·42세그먼트의 크기 및 넘침 검증, 확대 비교 이미지 육안 확인. 모의 DOM 숫자 매핑 60건과 JS 구문·변경 범위 역검사·SHA-256·배포본 대조 완료. 실제 사용자 Chrome 화면 및 개발 저장소 동기화 미실시. 날씨 등 기존 기능 변경 없음. Clock만 업데이트.

# Clock v3.11.43 — 디지털 시계 미점등 색상 복원

- 미점등 세그먼트 색상을 #CACFD1에서 기존 #D5DADC로 복원. 점등 색상 #41494D, 30% 증가한 세그먼트 두께, 날짜·날씨 배치 및 v3.11.42 날씨 검색 기능과 권한 유지. 나머지 기능 및 디자인 변경 없음.
- JS 구문, 변경 범위 역검사, 이전/신규 SHA-256 및 배포본 대조. 실제 사용자 Chrome 시각 검수 및 개발 저장소 동기화는 미실시. Clock만 업데이트.

# Clock v3.11.42 — 날씨 검색 실패 대응 및 통신 개선

- 기존 페이지 fetch로 발생할 수 있는 CSP/CORS/네트워크 제약을 줄이기 위해 Tampermonkey GM_xmlhttpRequest로 지역 검색 및 날씨 조회를 실행. @connect는 Open-Meteo의 검색/예보 두 호스트만 지정하고 내부 생성 HTTPS URL의 호스트·경로·쿼리 형식을 검사. 쿠키 제외, 취소·시간 제한·응답 오류 구분. 기존 페이지 전역의 로컬 개인 프로필 및 런타임 호환은 unsafeWindow로 유지. 실제 실패 원인은 사용자 환경 로그 미확인.
- 서울 등 국내 주요 18개 도시의 대략적인 공개 중심 좌표를 로컬 검색 목록으로 제공. 도시명·영문명으로 검색 즉시 선택 가능, 별도 지역 검색 API 불필요. 자동 위치 접근·선택 없음. 날씨 자체는 외부 통신 필요. 선택 지역 로컬 저장, 기존 30분 조회 주기 유지. 신규 스크립트 권한 확인이 표시될 수 있음.
- JS 구문, 21개 로컬 검색·모의 통신·오류·취소·허용 호스트 테스트, 기존 시간 계산 및 타이머 보존, SHA-256과 배포본 대조. 실제 Tampermonkey 설치/권한 및 Open-Meteo 통신, 사용자 Chrome 화면, 개발 저장소 동기화는 미검증. Clock만 업데이트.

# Clock v3.11.41 — 날짜·날씨·디지털 시계 재배치 및 지역 설정

- 날짜는 `11.25(수)` 형식으로 요일을 항상 표시하고 왼쪽 상단, 날씨는 왼쪽 하단, HH:MM:SS는 오른쪽에 배치. 시계 글리프 상하 높이는 좌측 두 줄 블록과 같은 크기로 연결. 169px 이하 극소 폭은 6자리 모두 보존하기 위해 아래로 배치. 기존 7세그먼트 DOM 및 KST 1초 갱신 유지.
- 세그먼트 선 두께 38px 높이 기준 3.7px → 4.81px(+30%, 실제 높이에 비례). 미점등 색 #D5DADC → #CACFD1(RGB 약 5% 감소), 점등 #41494D 유지. 콜론은 같은 스타일의 두 점으로 표시. 기존 LIFE CLOCK/PROGRESS 계산·디자인 그대로 유지.
- 날씨 글자를 누르면 지역명 검색 → 결과 선택 → 저장. 검색한 지역명은 Open-Meteo 지오코딩, 선택 좌표는 기존 Open-Meteo 예보 조회에만 사용. 선택은 chatgpt.com 브라우저 로컬 저장소에만 저장하며 자동 위치 권한 요청 및 개인 기본값 게시 없음. 기존 개인 프로필 좌표는 새 지역 선택이 없을 때 호환 유지. 지역 변경 시 이전 요청 취소, 30분 조회 간격 유지.
- 독립 Chromium에서 동일 시계 배치 CSS를 대체 글꼴 3종 × 19개 폭(57조건)으로 확인. 170px 이상 날짜·날씨/시계 상하 박스 정렬과 가로 넘침 없음, 극소 폭에서도 6자리 유지. JS 구문, 좌표·검색 결과 정규화 및 요일 표기 14건 검증, 기존 인생시간 산식 및 타이머 원문 보존, SHA-256 대조. 실제 로그인 Chrome의 글꼴·화면 및 사용자의 위치 설정/실제 Open-Meteo 통신 검수, 개발 저장소 동기화는 미실시. Clock만 업데이트.

# Clock v3.11.40 — LIFE PROGRESS 시간 수치 강조 및 비율 괄호

- 남은시간·지나온시간 수치의 굵기를 각각 600/500에서 650으로 통일하고 글자색을 상단 시간 항목과 동일한 --ink(#292D30)로 적용. 기존 글자 크기, 줄간격, 좌우 배치 및 단위 크기는 유지.
- 하단 비율 표기를 (46.7%), (53.3%) 형식으로 변경. 다른 시간 항목, 계산 및 그래프는 유지.
- JS 구문, 비율 표기 3건, 변경 범위 역검사, 이전/신규 SHA-256 및 배포본 대조. 실제 Chrome 화면 검수 및 개발 저장소 동기화는 미실시. Clock만 업데이트.

# Clock v3.11.39 / Indicators v0.3.9 — LIFE PROGRESS 대칭 3행 및 목차 하이라이트 색상

- LIFE PROGRESS 막대 아래를 2열로 변경: 좌측 남은시간 → 시간 수치+단위 → 잔여 퍼센트, 우측 지나온시간 → 시간 수치+단위 → 경과 퍼센트. 좌우 각각 시작/끝 정렬. 위 세 항목의 3px 행간 토큰 공유 및 줄높이 밀착. 기존 시간 글자 크기 및 잔여/경과 수치의 강조 차이 유지. 초 단위 갱신 및 정확한 계산 유지, 분·초는 시간 수치의 툴팁에서 확인. 179px 이하 극소 폭에서는 겹침 방지용 1열 재배치. 감소형 막대 및 다른 위젯 유지.
- 첨부 이미지 하이라이트 내부의 실측 RGB(253,253,212), #FDFDD4를 목차 버튼 및 목록 선택/호버/포커스, 다시 읽기 호버에 직접 적용. 이전 반투명 색상을 화면에서 샘플링한 색이므로 불투명 색으로 지정하여 중복 투명도 적용을 피함. 기존 외곽선·그림자·아이콘·글자 및 목차 기능 유지.
- 두 JS 구문 검증, 시간 요약/툴팁 5개 조건, 기존 카운트다운 및 그래프 산식 보존, SHA-256 및 배포본 대조 완료. 실제 Chrome 화면 및 설치 글꼴의 배치 검수, 개발 저장소 동기화는 미실시. Clock 및 Indicators만 업데이트.

# Clock v3.11.38 — LIFE PROGRESS 남은 시간 감소형 그래프

- LIFE PROGRESS의 왼쪽 블루그레이 채움 영역을 지나온 시간 비율에서 남은 시간 비율(100 - used)로 변경. 시간이 지나면 오른쪽 끝에서 왼쪽으로 줄어들며, 내부 너비는 소수점 8자리로 계산. 80세 기준 도달 시 0%. 기존 지나온 시간·남은 시간 수치 및 소수점 표기, 막대 색상·두께·라운드·위치, 다른 모든 기능 유지.
- JS 구문, 너비 경계 및 초 단위 감소 검증 6건, 변경 범위 역검사, 이전/신규 SHA-256 및 배포본 대조. 실제 로그인 Chrome 화면 검수와 개발 저장소 동기화는 미실시. Clock만 업데이트.

# Clock v3.11.37 — 은퇴 이후 100% 표기 간소화

- 은퇴 이후 잔여 비율 표시가 100.0%일 때만 (100%)로 표기. 100% 미만으로 표시되는 비율은 기존 소수점 한 자리 유지. 다른 항목의 비율 표기, 실시간 계산, 그래프와 레이아웃 유지.
- JS 구문, 표시 조건 7건, 변경 범위 역검사, 이전/신규 SHA-256 및 배포본 대조. 실제 로그인 Chrome 화면 검수와 개발 저장소 동기화는 미실시. Clock만 업데이트.

# Clock v3.11.36 — LIFE CLOCK / LIFE PROGRESS 구분선 아래 여백 통일

- LIFE PROGRESS 상단 구분선 아래 여백을 7px → 10.5px로 변경. LIFE CLOCK과 같은 --life-section-gap / 2 산식으로 연결. 구분선 위 마진 14px, 구분선 색상·두께, 제목 아래 여백, 기존 계산 및 모든 다른 스타일과 기능 유지.
- JS 구문, 변경 범위 역검사, 이전/신규 SHA-256 및 배포본 대조. 실제 로그인 Chrome 시각 검수 및 개발 저장소 동기화는 미실시. Clock만 업데이트.

# Indicators v0.3.8 — 목차 버튼 아이콘·문자 세로 정렬 보정

- 기존 15px 세 가로선 아이콘과 목차 레이블 모두 세로 중앙 정렬. 레이블은 기존 1.5em 높이를 확보하고 줄높이 1로 정리, 시각상 위로 치우쳐 보이는 한글 글리프를 아래로 1px 보정. 목차 레이블 굵기 500 → 600으로 선명도 개선. 기존 버튼 크기·배경·외곽선·그림자·아이콘 및 동작 유지.
- JS 구문, 변경 범위 역검사, 이전/신규 SHA-256 및 배포본 대조. 실제 로그인 Chrome의 시각 정렬 및 개발 저장소 동기화는 미실시. Indicators만 업데이트.

# Clock v3.11.35 — LIFE PROGRESS 상단 구분선 복원

- LIFE PROGRESS 바로 위에 회사명과 LIFE CLOCK 사이의 구분선과 동일한 1px #C5CDD0(var(--line)) 가로선을 복원. 기존 마진·패딩, 제목 상하 여백, 그래프 및 모든 기능 유지.
- JS 구문, 변경 범위 역검사, 이전/신규 SHA-256 및 배포본 대조. 실제 로그인 Chrome 시각 검수 및 개발 저장소 동기화는 미실시. Clock만 업데이트.

# Clock v3.11.34 — LIFE CLOCK 제목 상하 여백 절반으로 축소

- LIFE CLOCK 제목 바로 위 여백 21px → 10.5px. 제목 아래는 헤더 하단 여백 5px → 2.5px, 첫 카드의 상단 패딩 8px → 4px(좁은 폭 5px → 2.5px)로 합산 간격을 절반으로 축소. 다른 카드의 행간 및 간격, LIFE PROGRESS 단락 앞 여백 21px, 형광펜, 글꼴 및 모든 기능 유지.
- JS 구문, 변경 범위 역검사, 이전/신규 SHA-256 및 배포본 대조. 실제 로그인 Chrome의 시각 간격 및 개발 저장소 동기화는 미실시. Clock만 업데이트.

# Clock v3.11.33 / Stylus CSS v0.3.3 — 단락 여백 통일 및 목록 밀도 조정

- 회사명 아래 구분선부터 LIFE CLOCK 제목까지의 상단 여백 10px → 21px. 은퇴 이후 막대와 LIFE PROGRESS 사이 기존 14px margin + 7px padding을 유지하고 동일한 21px 토큰으로 연결. 그래프, 숫자, 제목 형광펜 및 실시간 계산은 유지. 화면상 실제 간격은 기존 픽셀 스냅 및 폰트 렌더링에 따라 미세하게 달라질 수 있음.
- 프로젝트/채팅 목록의 행간 1.21 → 1.15, 행 최소 높이 24px → 22px, 세로 패딩 2px → 1px, 프로젝트명 내부 세로 패딩 1.5px → 1px. 기존 글자 크기, 굵기, 색상, 형광펜, 역할 원, 가로 간격과 다른 UI 유지. 실제 DOM의 네이티브 최소 높이 및 아이콘 크기에 따라 감소 폭이 달라질 수 있음.
- JS 구문, 변경 범위, 기존/신규 SHA-256 및 배포본 대조. 실제 로그인 Chrome 화면 검수 및 개발 저장소 동기화 미실시. Clock 및 Stylus만 업데이트.

# Clock v3.11.32 / Indicators v0.3.7 — LIFE CLOCK 명칭 및 목차 색상 변경

- 기존 JAROO LIFE CLOCK 제목을 LIFE CLOCK으로 축약(접근성 명칭도 동일하게 변경). 형광펜 디자인, 글꼴, 기존 계산 및 막대 보정 유지.
- 사용자 제공 단색 이미지의 정확한 RGB(255,255,204), #FFFFCC에 투명도 20%(불투명도 80%)를 적용해 목차 버튼의 기본·호버·열림 및 목록의 호버·포커스·선택 하이라이트, 다시 읽기 호버 배경을 통일. 아이콘, 테두리, 그림자, 글자 및 기존 선택 내부 경계는 유지.
- 두 JS 구문 검증, 변경 범위 및 기존/신규 SHA-256 대조. 실제 로그인 Chrome 렌더링과 개발 저장소 동기화는 미실시.

# Clock v3.11.31 / Indicators v0.3.6 — 막대 두께·단락 여백 및 목차 버튼 개선

- 은퇴까지 막대 기준 5px 공통 높이 토큰, 캡슐형 트랙·채움 스타일을 세 Life Clock 항목과 LIFE PROGRESS에 공유. 화면 배율에서 물리 픽셀 수가 달라 보이던 현상을 완화하도록 5px를 정수 물리 픽셀로 내림(최소 1px)하고, 배치/리사이즈 시에만 네 막대의 시작점 픽셀을 정렬. 실제 퍼센트·폭 계산, 색상·기존 라운드 유지. LIFE PROGRESS 위 단락 margin 6px → 14px(+8px), 기존 위쪽 padding 7px 유지.
- 목차 아이콘을 15px SVG 안의 동일 길이 세 가로선으로 변경(2.8px 선 두께, 둥근 끝). 버튼과 선택 항목 #FFF4BE, 호버 #FFF8D5, 선택 안쪽 경계 #E6D68E. 버튼 테두리 2px → 3px, 기존 외형 크기를 유지하기 위해 내부 패딩 각각 1px 감소, 이중 얕은 그림자 보강. 위치, 라벨, 검색, 목차 열기/닫기와 다른 UI 기능 유지.
- JS 구문, 98개 픽셀 산식 조건과 SVG 모의 DOM 구조, 기존 시간 산식·타이머 원문, 변경 범위 역검사 및 SHA-256 대조. 실제 로그인 Chrome의 화면 배율별 렌더링 및 개발 저장소 동기화는 미실시. Clock과 Indicators만 업데이트.

# Indicators v0.3.5 — 대화 목차 아이콘 변경

- 우측 상단 목차 버튼의 기존 ☷ 문자 아이콘을 15px 열린 책/목차 페이지 선형 SVG로 교체. currentColor, 1.8px 선, 둥근 선 끝, 기존 버튼 색상·외곽선·여백·텍스트·위치·열기/닫기 동작·검색 유지. 장식 SVG는 aria-hidden 및 포커스 제외.
- JS 구문, 모의 DOM 아이콘 구조·레이블·접근성 확인, 이전 SHA-256, 변경 범위 역검사 및 배포본 대조. 실제 Chrome 화면 검수 및 개발 저장소 동기화 미실시. Indicators만 업데이트.

# Clock v3.11.30 — 시간 항목 여백과 기준 문구 서체 통일

- 세 시간 항목 공통 그리드 세로 간격 2px → 3px, LIFE PROGRESS 제목 아래 여백 9px → 11px.
- LIFE PROGRESS의 `80세 기준`을 `65세 기준`과 동일한 13px, weight 450, 글꼴, 색상, 자간 -0.035em, 줄높이 1.02로 맞춤. 185~209px에서 적용하던 11px 예외 제거. 기존 좁은 폭 표시 조건, 제목/그래프, 계산 및 다른 스타일 유지.
- JS 구문, 이전 SHA-256, 변경 범위 역검사 및 배포본 대조. 실제 Chrome 화면 및 글꼴 검수, 개발 저장소 동기화 미실시. Clock만 업데이트.

# Clock v3.11.29 — 시간 항목 및 LIFE PROGRESS 여백 미세 조정

- 은퇴까지·남은 근무시간·은퇴 이후 공통 2행 그리드의 세로 간격 0px → 2px. 가로 간격, 공유 기준선, 글자 크기·굵기 및 수치 표시 유지.
- LIFE PROGRESS 제목 아래 여백 6px → 9px. 기존 형광펜, 80세 기준 위치, 그래프 크기·색상·라운드 및 모든 계산/갱신 로직 유지.
- JS 구문, 이전 해시, 변경 범위 역검사 및 배포본 대조. 실제 Chrome 화면 검수 및 개발 저장소 동기화 미실시. Clock만 업데이트.

# Clock v3.11.28 / Stylus CSS v0.3.2 — 타이틀 형광펜·행간 밀착·사이드바 밀도 조정

- LIFE PROGRESS에 기존 LIFE CLOCK과 동일한 액센트 형광펜(.life-marker)을 재사용하고 80세 기준을 같은 행 오른쪽에 배치. 좁은 폭에서는 제목/기준 글자 크기를 제한적으로 조정하고 184px 이하 기존 보조 문구 숨김 유지.
- 세 시간 항목 모두 제목·기준 문구와 숫자의 공유 기준선 유지, 그리드 행 간격 1px→0px, 시간 숫자 줄높이 1.1→0.95, 분·초·비율 줄높이 1.2→1.02. 숫자 크기와 굵기 유지. 이전 은퇴 전용 반응형 규칙의 우선순위 충돌 제거. 막대, 시간 계산과 실시간 갱신 로직 변경 없음.
- 프로젝트/채팅 목록 텍스트의 추가 줄높이 1.42→1.21(글자 크기 대비 추가 여백 절반), 프로젝트 제목 세로 패딩 3px→1.5px, 네이티브 행 패딩 2px 및 최소 높이 24px. 클릭 대상과 가로 여백, 글자 크기/굵기/색, 역할 원, 형광펜 색, 카운터 및 기타 위젯 유지. 실제 행 간격 감소 폭은 네이티브 DOM 구조에 따라 달라짐.
- JS 구문, 시간 계산부 원문 보존, 이전/신규 SHA-256 및 배포본 대조. 별도 Chromium의 축약 CSS·마크업 재현에서 210~300px의 두 행 기준선 간격 16.89→14.63px, 분·초/기준선 오차 0px 확인(대체 글꼴). 실제 로그인 Chrome의 사이드바 행 밀도와 글꼴 검수 및 개발 저장소 동기화는 미실시. Clock 및 Stylus 두 항목만 업데이트.

# Clock v3.11.27 — 근무시간·은퇴 이후 잔여 비율 및 막대 연동

- 남은 근무시간: 2007-08-01(시작 월 첫날 가정) ~ 프로필 은퇴일까지 평일 09~12시, 13~18시의 전체 모델상 예정 근무시간 대비 잔여 근무시간을 표시. 실제 출퇴근 기록이나 휴일을 소급 반영한 값은 아님. 은퇴 이후: 은퇴일 ~ 80세 계획 기준일의 전체 기간 대비 잔여 시간, 은퇴 전·은퇴 시작 시 100.0%, 이후 매초 감소, 계획 종료 시 0.0%. 기존 사회생활 잔여 비율과 구분.
- 두 항목 모두 기존 은퇴까지 항목과 동일한 `(XX.X%)` 텍스트 및 5px 캡슐형 막대(#879398 / #D0D5D7), 기존 숫자 크기/정렬/간격 유지. 기존 회색 구분선 대신 실제 계산값을 반영. 설정 미확정·유효 분모 없음은 비율/막대 숨김. 별도 타이머·네트워크 요청 없음.
- JS 구문, 21개 계산·경계·근무시간 정지·막대 상태 테스트(모의 DOM 포함), 이전 배포 해시 및 변경 범위 확인 완료. 로그인 Chrome의 실제 화면 검수와 개발 저장소 동기화는 미실시. Clock만 업데이트.

# Clock v3.11.26 — Life Clock 3개 시간 항목 디자인 통일

- 은퇴까지 카드의 글꼴 위계와 공유 기준선 그리드, 시간 단위, 분·초 및 기존 반응형 규칙을 남은 근무시간과 은퇴 이후에도 동일 적용. 일반적인 좁은 폭은 2행, 넓은 폭은 전체 수치 한 줄, 극소 폭에서는 겹침 방지 예외 유지. 근무시간 제목의 폭 부족 시 줄바꿈 허용. 은퇴 이후 보조 문구를 `65~80세까지`로 축약(은퇴 이후에는 `80세까지`).
- 두 신규 하단선은 5px 둥근 회색 트랙형 구분선이며, 미정의 비율을 실제 진행률처럼 표시하지 않음. 은퇴까지의 실제 잔여 비율, 블루그레이 막대, 실시간 산식은 유지. 기존 LIFE PROGRESS 바로 위 중복 선만 제거하며 데이터 및 그래프 유지. 
- JS 구문, 이전 SHA-256, 변경 범위 역검사 및 기존 근무/사회생활 산식·타이머 유지 확인. 실제 Chrome의 글꼴 및 폭별 배치, 개발 저장소 동기화는 미실시. Clock만 업데이트.

# Clock v3.11.25 — 잔여 비율을 분·초 글자 크기와 통일

- 분·초 옆 잔여 비율의 크기를 15px(좁은 폭 14px)에서 부모 분·초 글자 크기 100%로 변경. 19px 기준 분·초 70%인 13.3px와 동일하게 유지. 굵기 450, 색상, 여백, 콜론 간격 및 실시간 계산은 유지. 좁은 폭의 별도 글자 크기 지정만 제거.
- JS 구문, 이전 배포 해시 및 변경 범위 역검사 완료. 실제 Chrome 화면 검수 및 개발 저장소 동기화는 미실시. Clock만 업데이트.

# Clock v3.11.24 — 분·초 콜론 좌우 간격 축소

- 분·초 텍스트의 공백에 word-spacing:-.5ch 적용. 고정폭 글꼴의 콜론 양옆 공백을 약 절반으로 축소하고 콜론·숫자 크기와 굵기는 유지. 앞쪽 시간 구분 콜론과 퍼센트의 간격에는 word-spacing:normal을 적용하여 변경 제외. 기존 실시간 계산, 막대 및 레이아웃 유지.
- JS 구문, 이전 배포 해시 및 변경 범위 역검사 완료. 실제 Chrome 화면의 글꼴별 간격 검수와 개발 저장소 동기화는 미실시. Clock만 업데이트.

# Clock v3.11.23 — 사회생활 잔여 비율 글자 확대

- 분·초 옆 잔여 비율 `(53.6%)` 글자 크기만 12px → 15px(220px 이하 11px → 14px)로 확대. 굵기 450, 색상, 기준선, 시간·분·초 글자 크기, 그래프 및 계산·갱신 로직 유지.
- JS 구문, 이전 배포 해시 및 변경 범위 역검사 완료. 실제 Chrome의 좁은 폭 배치와 글꼴 검수 및 개발 저장소 동기화는 미실시. Clock만 업데이트.

# Clock v3.11.22 — 사회생활 잔여 비율 표기 간결화

- 분·초 옆 표시를 `(53.6% 남음)`에서 `(53.6%)`로 변경. 괄호 및 소수점 한 자리 유지. 글자 크기 11px → 12px(220px 이하 10px → 11px), 굵기 400 → 450. 접근성 설명의 ‘남음’은 의미 명확성을 위해 보존. 기존 기준선, 시간 수치, 실시간 계산, 막대 색상·라운드 및 다른 기능 유지.
- JS 구문, 이전 배포 해시 및 변경 범위 역검사 완료. 실제 Chrome 화면 검수 및 개발 저장소 동기화는 미실시. Clock만 업데이트.

# Clock v3.11.21 — 가로 막대 캡슐형 마감

- 은퇴까지 잔여시간 및 LIFE PROGRESS 막대의 트랙과 채움 모두 border-radius:999px 적용. 둥근 끝이 작은 화면에서도 더 잘 보이도록 두께 4px → 5px로 1px 증가. 기존 A안 색상 #879398 / 트랙 #D0D5D7, 막대 너비 산식, 정렬, 여백 및 실시간 갱신 유지.
- JS 구문, 이전 배포 해시 및 변경 범위 역검사 완료. 실제 Chrome 화면 검수 및 개발 저장소 동기화는 미실시. Clock만 업데이트.

# Clock v3.11.20 — 사회생활 잔여시간 그래프 A안 색상 적용

- 사회생활 잔여시간 막대의 채움 색만 C안 #8FB7AE에서 A안 블루그레이 #879398로 변경. 기존 LIFE PROGRESS 채움 색과 통일. 트랙, 크기, 정렬, 시작일, 잔여 비율 계산, 실시간 갱신 및 모든 다른 디자인과 기능은 유지.
- JS 구문, 이전 배포 해시 및 변경 범위 역검사 완료. 실제 Chrome 화면 검수 및 개발 저장소 동기화는 미실시. Clock만 업데이트.

# Clock v3.11.19 — 사회생활 잔여시간 세이지 민트 그래프

- 은퇴까지 항목 아래 기존 회색 구분선을 4px 감소형 가로 막대로 교체. C안 #8FB7AE / 트랙 #D0D5D7. 2007-08-01 00:00 KST(시작 월의 첫날을 임시 사용)부터 기존 프로필 은퇴일까지의 전체 달력 시간 대비 잔여 비율을 매초 현재 시각으로 계산. 시작 전 100%, 은퇴 시점 이후 0%. 분·초 옆 `(53.6% 남음)` 형식, 소수점 한 자리. 막대 폭은 별도 8자리 소수 정밀도. 기존 1초 타이머 사용, 비활성 탭은 복귀 시 갱신. 새 네트워크 요청 없음. 근무시간 비율 및 기존 LIFE PROGRESS와 구분.
- 기존 시간 숫자 크기/굵기, 두 행 기준선 및 시간 단위 유지. 추가 문구 공간에 맞춰 379px 이하 두 행, 220px 이하 비율 문구 10px. 다른 위젯·색·계산 및 개인 생년월일 설정 유지. 시작일만 위 가정값으로 지정.
- JS 구문, 11개 계산/경계/초 단위/기존 산식 검사, 기존 해시 및 배포본 대조. 해당 레이아웃을 독립 Chromium Shadow DOM에서 대체 글꼴 3종×23개 폭(69조건)으로 재현하여 시험 수치 가로 넘침·겹침 없음 확인. 실제 로그인 Chrome/설치 글꼴과 개발 저장소 동기화 미실시. Clock만 업데이트.

# Clock v3.11.18 — 은퇴까지 시간 단위 복원

- 은퇴까지 항목의 시간 숫자 오른쪽에 기존 ‘시간’ 단위를 복원. 이전 2행 기준선, 우측 정렬, 숫자 크기·굵기, 분·초 형식 및 실시간 계산 유지. 추가 단위 공간을 고려해 279px 이하에서 2행 배치, 199px 이하에서는 단위 글자만 70%로 축소하고 179px 이하에는 기존 극소 폭용 3행 예외를 확대 적용. 나머지 항목 및 시각 스타일 변경 없음.
- JS 구문, 기존 배포 SHA-256 대조 및 변경 범위 역검사 완료. 실제 Chrome의 단위 추가 후 배치·가독성은 미검증. Clock만 업데이트.

# Clock v3.11.17 — 은퇴시간 2행 기준선 재정렬

- 위젯 폭 185~249px에서 왼쪽 ‘은퇴까지’와 오른쪽 시간 숫자를 첫째 줄에, 왼쪽 ‘65세 기준’과 오른쪽 분·초를 둘째 줄에 배치. 각 행의 글자 기준선을 공유하여 별도 셋째 줄을 제거. 폭 250px 이상 한 줄 수치 표시는 유지. 184px 이하 기존 보조 설명 숨김은 유지하며 159px 이하에서는 충돌 방지용 3행 예외를 적용. 시간 19px/600, 분·초 13.3px/360, 우측 끝 정렬, 실시간 계산 및 다른 위젯 유지.
- 독립 Chromium Shadow DOM의 해당 은퇴 항목 CSS/마크업 재현에서 Liberation Mono, DejaVu Sans Mono, Arial 대체 글꼴 × 125~620px 16개 폭(48조건) 검사. 설명이 보이는 좁은 폭에서 분·초/설명 기준선 및 시간/제목 기준선 오차 0px, 시험 글자 가로 넘침 없음. 실제 로그인 Chrome과 설치 글꼴은 미검증. JS 구문·기존 해시·변경 범위·배포본 대조. Clock만 업데이트.

# Clock v3.11.16 — 은퇴시간 기준선 고정

- 은퇴까지 항목의 제목은 첫째 줄, 65세 기준과 시간 숫자는 같은 둘째 줄·동일 글자 기준선에 배치. 위젯 폭 249px 이하에서는 분·초만 오른쪽 다음 줄에 `42 : 18`로 표시하며 첫 콜론을 생략. 250px 이상은 `195,781 : 42 : 18` 한 줄. 기존 184px 이하 보조 설명 숨김은 유지. 다른 시간 항목의 배치 및 콜론 표기, 19px/600 및 13.3px/360 글자 위계, 실시간 계산, 기존 마커·브랜드 유지.
- 해당 CSS/마크업을 독립 Chromium Shadow DOM에서 Liberation Mono, DejaVu Sans Mono, Arial 대체 글꼴과 125~620px 14개 폭의 42조건으로 검증. 설명 표시 구간의 시간/설명 기준선 일치(0.5px 이내), 분·초 줄 전환, 시험 수치의 가로 넘침 없음 및 글꼴 크기 확인. JS 구문, 포맷 5건, 배포 해시·변경 범위 대조. 실제 로그인 Chrome 및 설치 글꼴 검수는 미실시. Clock만 업데이트.

# Clock v3.11.15 — 시간:분:초 표기 및 숫자 위계 조정

- Life Clock 및 Life Progress 시간 수치를 `195,781 : 42 : 18` 형태로 통일. 수치 뒤 시간·분·초 단어 제거. 시간 숫자의 기존 글꼴 크기·굵기·색상은 유지하고 분·초·콜론은 시간 숫자 대비 70% 글자 크기, 60% font-weight 수치(19px/600 기준 13.3px/360)로 적용. Life Progress의 기존 500/600 굵기에 따라 300/360 사용. 동일 기준선, 기존 반응형 줄바꿈 유지. 매우 좁은 경우 전체 분·초 묶음만 다음 줄에 배치 가능.
- 은퇴 전 고정 계획시간에도 `: 00 : 00` 등 동일 형식 표시. 기존 시간 산식, 초 단위 갱신, 근무시간 조건 및 다른 위젯·형광펜 유지. JS 구문과 9개 포맷 테스트, 기존 근무시간 함수·타이머 유지 및 배포 해시 대조 완료. 실제 로그인 Chrome의 표시/폰트 굵기 검수는 미실시. Clock만 업데이트.

# Clock v3.11.14 — Life Clock 실시간 초 단위 표시

- 기존 1초 시계 타이머를 재사용하여 표시 중인 페이지에서 매초 현재 시각 기준으로 은퇴까지, 잔여 근무시간, 인생 경과·잔여시간을 재계산. 기존 정수 시간 올림을 전체 잔여 초 올림으로 변경하고 시간/분/초로 분리 표시한다. 경과 시간은 초 단위 내림. 휴식·주말에는 근무시간 정지, 평일 09~12시 및 13~18시만 감소. 기존 공휴일 제외 없음 및 은퇴 전 65~80세 계획시간 고정 조건 유지. 백그라운드에서는 기존 갱신 보류, 복귀 시 현재 시간 기준 복원. LIFE PROGRESS 퍼센트는 기존 소수점 한 자리 유지.
- 시간은 기존 글자 크기·굵기, 분·초는 12px 보조 숫자, 좁은 폭에서는 줄바꿈 및 329px 이하 수치 아래 배치. 기존 마커와 브랜드 간격, 프로필, 전자시계, 상태 위젯은 그대로 유지.
- JS 구문, 근무시간 경계·점심·주말·초 표시 등 17개 계산 테스트 및 배포 해시 대조. 실제 로그인 Chrome에서 분·초 렌더링과 화면 폭별 가독성은 미검증. Clock만 업데이트.

# Clock v3.11.13 — Life Clock 형광펜 좌우 여백

- 제목 뒤 형광펜의 좌우 돌출 폭을 각각 3px → 7px로 확대(전체 8px 증가). 기존 흰색 단일 텍스트, 글자 크기, 높이, 불규칙한 외곽 및 액센트 색상 유지. 절대 위치 의사 요소의 가로 범위만 변경하므로 본문 글자 위치와 레이아웃 상자 크기는 변경하지 않음.
- JS 구문, 이전 배포 해시 및 변경 범위 대조 완료. 실제 로그인 Chrome의 표시 여백 검수는 미실시. Clock만 업데이트.

# Clock v3.11.12 — Life Clock 제목 가독성 개선

- 실제 사용자 캡처에서 작은 글자 획을 가르는 반전 경계로 인해 판독성이 저하됨을 확인. 액센트 #303438과 불규칙한 마커 외곽은 유지하되 높이를 글자 전체를 감싸도록 확대하고 단일 흰색 텍스트로 변경. 중복 글자 레이어 및 글자 중간 색 반전 제거. 제목 글꼴 크기만 기존 15.333px 기준 +1px(16.333px), 굵기 650과 정렬 유지. 좌우 마커 확장은 3px.
- 독립 Chromium Shadow DOM 재현에서 Liberation Mono, DejaVu Sans Mono, Arial 대체 글꼴 및 125~620px 10개 폭(30조건)으로 제목 넘침·보조 문구 충돌 없음, 기존 축약/보조 표시 기준 및 흰색/액센트색 확인. 실제 설치 글꼴과 로그인 Chrome 검수는 미실시. JS 구문 및 배포 해시 대조. 다른 위젯과 계산·설정은 유지. Clock만 업데이트.

# Clock v3.11.11 — 액센트 마커와 글자 반전

- Life Clock 제목에 테마 액센트 잉크(var(--eb-accent-ink), 기본 #303438) 적용. 기존 불규칙한 마커 영역과 흰색 글자를 하나의 clip-path 레이어에 담아, 마커 안쪽만 흰색이고 바깥쪽 글자 획은 원래 액센트색으로 남긴다. 기존 다각형을 제목 전체 높이 기준 좌표로 환산하고 정확한 글자 겹침을 위해 별도 회전은 제거한다. 중복 텍스트 레이어는 aria-hidden, 선택·포인터 제외.
- 일반·축약 제목의 동일한 방식, 폰트·크기·기존 반응형 표시와 v3.11.9 간격, 계산, 다른 위젯 유지. 독립 Chromium 테스트(대체 monospace 글꼴) 125~620px 8개 폭에서 원본·겹친 글자의 위치/크기 일치, 흰색과 액센트색 픽셀, 축약 제목 표시 확인. JS 구문·기존 해시·변경 범위 확인 완료. 실제 로그인 Chrome 및 설치 글꼴 검수 필요. Clock만 업데이트.

# Clock v3.11.10 — JAROO LIFE CLOCK 형광펜 강조

- Life Clock 제목(좁은 폭의 축약 제목 포함)에 연한 레몬색 #ECE6A4 형광펜 적용. 프로젝트명과 동일한 불규칙한 마커 외곽, 불투명도 .81, -0.45도 기울기 사용. 글자 뒤 중하단 61% 영역에 배치하고 좌우 2px만 확장. 절대 위치의 비상호작용 의사 요소로 기존 제목의 폭·높이 및 정렬을 유지.
- v3.11.9 회사명·은퇴 항목 간격, 기존 폰트, 수치, Life Progress, 다른 위젯, 로컬 프로필과 동작 유지. 이전 배포 해시 대조, JS 구문 및 변경 범위 검사 완료. 실제 로그인 Chrome 화면 검수 필요. Clock만 업데이트.

# Clock v3.11.9 — 회사명·은퇴 항목 여백 미세 조정

- 회사명과 슬로건 사이 flex gap 4px → 6px, 은퇴까지와 65세 기준 사이 flex gap 0px → 1px. 회사명 24px/700 및 줄높이 1.02, 은퇴 항목의 기존 글꼴·설명/수치 하단 기준선·반응형 숨김 규칙 유지. 남은 근무시간, 다른 위젯, 계산 및 로컬 프로필 변경 없음.
- 이전 배포 해시 대조, JS 구문 및 두 스타일·버전 외 원본 동일성 검사 완료. 실제 로그인 Chrome 화면 검수 필요. Clock만 업데이트.

# Clock v3.11.8 — 회사명 줄간격 미세 조정

- 회사명 줄높이 1.18 → 1.02 (24px 기준 28.32 → 24.48px). 두 줄 회사명을 밀착하고 기존 24px/700, 가로 간격, 줄바꿈, 슬로건 스타일 및 다른 위젯은 유지. 한 줄일 때도 회사명 줄 상자 높이가 함께 줄어든다.
- 소스 변경 범위와 JS 문법 검사 완료. 실제 설치 PC 글꼴에서 표시 확인 필요. Clock만 업데이트.

# Clock v3.11.7 — 은퇴까지 제목·설명 밀착 정렬

- 은퇴까지 항목의 제목과 설명을 하나의 2줄 flex 블록으로 묶어 숫자의 높은 줄 상자가 두 글줄 간격에 영향을 주지 않게 변경. 줄높이 1.02, 간격 0px. 설명·시간 수치의 마지막 글자 기준선 공유 및 기존 글꼴 크기/굵기/색상 유지. 다른 위젯과 계산식은 변경하지 않음.
- 독립 Chromium CSS/마크업 시험(대체 로컬 글꼴)에서 125~620px 17개 폭 전후 비교. 설명 표시 구간 기준선 간격 19.16px→13.63px, 설명과 수치 기준선 차이 0px, 시험값의 겹침/가로 넘침 없음. 실제 설치 PC 글꼴에서 시각 확인 필요. Clock만 업데이트.

# Clock v3.11.6 — 은퇴까지 항목 줄간격 압축

- 은퇴까지 항목만 세로 그리드 간격 3px → 0px, 제목 줄높이 1.12, 설명과 수치 줄높이 1.1 적용. 기존 글자 크기/굵기/색상, 설명·수치 공통 기준선, 좁은 폭에서의 설명 숨김은 유지.
- 독립 Chromium 시험에서 해당 CSS를 대체 로컬 글꼴로 125~620px 16개 폭 검증. 항목 내용 높이 약 47.4px → 38.0px, 설명 표시 구간 기준선 차이 0px, 겹침 및 가로 넘침 없음(시험 수치 기준). 실제 설치 PC 글꼴 확인 필요. Clock만 업데이트.

# Clock v3.11.5 — 은퇴까지 항목 하단 기준선 정렬

- 은퇴까지 제목만 굵기 500 → 550, 색상 #23272B로 미세 조정. 제목은 첫 줄, 65세 기준과 시간 수치는 둘째 줄에서 좌우 배치 및 실제 글자 기준선 정렬. 기존 19px 수치 유지.
- 위젯 폭 184px 이하에서는 기존 보조 설명 숨김 기준 유지, 수치는 다음 줄 우측 정렬. 나머지 시간 항목 및 위젯, 계산, 기존 데이터와 동작 변경 없음.
- Chromium 독립 Shadow DOM 시험에서 동일 CSS/마크업과 대체 로컬 글꼴로 125~620px 15개 폭 검증(보조 설명 표시 구간 기준선 차이 0px, 시험 값의 가로 넘침/겹침 없음). 실제 로그인 Chrome 글꼴 환경 확인 필요. Clock만 업데이트.

# Clock v3.11.4 — Life Clock 제목 한 줄 반응형 배치

- 위젯 실제 폭이 270px 이상일 때 JAROO LIFE CLOCK은 왼쪽, 남은 인생 시간은 오른쪽 끝에 같은 줄로 표시. 269px 이하에서는 보조 문구만 숨김. 글꼴 크기와 기존 좁은 폭의 제목 단축 규칙은 유지.
- 회사 로고, Life Clock 수치/계산식, 다른 위젯, 상단 빗금, 상태 관리 및 기존 반응형 규칙 변경 없음. Clock만 업데이트.
- JS 문법·변경 범위 검증, Chromium 독립 테스트 페이지에서 해당 CSS/제목 마크업의 125~620px 13개 폭 검증(대체 로컬 글꼴 사용). 실제 로그인 Chrome 화면과 설치 글꼴 확인 필요.

# Indicators v0.3.4 — 상단 고정영역 빗금 복구

- Clock 도입 전의 310/340px 높이 제한과 위젯 겹침 차단으로 상단 패턴 및 빠른 메뉴 인식이 누락되던 문제 수정. 실제 사이드바 내부의 인플로우 Clock, 새 채팅, Dot과 스크롤 경계를 확인하여 상단 고정 구역 전체에만 기존 사선 패턴을 복구한다. 프로젝트 목록과 대화 본문은 제외한다.
- 기존 SVG 패턴(14px 타일, 1px 선, #B6ADA3 / 14% 투명도) 사용. 실제 Dot 위치 및 Clock 크기 변화에 맞춰 기존 비상호작용 레이어만 갱신하며, 위젯의 개별 디자인은 변경하지 않는다.
- 기존 CSS, Clock, Status 및 다른 Indicators 기능은 유지. 소스·문법·경계 산식 9개 검증, 로그인 Chrome 화면 확인 필요.

# Clock v3.11.3 — 회사명 크기 미세 조정

- Jaroo's Company 글자 크기 22px → 24px. Bold 700, 기존 반응형 줄바꿈, 슬로건, 여백, 색상과 다른 위젯은 유지. Clock만 업데이트한다. 소스 및 문법 검증 완료, 실제 Chrome 표시 확인 필요.

# Indicators v0.3.3 — 목차 개나리색 톤 다운

- 활성 버튼 및 선택 항목: `#F2D35A` → `#F7E7AC`. 호버: `#F8E9AA` → `#FAF0CE`. 선택 항목 내부선: `#B79A35` → `#D8C88E`.
- 목차 내부 색상만 수정. 2px 검은 외곽선, 그림자, 크기, 레이아웃, 기능 및 다른 위젯 유지. Indicators만 업데이트. 소스·문법 검증 완료, 실제 Chrome 색감 확인 필요.

# Indicators v0.3.2 — 목차 버튼 및 선택색 개선

- 접힌 목차 버튼은 짙은 잉크색 `#2B2F32` 2px 테두리와 얕은 그림자로 플로팅 느낌을 표현한다. 테두리가 두꺼워진 만큼 내부 여백을 1px씩 줄여 기존 버튼 외형 치수를 유지한다.
- 열린 버튼 및 선택된 목차 항목은 개나리색 `#F2D35A`, 호버는 `#F8E9AA`로 통일. 선택 항목에는 얇은 내부 강조선만 적용. 기존 연두색 제거.
- 목차 검색·이동·진단·키보드 포커스·레이아웃과 다른 위젯/테마 기능은 유지. Indicators만 업데이트한다. 소스 및 문법 검사 완료, 로그인 Chrome 시각 확인 필요.

# E-Book 0.3.1 · Clock 3.11.2 · Status 6.9.1 — 상태 표시 초기화 및 반응형 위젯

- 일반 채팅 목록의 사용자 정의 실행중/완료 손글씨, 밑줄, 애니메이션과 SVG 자산 및 제목 마커 처리 삭제. Status의 기본 로딩/미확인 아이콘 숨김과 위치 조정 로직도 삭제. ChatGPT 기본 상태 표시 사용. 상단 RUN/DONE 집계, 확인 및 ALL/ONLY 필터는 유지하며 필터 전용 목록에는 구분을 위한 일반 RUN/DONE 텍스트만 남김.
- 회사명 22px/700 굵기. 위젯 기본 항목명과 날짜 및 작업 상태 제목은 기존 채팅명 토큰 15.333px 공유. 보조 설명은 13px, 항목명 다음 줄.
- 위젯 실제 폭 기반 컨테이너 쿼리: 280px 미만 Life 수치 상하 배치, 310px 미만 날짜/시계 상하 배치, 230px 미만 진행률 상세를 세로 정리. 185px 미만에서 보조 설명 및 슬로건 숨김, 상태 집계 1열. 160px 미만 시계는 같은 크기의 HH:MM만 시각적으로 표시(초 계산 및 접근성 레이블은 유지). 좁은 폭에서도 핵심 글자 및 수치 축소 금지.
- LIFE CLOCK 프로필/계산 및 접기 설정, 8px 역할 원/픽셀 보정, 선택 회색 배경, 기존 IME 보호, 목차·정렬·카운터 유지. 구 네온 렌더러 미복원.
- 소스/문법 및 핵심 로직 비교 완료. 실제 로그인 Chrome 및 사용자의 실제 글꼴/최소 사이드바 폭에서 확인 필요.

# Clock v3.11.1 — LIFE CLOCK 표시 복구

기존 로컬 프로필을 매 시계 갱신 시 재확인하여 늦게 로드되더라도 복구한다. 미설정 시 위젯 전체를 숨기지 않고 `—`와 설정 버튼을 표시한다. 기존 프로필이 없으면 설정에서 생년월일을 직접 입력할 수 있다(65세 은퇴·80세 계획, 명시적 저장 시 chatgpt.com 로컬 저장소에만 저장). 기존 계산식, E-Book 최초 렌더링, 나머지 위젯은 유지한다. 개인 날짜를 저장소에 포함하지 않는다. 브라우저 실사용 확인 필요.

# E-Book 안정화 CSS/Indicators v0.3.0 · Clock 3.11.0 · Status 6.9.0

- 초기 화면: 이전 Clock의 네온 렌더링 후 Shadow DOM을 덮던 방식 제거. E-Book 전용 Clock이 최종 CSS 및 위젯을 detached Shadow DOM에 완성하고 첫 표시. E-Book 전용 Status도 처음부터 조용한 스타일. 옛 Clock/Status 경로는 구 테마 호환을 위해 보존하고 새 E-Book 경로로 설치/업데이트한다(스크립트 이름·namespace·런타임 키는 동일). 혼합 설치 시 이전 위젯/도크 숨김. 이전 이미지나 폰트 파일을 초기 화면에 표시하지 않음.
- 입력: 한글 IME 및 일반 입력 중 편집 영역과 문단의 인라인 스타일/속성 변경 경로 삭제. 입력창 프레임 및 글꼴은 CSS 전담. 첨부 구분선은 편집 영역 바깥에서만 표시하고 입력/조합 종료 후 180ms 안정 구간에 배치. Status 관찰은 편집 텍스트/문단 변화 제외. 텍스트 중복 제거, 키 차단, 강제 커서 이동은 하지 않음.
- 최적화: 불필요한 구형 Clock/Status 네온 CSS 및 원격 로고 글꼴, 브랜드/시간 수치 반복 측정 루프 제거. 남은 근무시간 계산은 같은 KST 평일·점심시간 조건에서 전체 주 단위 산식으로 변경. 상태 전환만 발생하면 전체 사이드바 스캔 대신 상태 메모 갱신. 실제 상태가 있는 채팅에만 Status 배지 생성.
- 원 크기 7→8px, 10px 슬롯 및 픽셀 스냅 보존. 선택 회색 음영, F안 펜 메모, 역할 팔레트, 자동 정렬, 목차, 카운터, 기존 상태 판정/확인 로직 및 로컬 개인 설정 유지.
- 검증: 세 JS 문법, 근무시간 2,800 비교 케이스, 픽셀 보정 72개 조건, IME 입력 보류 로직 단위 검사, 상태 버스 원문 일치, CSS 구조/자산/버전/스코프 검사. 로그인 Chrome의 실제 한글 IME 및 초기 화면은 별도 확인 필요. 전체 CSS의 역사적 패치 전면 재작성은 영향이 크므로 이 버전에서 하지 않음.

**설치:** 기존 Stylus와 Indicators 업데이트. 기존 Clock/Status를 아래 E-Book 전용 링크로 교체(같은 이름/namespace이며 중복 설치 금지). 기존 개인 프로필 스크립트는 유지. Ctrl+Shift+R.

- [CSS](theme.user.css)
- [Indicators](indicators.user.js)
- [E-Book Clock](clock.user.js)
- [E-Book Status](status.user.js)

# E-Book CSS v0.2.64 / JS v0.2.47 — 위젯 및 펜 메모 가독성 개선

- 브랜드, LIFE CLOCK, LIFE PROGRESS, 날짜·날씨, RUN/DONE 글씨 및 숫자 확대. F안 메모 표시 영역 53×20px → 68×25px. 좁은 사이드바에는 줄바꿈 및 2열 배치 적용. 색상, 벡터, 5.6초 애니메이션, 7px 역할 원, 기존 Clock/Status 계산·상태 로직 유지. 전자시계 세그먼트 모양과 크기는 유지.
- CSS/Indicators만 업데이트. 배포 원본 및 JS 문법 검증, 실제 로그인 Chrome에서 크기와 배치 확인 필요.

# E-Book CSS v0.2.63 / JS v0.2.46 — 대시보드 복원 및 F안 펜 메모

- 브랜드 헤더, Life Clock, Life Progress, LCD 시계와 날짜·날씨, RUN/DONE 및 ALL/ONLY에 무채색 E-Book 스킨 적용.
- 기존 Clock v3.10.2 / Status v6.8.2 원본을 재사용한다. 이전에 삭제했다면 두 스크립트를 재설치한다. Mapper는 필요하지 않다. Dracula 및 Flat Neon 시각 테마 중복 적용 금지.
- Clock의 원래 브랜드 클릭은 네이티브 메뉴 연결을 유지한다. 별도 우측 화살표는 시간 정보만 접고 펼친다. RUN/DONE과 ONLY 목록은 계속 접근 가능하다.
- F안 이미지에서 추출한 손글씨를 SVG 마스크로 적용한다. 선택된 RUN만 밑줄→실행중… 순차 공개→유지→지우기(5.6초). 비선택 RUN은 고정, DONE은 완료 ✓ 고정. 실제 획순이 아니라 벡터 클리핑으로 표현한다. 안전한 제목 래퍼가 확인되지 않으면 우측 메모만 표시한다. 시스템 동작 감소 설정을 존중한다.
- 기존 원 7px, 픽셀 스냅, 역할 팔레트, 직책 굵기, 정렬, 목차, 카운터 유지. 원본 Clock/Status의 계산, 상태 감지, 확인 및 필터 로직은 변경하지 않는다.
- Life Clock 및 날씨는 기존 로컬 전용 프로필을 사용한다. 프로필이 없거나 유효하지 않으면 원래 Clock 규칙에 따라 Life Clock이 숨겨지며 날씨도 사용할 수 없을 수 있다. 개인 생년월일·좌표·프로필·폰트 파일은 저장소에 추가하지 않는다.
- 원본 및 JS 문법 검사 완료. 실제 로그인 Chrome에서 설치, 화면 배치, RUN/DONE 전환 및 프로필을 확인해야 한다.

기존 E-Book CSS와 Indicators를 업데이트하고 필요 시 [Clock](../../chatgpt/clock.user.js)과 [Status](../../chatgpt/status.user.js)를 다시 설치한다. 새로고침 후 확인한다. 아래는 기존 이력이다.

# Jaroo E-book · Cool E-Ink Graph Paper

**2026-11-24 · Stylus CSS v0.2.47 / Tampermonkey JS v0.2.36**

This update modifies the existing Classic Paper theme; it is **not** a separate mockup or a second overlay.

## v0.2.47 / v0.2.36 · 2026-11-24 — 완료·중단 채팅 제목 표시

- 사이드바 제목 맨 앞 `[완료]`: 연회색 `#92999E` + 1px 취소선. `[중단]`: 적색 `#C83B42` + 1px 취소선. 태그와 전체 제목에 적용.
- 역할 기호 유무와 무관하게 감지. 태그 수정·제거 시 기존 사이드바 갱신 경로에서 표시를 전환·해제. 채팅 원본 제목, 역할 색상 점, 카운터, 기타 UI와 기존 설치 경로 유지. `[보류]`의 기존 처리 유지.
- 검증: 이전 원본/배포 일치 및 SHA-256 대조, JS 전체 구문, 태그 분류 8건·마커 전환/해제 5건·fallback 2건 단위 검증. 실제 로그인 Chrome 시각 검수는 대기.

## v0.2.46 / v0.2.35 · 2026-11-24 — 채팅 제목 최초 렌더링 및 고정/해제 시 글꼴 안정화

- 기존 채팅 제목 14px/14.667px/15.333px의 중첩 규칙에서 생기는 크기 차이를 줄이기 위해 기존 제목 크기 토큰을 승인값 15.333px로, 프로젝트명 토큰을 16px로 통일.
- 네이티브 고정·최근·프로젝트 목록 및 신규 마크업의 제목/텍스트 leaf를 CSS에서 직접 매칭. 제목 이동이나 React 재생성 시 JavaScript의 사후 보정을 기다리지 않음. 카운터, 아이콘, 숨은 접근성 텍스트, 본문 링크는 별도 유지.
- 일반 제목/프로젝트 글꼴은 CSS가 담당. JS 인라인 보정은 실제로 충돌하는 인라인 !important 또는 구버전 CSS 호환 상황에 한정. 고정/최근 네이티브 section과 실제 레일을 관찰하여 새 노드 및 목록 변경 감지 보완.
- 이전 전송 프롬프트 읽기 토큰도 16.067px/572 승인값과 연결하여 경쟁 규칙을 줄임. 입력 중 16px, 기존 색상·패턴·외곽선 및 다른 디자인 유지.
- 직전 JS v0.2.34의 사이드바 실시간 위치 갱신, 160ms 후 구조 보완 검사, 카운터 집계/색상/정렬 및 첨부 구분선 로직 유지.
- 검증: 실제 과거 규칙을 재현한 Chromium 모의 DOM에서 고정/최근 간 재생성 20회 직후(별도 JS 보정 없이) 15.333px 유지. 프로젝트 16px, 카운터/본문 테스트 요소 크기 유지, 신규 section 매칭 확인. 동일 CSS 패치 SHA-256 대조 및 전체 JS 구문/인라인 예외 5건/직전 주요 함수 동일성 검증. 로그인된 Chrome에서의 전체 첫 페인트 및 실측 지연은 아직 미검증.
- 진단 `firstPaintNav`는 CSS 최초 표시 규칙의 존재 여부, `opticalLeaves`와 `projectWeightLeaves`는 JS 예외 보정 수를 나타냄.

## v0.2.45 / v0.2.34 · 2026-11-24 — 사이드바 폭 변경 시 카운터 실시간 추적

- 브라우저 분할 화면 또는 사이드바 크기 변경 중 카운터가 뒤늦게 이동하는 문제 개선. 기존 ID에 한정하지 않고 실제 카운터 레이어의 사이드바, Dot 행과 해당 조상, 고정 영역을 ResizeObserver로 감시.
- 크기 변경 시 기존 숫자/색/정렬을 보존하면서 위치만 갱신. 드래그가 멈춘 후 160ms에 메뉴 구조 및 입력창 등 보완 검사를 한 번 예약. 기존 스크롤/포커스 동작, 숨긴 탭 보류, 좌표 일괄 계산 유지.
- 브라우저 및 visualViewport resize 이벤트도 위치 전용 갱신 경로로 연결. 감시 대상 교체/스크립트 종료 시 감시와 타이머 해제.
- CSS v0.2.45 및 모든 색상, 글꼴, 카운터 집계·표시 규칙, 사선 패턴과 첨부 구분선 유지. Clock/Status/Mapper 미변경.
- 로컬 Chromium 모의 DOM: 기존 사이드바 ID가 없는 실제 레일 너비 250~350px 왕복 21회, 모든 보이는 카운터의 Dot 중심축 오차 0px, 드래그 중 구조 재검사 0회, 종료 후 1회 예약 확인. 테스트 범위는 위치 추적이며 실제 Chrome 분할 화면 검수는 대기.
- 성능 진단의 `performance.passes.position` 및 `positionResizeTargets`로 위치 갱신과 감시 대상 확인 가능.

## v0.2.45 / v0.2.33 · 2026-11-24 — E-book 단독 실행 성능 개선 1차

- 기존 3개 보조 스크립트(Clock, Status, Mapper)는 사용자가 삭제한 상태이므로 최적화 대상에서 제외. 저장소 원본 및 선택적 호환 기능은 유지하며 재설치하지 않음.
- 카운터 위치 계산: 공유 조상 클리핑/레이어 좌표 캐시, 모든 레이아웃 읽기 후 일괄 스타일 쓰기, Dot 참조 재사용, 프로젝트 내부 포인터 이동 재계산 제외.
- 새 채팅/Dot·모델 선택 UI는 네이티브 사이드바/입력창 범위 우선 탐색. 필요한 경우에만 전역 탐색. Chat/Work의 유효한 기존 요소 재사용, 헤더 후보 문구 대조 후 좌표 측정, 전송 메시지 동일 버블 중복 탐색 제거.
- 화면 표시 코드만 숨긴 탭에서 보류하고 복귀 시 재동기화. 구조 회복 검사 2초→5초, 전체 보완 검사 20초→60초. 리사이즈에서 과거 메시지 글꼴 전수 보정 제외. CSSOM 동일값 쓰기 방지 및 첨부 없는 입력창에서 구분선 위치 계산 생략.
- 스크롤바 숨김 선택자를 식별된 사이드바로 제한하고 광범위한 :has() 사용 제거. 기존 스크롤 기능 및 본문 스크롤바 유지. 다른 CSS 선언·순서·색상·글꼴·사선·종이 질감은 변경하지 않음.
- 로컬 Chromium의 프로젝트 11개/스크롤 6개 상태 비교에서 모든 배지 숫자·색·정렬·표시 여부 동일. 위치 갱신 100회: 스타일 조회 3,600→2,300, 좌표 조회 5,200→2,700, 해당 모의 테스트 시간 46.3→28.6ms. 전체 페이지 실제 성능 개선율은 미측정. 별도 스크롤바 모의 DOM의 사이드바 숨김/본문 유지/스크롤 가능 검증, CSSOM 동일값 및 스케줄 보류/병합 단위 테스트, JS 구문 및 기존·신규 SHA-256 검증.
- 진단의 performance.events / performance.passes에 실행·병합·숨김 보류 및 영역별 평균/최대 실행시간 기록. 사용자 브라우저에서 전체 기능/초기 렌더링/타이핑/스크롤 성능 검수 필요. 대규모 CSS 정리나 질감 교체는 회귀 방지를 위해 다음 단계로 보류.

## v0.2.44 / v0.2.32 · 2026-11-24 — 상단 빗금 및 카운터 테두리 재수정

- 상단 고정영역: 기존 배경이 네이티브 래퍼에 가려질 수 있는 방식을 폐기하고, 프로젝트 카운터와 같은 사이드바 기준으로 독립 사선 패턴 레이어를 표시. ChatGPT / 새 채팅 / Dot까지만 연한 회색 사선(1px / 10px, 9% 불투명도) 및 하단 경계 적용. 기존 고정·스크롤·버튼 배치 및 클릭은 그대로 유지.
- 네이티브 스크롤 경계, 상단 래퍼, Dot 행 하단 순으로 높이 판정. 안전 범위에 해당하지 않으면 패턴을 숨김. Clock 영역은 제외.
- 모든 프로젝트 카운터: CSS의 상태별 우선순위 보강, 가상 요소 제거, JS에서 실제 배지에 inline important 테두리/외곽선/그림자/배경 이미지 제거. Dot 자체와 키보드 포커스 가능한 기본 컨트롤은 변경하지 않음.
- 1~9 회색 원, 10개 이상 확인 시 액센트 원/흰색 9, 크기와 정렬 및 집계 로직 유지. 다른 UI와 기존 로딩 최적화는 유지.
- 검증: CSS 구조, JS 구문, 9개 경계·좌표 테스트 및 테두리 직접 적용 모의 단위 테스트, 공개·비공개 원본/기존 해시 대조. 실제 로그인 Chrome에서 적용 여부는 검수 대기. 미적용 시 진단의 fixedSidebarTop 및 projectCountBorders 확인.

## v0.2.43 / v0.2.31 · 2026-11-24 — 프로젝트 카운터 테두리 제거

- 모든 프로젝트 카운터에서 점선, 실선 테두리 및 외곽선 제거. 집계가 완료되지 않은 경우에도 동일한 원형 디자인 사용.
- 회색 원/차콜 숫자 및 10개 이상 확인 시 액센트색 원/흰색 9, 원 크기, Dot 중심축 정렬 유지. 미확정 집계 상태는 진단정보에 유지하며 실제 전체 채팅 수를 추정하지 않음.
- CSS만 v0.2.43으로 변경. JS v0.2.31 및 기타 디자인 유지. 소스와 배포 해시 검증, 실제 Chrome 표시 확인 대기.

## v0.2.42 / v0.2.31 · 2026-11-24 — 사이드바 스크롤바 숨김 및 전송 글자 미세 조정

- 좌측 사이드바 내부의 스크롤바 표시만 CSS로 숨김. overflow나 스크롤 이벤트는 변경하지 않으므로 마우스 휠·터치패드·키보드 스크롤 기능 유지. 우측 본문 스크롤바는 대상 제외.
- 전송한 프롬프트의 글자 크기를 12.25pt → 12.05pt(16.333px → 16.067px, -0.2pt)로 조정. 굵기 572, 색상, 말풍선 테두리, 작성 중인 입력창 및 답변은 유지.
- 기존 프로젝트 카운터/Dot 정렬, 상단 고정영역, 형광펜, 첨부 구분선 등 다른 규칙 및 로직 유지.
- 검증: 변경 범위 외 원본 동일성, JS 구문, 이전 SHA-256 대조 및 신규 배포 해시 확인. 실제 로그인 Chrome의 시각·스크롤 동작 검수는 대기.

## v0.2.41 / v0.2.30 · 2026-11-24 — 프로젝트 카운터 미표시 및 Dot 정렬 수정

- 프로젝트명 너비나 내부 overflow 때문에 Dot 중심축이 제목 영역 밖에 있으면 기존 코드가 배지를 생성하지 않던 조건 제거. 좁은 버튼과 독립적인 사이드바 표시 레이어에 배지를 배치.
- Dot의 실제 배지 중심·크기·색상을 참조하고, 스크롤 시 위치만 재계산. 원래 제목, 펼침/접힘, 메뉴 클릭 구조는 변경하지 않음.
- 1~9는 기존 회색 원, 10개 이상 확인 시 액센트색(#303438) 원에 흰색 9. 빈 목록 0, 부분 로딩 점선/미확정 ? 등 기존 집계 원칙 유지. 전체 수 메타데이터가 없으면 숨겨진 대화 수를 추정하지 않음.
- 프로젝트 제목과 채팅 목록이 형제 DOM인 구조의 집계 범위 보완. 다른 프로젝트나 최근 채팅 목록과 혼합하지 않도록 단일 프로젝트 그룹을 확인.
- 테스트용 Chromium에서 실제 95px 프로젝트 버튼의 overflow:hidden, Dot과 배지 중심축 298px 일치, 1/3/12개 사례, 스크롤 클리핑, 키보드 포커스, 정리 확인. 테스트에 사용한 세 패치의 SHA-256 동일성 및 전체 JS 구문, 배포 해시 검증. 실제 로그인 Chrome 검수는 대기.
- 전송 프롬프트 크기/굵기, 첨부 구분선, 기존 색상 및 다른 기능은 유지.

## v0.2.40 / v0.2.29 · 2026-11-24 — 전송 프롬프트 글자 미세 조정

- 전송된 사용자 메시지 본문만 15.667px → 16.333px(11.75pt → 12.25pt, +0.5pt), 글꼴 굵기 520 → 572(+10%) 적용.
- CSS의 최종 적용 토큰과 초기 표시 기본값, JS 인라인 보정 기본값을 일치시킴. 글꼴 굵기 값은 10% 증가이며 실제 시각적 두께의 증가율은 폰트 렌더링에 따라 달라질 수 있음.
- 작성 중인 입력창, 답변, 사이드바, 말풍선 색·테두리·라운드, 프로젝트 카운터, 상단 사선 패턴, 첨부파일 구분선 수정 및 기존 로딩 최적화 유지.
- 검증: 변경된 토큰·기본값·버전 외 CSS/JS 바이트 동일성, JS 구문, 기존 공개/비공개 원본 및 SHA-256 대조. 실제 로그인 Chrome에서 크기와 굵기 검수 필요.

## v0.2.39 / v0.2.28 · 2026-11-24 — 첨부파일 구분선 겹침 수정

- 파일 미리보기, 파일명, 카드 하단 및 인접 첨부 카드의 실제 표시 범위를 기준으로 구분선 위치를 계산. 썸네일의 하단만 기준으로 삼거나 입력 영역 안쪽으로 강제 보정하지 않음.
- 첨부 카드 전체와 입력 첫 줄 사이의 실제 빈 공간 중앙에 선 배치. 안전 여백이 확보되지 않으면 다음 레이아웃 갱신까지 표시하지 않음. 입력창 외곽선 두께 및 스크롤 오프셋 반영.
- 업로드 중인 카드와 파일 선택 직후 네이티브 자리표시자의 표시 영역도 감지. 카드/미리보기 크기 변경을 별도로 관찰해 구분선만 갱신하며, 첨부 삭제 시 제거. 원본 업로드 이벤트와 파일 데이터는 변경하지 않음.
- CSS v0.2.39, 상단 사선 패턴, 프로젝트 색상/카운터, 글꼴, RUN/DONE, Life Clock, 기존 로딩 최적화 유지.
- 검증: JS 구문, 9개 간격 경계 테스트, 좌표 보정 2개, 영역 판정 2개, 기존 배포 해시 및 공개·비공개 소스 동일성. 실제 로그인 Chrome의 PDF·이미지·다중 첨부 표시 검수 필요.

## v0.2.39 / v0.2.27 · 2026-11-24 — 상단 고정영역 사선 종이 패턴

- 선택한 사선 시안: ChatGPT 헤더, 새 채팅, Dot이 있는 상단 고정 영역에만 옅은 쿨그레이(#EDF0F1)와 135도 사선(1px / 10px 반복, 회색 6% 불투명도), 하단 1px 경계.
- 기존 네이티브 스크롤 뷰포트 또는 확인 가능한 상단 래퍼의 경계까지만 적용. 스크롤 고정 방식, 높이, 버튼, 클릭, DOM 구조는 변경하지 않음. 경계를 확인하지 못하거나 Clock 영역과 겹치면 적용하지 않음.
- 확정된 11개 조직 색상, 하위 채팅명, 카운터, 본문 격자, 팝업, 업로드 최적화와 기타 스크립트 유지.
- 검증: 이전 원본/배포 SHA-256 대조, CSS 구조, 전체 JS 구문 및 상단 경계 산술/가드 9건 확인. 실제 로그인 Chrome DOM 식별과 스크롤 시 표시 검수는 대기.

## v0.2.38 / v0.2.26 · 2026-11-24 — 조직 그룹별 형광펜 농도 재정렬

- 사용자 확정 색상표를 그대로 적용. 같은 계열에서 아래 순서대로 진한색 → 연한색을 배정.
- 사업·수주: BD팀 `#FFD36A` → 영업팀 `#FFE08A` → 제안팀 `#FFEDB3`.
- 전문 역량·실행: 디자인팀 `#8FE3CD` → 기술운영팀 `#AEEBDD` → 인재개발팀 `#CFF5EA`.
- 업무 지원: 경영관리실 `#AFCFF7` → 개인비서실 `#D7E9FF`.
- 대표실 `#F3B9CB`, 전략기획본부 `#CFC1EF`, CEO 경영철학과 판단 `#DDE0E2` 유지.
- CSS 형광펜 색상 토큰과 버전만 변경. 기존 마커 모양, 불투명도, 카운터, 팝업, 글꼴, 로딩 및 업로드 개선, JS v0.2.26 유지.
- 변경 대상 외 CSS 바이트 동일성 및 기존 SHA-256 대조 완료. 실제 Chrome의 색감 검수는 대기.

## v0.2.37 / v0.2.26 · 2026-11-24 — E-book 채팅 메뉴 정리

- 채팅 더보기/프로젝트 이동 등의 네이티브 액션 메뉴: 기존 쿨 페이퍼 배경 `#F5F6F6`, 차콜 잉크, 얇은 `#C5CDD0` 단일 테두리, 10px 모서리, 낮은 음영으로 통일.
- 메뉴를 감싸는 명시적 native-menu-root/popover 래퍼의 중복 테두리·배경·그림자 제거. 메뉴가 실제 역할을 가진 경우에 한정하며 위치·크기 계산과 메뉴 열기/닫기 동작은 바꾸지 않음.
- 메뉴 행의 6px 모서리, 호버/키보드 선택 시 기존 쿨그레이 강조 배경, 기존 삭제 경고색·비활성 표시·아이콘·단축키 유지.
- 일반 대화상자·리스트박스·툴팁·Jaroo 상태 메뉴는 변경 대상에서 제외. 프로젝트 카운터, 형광펜, 폰트 크기 및 업로드 최적화는 유지.
- CSS만 v0.2.37로 변경. JS v0.2.26은 그대로 유지.
- 로컬 Chromium 모의 메뉴 DOM에서 외부/내부 중복 테두리 제거, 단일 메뉴 테두리와 그림자, 선택 배경, 삭제 빨간색 보존, 일반 dialog/listbox 미변경 확인. 실제 로그인 Chrome의 DOM과 출력 검수는 대기.

## v0.2.36 / v0.2.26 · 2026-11-24 — 프로젝트 원형 카운터 한 자리 표시

- 전체 수 0~9개: 기존 Dot과 동일한 원 배경 및 글자색으로 실제 숫자 표시.
- 10개 이상이 확인되면: 원 크기와 위치를 유지하고 액센트색(`#303438` 기본값) 배경에 흰색 `9` 표시. 두 자리 숫자와 `9+` 표시는 사용하지 않음.
- 미완전 목록: 실제 확인한 수(최대 9)에 회색 점선 테두리로 하한을 구분하고, 수를 전혀 확인하지 못하면 `?` 표시. 확인된 채팅이 10개 이상이면 전체 수가 아직 미확정이어도 액센트 배경으로 표시. 9개까지만 확인된 상태를 초과로 추정하지 않음.
- 집계값·확정 여부·초과 여부는 진단정보에 보존. 기존 우측 정렬, Dot 자체, 네이티브 메뉴, 글꼴·색상·초기 스타일 및 업로드 최적화 유지.
- 사전 검증: JS 구문, CSS 구조, 0/9/10 경계 및 미확정 수 등 12개 집계·표시 테스트. 실제 로그인 Chrome 검수 필요.

## v0.2.35 / v0.2.25 · 2026-11-24 — 프로젝트 채팅 카운터 및 초기 표시 최적화

- 프로젝트별 원형 카운터: Dot의 실제 배지 색·크기·글꼴을 읽어 오른쪽 중심선을 일치시킴. 기존 메뉴 조작을 가리지 않도록 프로젝트 행 hover/focus 시 배지 숨김.
- 집계: 네이티브 프로젝트 영역의 고유 채팅 ID 중복 제거, 명시적 전체 수 메타데이터가 있으면 우선. 목록에 더 보기/로딩/접힘이 있으면 확인한 하한을 N+ 또는 ?로 표시. 완전하게 로드된 것으로 판단되는 그룹만 숫자 표시. 미확인 전체 수를 추정하지 않으며 API 호출, 강제 더 보기 클릭, 채팅 내용 수집, 저장은 없음. 실제 DOM 그룹 구조·완전성 검수 필요.
- 초기 표시: JS document-start, 기본 글꼴과 입력창 외곽선은 네이티브 CSS 선택자로 선적용. 사이드바/입력창/전송 메시지/헤더/시계의 갱신 분리, 편집 중 과거 대화 전체 재검사 제거, 4초 전체 재검사 대신 경량 감시와 20초 보완 검사.
- 업로드 구분선: 업로드 선택/붙여넣기/드롭 이벤트의 파일 존재, 로딩 카드·진행 표시·실제 확보된 미리보기 영역과 크기 변경을 감지. 완료된 이미지 높이 조건 없이 표시하고 첨부 제거 시 정리. 네이티브 업로드 이벤트·파일 내용·전송 동작 변경 없음.
- 확정 파스텔 팔레트, 본문 격자·종이 질감·지시문·Dot·RUN/DONE·Life Clock 및 다른 테마 유지. 실제 속도 개선량과 초기/업로드 표시 타이밍은 로그인 Chrome에서 검증 필요.
- 소스/배포 동일성 및 SHA-256 대조, JS 구문, CSS 구조, 카운트 상태 8건과 ID 추출 2건 단위 검증. 브라우저 실측은 미수행.

## v0.2.34 / v0.2.24 · 2026-11-24 — 상큼한 파스텔 그룹 색상 및 Dot 글꼴 통일

- 대표실 핑크 `#F3B9CB`, 전략기획본부 라벤더 `#CFC1EF` 유지.
- 영업팀 `#FFE08A` / BD팀 `#FFEBAD` / 제안팀 `#FFD68A`: 밝은 레몬 옐로 계열.
- 디자인팀 `#9FE8D3` / 기술운영팀 `#B5EFDE` / 인재개발팀 `#C9F4E7`: 같은 민트 계열의 밝기 차등.
- 경영관리실 `#B8D9FF` / 개인비서실 `#D0E6FF`: 맑은 스카이 블루. CEO 경영철학과 판단 `#DDE0E2`: 연회색.
- Dot: 실제 텍스트를 찾아 새 채팅의 글자색, 크기, 굵기, 글꼴을 일치시킴(기준 #292D30 / 16px / 650). 노란 형광펜은 새 채팅만 유지. Dot 아이콘·알림 숫자와 클릭 기능은 변경하지 않음.
- 기존 경계 그림자, Chat/Work, 글꼴·본문 격자·입력창·지시문·RUN/DONE·Life Clock과 다른 테마를 변경하지 않음.
- 공개/비공개 이전 소스 동일성·SHA-256, JS 구문, CSS 구조, Dot 텍스트 식별 단위 테스트 확인. 로그인 Chrome의 실제 DOM/렌더링 검수 대기.

## v0.2.33 / v0.2.23 · 2026-11-24 — 종이 경계와 조직별 형광펜

- 사이드바와 본문 경계: 첫 번째 시안의 은은한 심(seam) 효과. 얇은 우측 그림자와 안쪽 하이라이트만 추가하며 사이드바 폭·배치·88% 질감 완화 설정은 유지.
- 상단 Chat/Work: 기존 위치와 버튼 크기를 보존. 옅은 회색 바탕과 미세한 그림자, 선택된 탭은 기존 액센트 잉크/700 굵기, 비선택은 회색/400. 네이티브 선택 상태를 읽기만 하며 불명확하면 기존 표시를 유지.
- 프로젝트 이름에만 짧고 불규칙한 반투명 형광펜: 대표실 핑크, 전략기획본부 라벤더, 영업·BD·제안은 골드/살구 계열, 디자인 민트, 기술 블루, 인재 세이지 그린, 경영관리·개인비서는 피치 계열, CEO 경영철학은 회보라.
- 폴더 아이콘, 하위 채팅명, RUN/DONE, Life Clock, 본문 22px 격자, 지시문 영역, 새 채팅/Dot, 현재 제목과 프롬프트 서식 유지.
- 검증: 기존 공개/비공개 파일 일치, 기존 SHA-256 대조, JS 구문 컴파일, CSS 구조 검사, 선택 상태·조직 분류 단위 테스트 통과. 실제 로그인 Chrome의 DOM 및 시각/기능 검수는 대기.
- CSS v0.2.33 / JS v0.2.23, 기존 두 설치 항목을 업데이트. 다른 테마 및 보조 JS 변경 없음.

## v0.2.32 · Quiet sidebar + editorial instruction blocks (2026-11-24)
- Sidebar: option 3 selected. Original continuous sidebar, typography and role status preserved. The existing embedded paper SVG is now attenuated by an 88% cool-gray veil; no new panels, cards, decorative borders or shadows.
- Instruction/writing blocks (only when their dedicated DOM class/data markers match): transparent surfaces including immediate inner wrappers, 1px top/bottom rule in rgba(65,75,85,.25), no side borders, radius or shadow; padding 14px vertical / 10px horizontal, margin 16px vertical.
- Copy controls remain clickable and borderless with transparent background. No changes to font, body grid, user bubble, composer, RUN/DONE, Clock/Status/Mapper or other themes.
- CSS-only update: Tampermonkey JS remains v0.2.22.
- Validation limit: CSS structure, private/public identical blob and release SHA256 verified. The connected browser does not expose the signed-in DOM here; whether the native writing block uses targeted selectors and actual styling must be confirmed in Chrome. If no style change appears, inspect the block and refine the exact selector.

## What's changed
- Cool graphite e-paper palette: main `#EFF1F2`, sidebar `#E7EAEB`, panels `#F5F6F6`, body ink `#292D30`, accent `#303438`.
- Subtle 22px square notebook grid, preserving the existing embedded paper-grain image.
- '새 채팅' and 'Dot' labels now match project labels: 16px / weight 650.
- Current selected conversation heading: 16px → 24px and soft lime marker `#D8EA8B`, only on the active breadcrumb.
- **Sent** user prompts: 16.067px (12.05pt), weight 572, charcoal ink. Editable composer remains 16px.
- E-book Clock skin follows the cooler neutrals while preserving segmented digits, Life Clock and existing animations.

## Install / update in place
- [Stylus CSS v0.2.47](https://raw.githubusercontent.com/jangjaru/Jaroo-UI-Release/main/themes/ebook-ivory-mono/theme.user.css)
- [Tampermonkey JS v0.2.36](https://raw.githubusercontent.com/jangjaru/Jaroo-UI-Release/main/themes/ebook-ivory-mono/indicators.user.js)

Update the **existing** two extension entries rather than installing duplicates. In Stylus and Tampermonkey, run the built-in **Check for updates**, then reload ChatGPT with `Ctrl + Shift + R`.

Do not enable the older Dracula / Flat Neon visual themes simultaneously. Leave Clock v3.10.2, Status v6.8.2 and Mapper v1.3.6 enabled as before; the update does not edit those scripts.

## Validation and rollback
Use the ChatGPT page console:
```js
window.__jarooEbookIvoryMonoV1?.diagnostics?.()
```
Expected: JS `version: '0.2.36'`, `sentPromptTarget: '16.067px'`; a selected chat should produce `headerMarkers: 1` when its title is visible. CSS version is `0.2.47`. `firstPaintNav` reports the CSS first-paint rule; `opticalLeaves` and `projectWeightLeaves` count inline exceptions. `performance` gives scoped pass execution counts/average/peak times and scheduling stats. `fixedSidebarTop` reports the actual overlay height, visibility and computed pattern. `projectCountBorders` reports computed border/outline styles. `projectCounts` reports the one-character display, exact/partial/unknown state, overflow and confirmed count, `lastPassMs` reports the most recent scoped update durations (ms), not end-to-end page load time. `quickNavMarkers` reports the actual size, weight and color of New Chat/Dot labels. Diagnostics include `projectMarkers`, `sidebarSeams` and `workSwitcher`; live DOM matching still requires visual confirmation.

To roll back, use the extensions' version history or the previous Git commit of the two E-book files. This release is code-published and statically checked, but **the user's signed-in Chrome rendering and updates have not been verified in this chat**.

Existing private scripts, personal profiles, credentials, RUN/DONE controls, click handlers and Chrome browser chrome remain untouched.
