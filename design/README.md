# JAROO × AI  /  Design releases

자루는 생각이 많고, 아이는 하고 싶은 게 많다.

[스타일 가이드](https://studio-jaroo-doodle.montazons.chatgpt.site/) · 자산 2.1.0 · 2026-12-30

## 구성

- `manifest.json`은 기준 판본과 자산별 SHA-256을 기록한다.
- `consumers.json`은 ChatGPT와 Google Calendar의 적용 버전, 파일 경로, 배포 브랜치, 이전 커밋과 파일별 SHA-256을 기록한다. 이번 검증 범위는 두 서비스다.
- `v2.1.0/`의 typography.css와 surfaces.css를 차례로 불러온다. 한글 제목은 Paperlogy, 본문은 Pretendard Variable, 영문과 숫자는 IBM Plex Mono다. 각 서체 라이선스를 함께 보존한다.
- 일반 스크립트는 one-ink.js → ink.js → duo.js 순서로 사용한다. JDInk.svg(116, false)는 선화, JDInk.svg(116, true)는 채색이다. JarooDuo.draw(0, 1, 0, false)는 첫 번째 장면이다. SVG는 신뢰하는 원본만 사용한다.
- 브라우저 스크립트에는 필요한 렌더러와 도감을 내장한다. 외부에서 실행 코드를 가져오지 않는다. CSS는 IBM Plex Mono를 포함하고 한글 서체는 설치본 우선, 지정 커밋의 WOFF2 순서로 사용한다.

## 변경과 검증

1. 기존 버전 폴더는 그대로 두고 새 버전 폴더를 만든다. 호환성을 깨면 주 버전, 도안 추가는 부 버전, 호환 수정은 패치 버전을 높인다. 번호를 다른 도안에 재사용하지 않는다.
2. manifest.json과 검증 사례를 갱신하고 `node design/check.cjs`로 300쌍의 도안과 30장면을 검사한다. 자산 커밋을 먼저 고정한다.
3. 대상별 내장본과 글꼴 URL을 그 커밋으로 맞추고 메타데이터의 버전을 높인다. 서비스의 이름·네임스페이스·설정 키는 유지한다. consumers.json에 이전 커밋과 배포 파일의 새 해시를 기록한다.
4. 두 브랜치를 가져온 뒤 `git fetch origin main calendar-ebook-v0.1`과 `python3 design/verify.py`를 실행한다. 한 파일이라도 내용이 다르면 중단한다. 모의 화면 검사와 실제 설치 브라우저 확인은 별도로 진행한다.
5. 복원 시 해당 앱의 rollback 커밋에서 대상 파일들만 복원한다. 설정은 삭제하지 않는다. 새 배포로 되돌릴 경우 설치 관리자가 인식할 수 있게 버전을 올리고 등록부를 갱신한다.

새 버전은 대상별로 검증한 뒤 채택한다. 다른 운영 서비스에 자동으로 전파하지 않는다.
