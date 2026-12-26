# CatchHole 프론트엔드 화면 흐름 (Screen Flow)

## GH441 사용량 충전 미리보기

서버가 허용한 심사 계정(프론트 플래그 미설정/true) → 사용자 메뉴 → `/billing` → 2,900원·400만/4,900원·800만 캐치홀 토큰 선택 → 구매조건 확인·구매자 정보 → 이니시스 테스트 결제창 → 같은 경로로 복귀한다. 취소·오류·결과 미확인 상태만 안내하고 충전 성공은 표시하지 않는다. 서버는 기본 OFF·빈 허용 목록이며 프론트는 권한 확인만 기본 활성화한다. `VITE_PAYMENT_REVIEW_ENABLED=false`는 UI를 전부 끄는 선택 설정이다. `/dev/payment-review`는 개발 모드 전용이며 계정·서버 데이터 없이 같은 화면을 검토한다. [범위와 남은 준비](payment-review.md).

구매 전 안내는 모든 AI 기능 공통 사용, 실제 사용량에 따른 차감, 무료분 우선·유료분 만료순 사용, 결제일로부터 12개월 사용 및 만료 후 미사용 토큰 소멸, 미사용 전액·부분 사용 비례 환불, 서비스 종료 시 잔여분 자동 환불을 표시한다. 상단·메뉴·구매조건·버튼에 테스트/미리보기/초안 설명을 노출하지 않는다. 심사용 상품 카드·선택 요약·구매조건에는 결제 금액 2,900원/4,900원만 표시한다. 이벤트 문구·기간·이후 판매가·취소선·할인율은 심사본에 노출하지 않는다. 고객용 문구에서 개발 TODO를 나열하지 않으며, 확정 지급량과 실제 AI 사용량에 따른 차감을 표시한다. 모델명·내부 환산율은 노출하지 않고 기능·원고·누적 설정·대화 분량에 따른 차감량 변동을 안내한다. 공백 포함 5,000자 기준 예상 15~30/30~60회차를 카드와 선택 요약에 표시하고, 누적 설정·원고 길이에 따라 범위를 벗어날 수 있으며 다른 AI 기능과 공통 차감됨을 안내한다.


심사 계정은 충전 화면의 **거래내역**에서 `/billing/history`로 이동한다. 현재 사용할 수 있는 토큰과 이용 일시·항목별 확정 차감을 확인하고, 이전 내역은 **차감 내역 더 보기**로 조회한다. 서버 조회에 실패하면 다시 시도할 수 있다. 유료 충전 내역은 결제 데이터가 연결되는 시점에 제공한다(#450).

랜딩·공개 체험의 현재 승인 명세는 [GH244 화면 명세](landing-demo.md)를 따른다. 과거 시안 기록은 변경 이력으로 보존한다.
브랜드 표시는 승인된 유광 아크릴 심볼을 왼쪽에, 기존 CatchHole 워드마크를 오른쪽에 배치한 조합으로 통일합니다. 적용 파일·공유 카드·검증 범위는 [브랜드 적용 기준](./brand-assets.md)을 따르며, 기존 화면 이동과 인증 흐름은 변경하지 않습니다.

CatchHole 프론트엔드의 화면(라우트)과 주요 화면 상태 사이의 이동 흐름을 Mermaid로 정리한 문서입니다.
인증·원고 관리·회차 업로드의 MVP 기준은 `docs/data-requirements` 문서와 Pencil 화면을 함께 따릅니다.

### GH180 회차별 자동 반영과 복구

Pencil `gh180EpisodeAutoPolicy` 보드는 업로드 방식·미확정 경고·자동 반영·복구 흐름을 정리합니다. 실제 화면 검증 캡처는 [데스크톱](screens/gh180-upload-policy-desktop.png)과 [320px 모바일](screens/gh180-upload-policy-320.png)입니다.

`/episode-upload`는 선행 업로드 조건 없이 두 다회차 방식을 제공합니다. `upload-policy`의 미확정 후보 안내와 안내 조회 실패 자체는 업로드를 막지 않습니다. 새 분석 시작은 아래 GH369의 직접 검토·진행 중 분석 확인과 애매 후보 종료 동의를 따릅니다. 전체 원고는 공백 포함 250,000자까지이며 감지·최종 저장에서 확인합니다. 단일 회차는 자동 반영이 기본이고 모든 설정 직접 검토를 선택할 수 있습니다. 다회차는 선택지 없이 순차 분석·회차별 자동 저장을 사용합니다. 다회차 여러 파일은 번호를 찾지 못했거나 파일명과 본문의 번호가 다른 파일도 목록에 남겨 해당 행의 번호칸을 비워 두고, 모든 행의 번호가 유효해야 업로드할 수 있습니다(#414). 처음 표시할 때 인식된 행은 번호순, 번호가 빈 행은 그 뒤에 선택 순서대로 놓으며 파일과 번호의 연결은 원본 순번으로 유지합니다. 단일 회차는 같은 경우 번호칸 아래에 직접 입력 안내를 보여 주고, 다회차 단일 파일은 입력란이 없으므로 인식되는 표기 예시를 안내합니다.

자동 반영 안내는 업로드 화면의 Theme V2 토큰을 사용한 보조 정보 박스로 표시한다(2026-09-09). 내부 여백 16px, 왼쪽 안내 아이콘 16px, 아이콘과 본문 사이 10px, 문단 사이 6px, 박스 아래 12px를 유지한다. 제목과 본문은 모두 13px·줄 간격 1.65이며, 제목은 700 굵기와 `--ch-ink`, 본문은 `--ch-text-muted`, 배경과 테두리는 기존 `--ch-surface-soft`·`--ch-border`를 사용한다. 문구는 다음과 같다.

- **회차 순서대로 분석하고 설정을 자동 반영합니다**
- 앞 회차의 설정을 저장한 뒤 다음 회차를 분석합니다. 아직 확정하지 않은 제안도 참고합니다.
- 인물이나 내용이 불분명하거나 비교에 실패한 설정은 분석 후 직접 검토할 수 있습니다.

Pencil `gh180EpisodeAutoPolicy`는 선행 조건 없는 업로드와 단일 자동 반영 기본값을 함께 반영한다.

```mermaid
flowchart LR
  upload["업로드 방식 선택 · 미확정 후보 안내"] --> single["단일 회차 · 자동 반영 기본 / 전체 직접 검토 선택"]
  upload --> multi["다회차 · 순차 분석과 자동 반영"]
  single -->|"직접 검토"| review["설정 후보 검토"]
  single -->|"자동 반영"| ordered["한 회차 분석 → 명확한 설정 저장 → 다음 회차"]
  multi --> ordered
  ordered --> stopped["앞 회차 실패·저장 미완료 · 뒤 회차 재개 대기"]
  stopped -->|"중단된 회차부터 재개"| ordered
  ordered -->|"모든 회차 저장 완료"| done["분석 완료 · N개 확인 가능"]
  done -->|"원할 때 결과 보기"| pending["확인이 필요한 설정 검토 · 대기 후보 기본"]
  ordered -->|"원문·검토 변경"| invalid["새 분석 필요"]
  invalid --> manuscripts["원고 목록에서 확인"]
  invalid -->|"범위·사용량 확인 후 명시적 시작"| ordered
```

재개 응답은 같은 Job ID일 수 있으므로 캐시를 갱신하고 재조회합니다. 무효화된 실행은 자동 재분석하지 않습니다. 기존 일반 분석의 대기·재시도 동작은 유지합니다. 상세 계약은 [업로드 요구사항](data-requirements/upload.md#gh180-다회차-분석-방식)에 있습니다.

2026-09-13 리뷰 보완: 재시도로 교체된 이전 작업의 반복 조회를 멈춥니다. 새 분석은 현재 모든 회차의 상태를 확인한 뒤 허용하며 확인창 제출에도 같은 조건을 적용합니다. 원문 교체 후 단일 재분석은 직접 검토로 요청하여 확정 설정을 자동 변경하지 않습니다. 캐릭터 연결을 변경하면 해당 후보의 기존 직접 검토 완료 표시를 해제하여 새 대상의 비교·확인을 건너뛰지 않습니다. 연결 저장 실패 시에는 기존 검토와 입력을 유지합니다.

2026-09-11: 분석 목록도 앞 회차의 중단에 막힌 후행 대기를 진행 중으로 세지 않습니다. 변경 기록과 자동 저장까지 완료된 회차만 완료 수에 포함하며, 남은 설정 확인은 회차 분석 완료와 분리합니다. 자동 완료 후 캐릭터 검토와 ordered 세계관 수정·연결 모달/그룹 확정 영역에는 앞 회차 변경이 진행 중인 뒤 회차를 중단할 수 있다는 안내를 먼저 표시합니다. 안내만 추가한 상태로, **분석 중 수정 예약·분석 종료 후 자동 반영 기능은 미구현**입니다. 추가 확인 클릭이나 자동 재분석은 없습니다.

새 분석은 원래 실행의 뒤 회차만 선택하는 기능이 아니라 원본 업로드의 현재 보관 중인 전체 회차를 대상으로 합니다. 진행 중인 작업이나 이미 확정한 후반 이력 때문에 서버가 거절할 수 있으며, 오류 안내를 유지하고 기존 모드로 자동 전환하지 않습니다.

각 노드는 **한글 화면 이름 + 경로**로 표기합니다. 경로(`/works` 등)로 코드의 라우트(`src/app/App.tsx`)와 1:1 매칭됩니다.

아래 표의 경로와 각 다이어그램 밑의 딥링크는 `계획 URL`로 명시한 항목을 제외하면 배포 사이트 <https://catch-hole.vercel.app> 로 연결되는 **실제 클릭 가능한 링크**입니다. 단,
- **로그인 보호 화면**은 토큰이 없으면 `/login`으로 리다이렉트됩니다(먼저 로그인 필요).
- `<id>`가 들어간 딥링크는 실제 ID를 채워야 동작하므로 링크 대신 형식만 표기했습니다.
- 아직 구현되지 않은 목표 동선은 반드시 `계획` 또는 `계획 URL`로 표시하며 실제 딥링크로 취급하지 않습니다.

근거(화면 계약이나 구현이 바뀌면 함께 갱신):
- 인증 화면 계약 — [`data-requirements/auth.md`](data-requirements/auth.md)
- 원고 조회·관리 계약 — [`data-requirements/episode.md`](data-requirements/episode.md)
- 회차 업로드 계약 — [`data-requirements/upload.md`](data-requirements/upload.md)
- 라우트 정의 / 인증 게이트 — `src/app/App.tsx`
- 화면 간 전환 — 각 컴포넌트의 `navigate(...)` 호출
- 사이드바 네비게이션 — `src/app/components/catchhole/AppSidebar.tsx`

> **현재 관계도 노출 정책 (2026-10-30, 인물 관계도 우선 진입)**: 관계 화면은 기본 ON이다. `VITE_RELATIONSHIP_WORKSPACE_ENABLED`가 정확히 문자열 `false`인 빌드에서만 OFF이며 미설정·빈 문자열·그 외 값은 ON이다. 좌측 `관계도`의 일반 `nav=graph` 진입은 인물 관계도를 열며 종류 탭은 `인물 관계도 / 가계도` 순서다. 명시적 `relationMode=family`는 가계도·가족 관계 목록·후보·근거를 연다. 종류가 생략된 기존 가족 상세 상태와 이전 가족 링크의 작품·보기·페이지·후보·관계·원문 선택은 보존해 가족 화면으로 연다. 명시적 종류 선택은 남은 상세 상태보다 우선한다. OFF에서는 좌측 `그래프 뷰 · 업데이트 예정`과 작품 설정의 `관계도 · 업데이트 예정` 안내만 유지하고, `nav=graph` 및 이전 `nav=settingDB&tab=relations`/nav 없는 `tab=relations` 직접 주소는 관계 선택을 정리해 `nav=settingDB&tab=characters`로 replace하며 관계 API를 호출하지 않는다. 상시 관계 찾기 버튼은 없고 FAILED 안내의 `관계 정리 다시 시도`만 제공한다. 아래 과거 범위·날짜별 기록보다 이 정책이 우선한다. Backend 자동 후처리·API·DB와 서버 권한 검증은 유지한다. 운영의 기존 데이터는 2026-10-21에 별도 일회성 백필을 완료했으며 화면 진입·플래그 변경·머지가 백필을 실행하지 않는다. 2026-10-29 GH323에서는 `relationMode=people`에서 최신 또는 선택 회차까지 드러난 인물 관계와 근거를 제공한다. 관계 전용 필수 검토 큐는 없고 선택적 설명 정정·연결 삭제를 제공한다. 상세 계약은 `docs/episode-relationships.md`를 따른다.

> **2026-08 MVP 노출 범위 (과거 기록)**: 실제 동선은 작품 선택, 원고 목록과 읽기 전용 원문 보기, 설정 DB(캐릭터 DB·세계관 DB·설정집 목록·설정 검색), 분석 목록, 회차 업로드의 기존 설정 구축, 캐릭터·세계관 설정 후보 검토입니다. 캐릭터 후보는 같은 이름별 그룹으로 표시하고 `미상`은 마지막에 두며 그룹 안 모든 row를 세계관 검토처럼 세로로 이어서 보여줍니다. row별 설정 내용 수정·제외·단건 연결(2026-10-30 #211 이후 연결 뒤에도 현재 묶음·페이지·스크롤을 유지하고, 연결한 묶음 이동은 안내 버튼으로 선택)과 그룹 캐릭터 일괄 연결(2026-10-31 #211 후속 2차부터 이름 있는 묶음에만 두고, 체크한 설정만 연결하는 `선택 항목 연결`을 함께 제공)을 허용하되, 일반 수정에서는 캐릭터 이름을 바꾸지 않고 확정은 남은 대기 후보 전체를 한 요청으로 처리합니다(2026-10-31 #211 후속 3차부터 확정은 상세 하단의 고정 확정 영역에서 하며, 확정 가능/결정 필요 수와 `다음 미결정 항목`을 함께 보여 주고 다음 묶음이 남으면 `확정하고 다음`, 탭의 마지막 묶음이면 `모두 확정`입니다). 기존 캐릭터와 비교된 후보는 기존값·제안값·AI 판단을 함께 표시하고 `현재 설정 반영` 또는 `이력만 저장` 방식을 선택합니다. 비교 처리·기존 캐릭터 연결 대기 상태가 하나라도 있으면 그룹 확정을 잠그고 실패·재비교 필요 상태에는 retry를 제공합니다. 신규 등록 예정인 `UNRESOLVED` 그룹은 한 캐릭터로 함께 확정할 수 있으며, 서버가 같은 이름의 기존 캐릭터를 다시 찾으면 비교 후 재확정합니다. 연결된 레거시 `NOT_REQUIRED` 후보에는 `현재 설정 비교 시작`을 제공합니다. 설정 DB의 기본 진입 탭은 캐릭터 DB입니다. 캐릭터 상세의 현재값이 여러 Fact에서 합성된 경우 회차/설정집 리비전 출처 탭으로 기존 단건 원문 API를 lazy 조회합니다. `변화 이력`은 상세를 유지한 채 우측 이력 패널을 열며, 처음에는 빈 안내만 표시합니다. 현재 설정이나 종류 전체를 누르면 확정된 `CharacterFact` 이력을 즉시 복수 조회하고, 타임라인의 근거는 기존 원문 패널을 같은 우측 영역에 겹쳐 표시합니다. 가계도·가족 관계 목록과 검토는 플래그 ON의 `nav=graph`에서 제공합니다. 일반 관계도·충돌 분석 리포트·그래프 뷰·작품 전체 사건 타임라인은 업데이트 예정 범위입니다. `/chat`, `/loading`, `/report`, `/episode-validation-report` 직접 진입은 작품 선택으로 이동합니다. 아래의 후속 화면 다이어그램은 이후 범위 설계 참고용이며 현재 제공 기능을 뜻하지 않습니다.

> **값 검증 분기**: 캐릭터 row의 `valueValidation=INVALID`면 경고를 표시하고 그룹 확정과 비교 시작·재시도를 잠근다. `repairable=true`는 수정·제외, schema 해석 오류인 `false`는 제외만 허용한다. NUMBER/BOOLEAN 수정값은 모달에서 먼저 검증하고, 저장 후 서버가 내려준 새 `valueValidation=VALID`여야 비교·확정 동선으로 돌아간다.

> **사용자 용어**: 화면에서는 `설정 DB`를 `작품 설정`, `캐릭터 DB`를 `캐릭터 설정`, `세계관 DB`를 `세계관 설정`으로 표현한다. `settingDB` URL 키와 API·코드 식별자는 기존 호환을 위해 유지한다.

> **세계관 설정 진입**: 활성 상태의 탭을 다시 누르는 경우를 포함해 `세계관 설정` 탭을 클릭할 때마다 이전 목록의 `category`·`q`·`page`를 제거하고 종족·세력·장소·몬스터·마법·능력 체계·규칙·역사·중요 아이템·전체 분류 선택 화면을 먼저 표시한다. 분류 선택은 기존 목록 API의 `category` query를 사용하며, `category=ALL`은 API에 분류를 보내지 않는 전체 조회용 화면 값이다. 검색·상세 URL로 직접 진입하면 선택 화면을 건너뛴다.

> **GH-194 분류 카드**: 승인된 판타지 이미지 8장을 카드 위에, 제목·설명을 아래에 표시한다. `전체 보기`는 넓은 세계를 조망하는 A안을 사용한다. 데스크톱은 네 열, 1050px 이하에서는 두 열로 정리하며 320px에서도 두 열과 3:2 이미지 비율을 유지한다. 분류 선택 뒤에는 이름·설정 개수 중심의 대상 카드 목록을 표시하고 클릭할 때 상세 모달을 연다. 목록의 `분류 선택으로` 버튼으로 분류를 다시 고르며 검색·정렬은 유지한다. `/demo`도 자동 상세 선택을 제거하고 같은 목록·모달을 사용한다.

### GH369 다음 회차 분석 전 검토 확인

새 회차 설정 추출을 시작할 때는 아래 흐름을 우선한다. 업로드 저장 전, 저장된 묶음의 생성 재요청, 무효화된 묶음의 새 순차 분석, 원고 목록의 단건 재분석에 같은 확인창을 사용한다. 이전 회차의 직접 검토가 필요한 후보는 반영·제외를 마쳐야 한다. 정상 비교를 마친 자동 분석의 애매한 캐릭터·세계관 후보만 명시적인 계속 선택으로 종료한다. 관계 HOLD는 관계도에 표시하지 않고 다음 회차 관계 분석의 참고로 유지한다.

```mermaid
flowchart LR
  start["업로드·새 순차 분석·단건 재분석"] --> check["대상 회차 번호로 시작 조건 확인"]
  check -->|"앞 회차 분석 중"| wait["완료 후 검토 안내 · 계속 없음"]
  check -->|"직접 검토 후보 남음"| manual["반영·제외 완료 안내 · 계속 없음"]
  check -->|"애매한 설정 후보 남음"| warning["설정 후보 종료 수 · 정확도 영향 · 관계 HOLD 유지 안내"]
  check -->|"관계 HOLD만 남음"| createNoConsent["확인창·종료 동의 없이 생성 · 관계 HOLD 유지"]
  wait -->|"이전 분석 결과 확인"| list["확인창 모두 닫기 → 같은 작품 분석 목록"]
  manual -->|"이전 분석 결과 확인"| list
  warning -->|"이전 분석 결과 확인"| list
  warning -->|"취소"| stay["입력·기존 후보 유지"]
  warning -->|"설정 후보 종료 후 계속 분석"| create["동의한 revision으로 생성 · 원래 근거 보존"]
  check -->|"조건 없음"| createNoConsent
  createNoConsent -->|"상태 변경 409"| check
  createNoConsent -->|"성공"| progress
  create -->|"상태 변경 409"| check
  create -->|"성공"| progress["분석 진행 · Job ID URL 보존"]
```

- 직접 검토 안내는 자동 분석 뒤 사용자가 수정한 후보도 포함할 수 있으므로 이전 회차의 선택 모드를 프론트에서 추정하지 않는다. 이전 분석 중이면 아직 후보가 생기지 않아도 먼저 기다린다. 기술 실패·처리 중 후보를 정상적인 애매함으로 보고 종료하지 않는다.
- 설정 후보 경고는 `확정되지 않은 후보가 있습니다. 확인하지 않고 다음 회차를 분석하면 정확도가 낮아질 수 있습니다.`와 캐릭터·세계관 개수, 설정 후보만 종료 뒤 목록·이후 참고에서 제외됨과 근거·기록 보존을 표시한다. 관계 HOLD가 함께 있으면 관계도에 표시되지 않고 다음 분석에 참고됨을 덧붙인다. 관계 HOLD만 있으면 확인창 없이 진행하며 종료 동의 필드를 보내지 않는다. 기존 Theme V2 확인창과 의미 토큰을 재사용한다.
- `취소`·확인 실패·화면 이탈은 계속 선택이 아니다. 업로드 전 취소는 저장하지 않는다. 저장 뒤 상태 변경으로 취소하면 같은 batch와 반영 방식을 URL에 보존하고 새로고침 뒤 목록 조회를 기다려 같은 원고에서 재시도한다. 동의 자체는 URL·브라우저 저장소에 남기지 않는다.
- 원고 목록 재분석에서 `이전 분석 결과 확인`을 선택하면 gate와 원래 재분석 확인창을 함께 닫는다. 분석 목록 위에 이전 확인창이 다시 열리지 않으며 새 분석 요청도 보내지 않는다.
- 종료 기록은 검토의 `검토 종료` 필터 또는 `검토 종료 기록 보기`에서 읽는다. 기본 집계가 0개여도 명시적으로 조회한 CLOSED 묶음을 표시하고, 기존 `?candidate=...` 공유 링크도 CLOSED 조회로 실제 묶음을 연다. `다음 분석 시작으로 검토 종료`와 원래 내용·근거를 보여 주되 수정·반영·제외 액션은 없다.
- 같은 Job의 실패 재개와 이미 승인한 다회차 묶음의 내부 회차 진행은 이 확인창을 반복하지 않는다. 신규 회차 검수의 접수·내부 추출은 별도 경계이며 사용자가 `기존 설정 구축으로 분석 시작`을 선택한 fallback에만 적용한다.

상세 API·동의 계약은 [분석 시작 확인](analysis-review-gate.md), 인증·접근 경계는 [보호 화면 계약](data-requirements/auth.md#다음-회차-분석-전-검토-확인-gh369)을 따른다.

## Pencil Workflow Boards

### 모바일 조작 방식 (2026-09-06)

- 768px 이하에서 대시보드의 다섯 설정 탭은 `작품 설정` 선택 메뉴로 바뀐다. 선택 시 기존 `tab` 전환 함수를 사용하며, 세계관 진입은 분류 선택 화면부터 시작한다. 세계관 목록의 `분류 선택으로` 버튼으로 이미지 분류 선택 화면에 돌아간다. 목록 안의 분류 선택 메뉴는 제공하지 않는다.
- 캐릭터·세계관 후보의 검토 필터와 설정 검색의 유형·시점 필터는 같은 값·URL·페이지 초기화 처리를 사용하는 native select로 제공한다. 넓은 화면으로 돌아가면 현재 선택값이 버튼 그룹에 그대로 표시된다.
- 저장·확정·회차 업로드는 직접 노출한다. 원고 목록의 모바일 카드와 사이드바 서랍을 유지하고, 업로드 단계는 번호 아래에 이름을 배치한다.
- 캐릭터 상세는 실제 header 높이를 제외한 본문을 스크롤한다. 세계관 상세는 모달 헤더를 유지하며 본문을 스크롤하고, 직접 입력은 한 열 폼과 하단 저장·취소 영역을 사용한다. 320×568 화면에서도 마지막 입력과 저장 액션에 접근할 수 있어야 한다.
- `/landing`의 8단계 미리보기는 520px 이하에서 4열×2행 단계 선택과 단일 열 제품 장면으로 표시한다. `/demo`는 작은 헤더에서도 전체 로고와 한 줄 나가기 버튼을 유지한다. 높이가 500px 이하이면 안내문 높이를 화면의 40%로 제한해 스크롤한다. 체험 진입·새 화면·재체험은 맨 위에서 시작하며, 강조 버튼으로 자동 스크롤하거나 포커스를 보내지 않는다. 안내 변경과 가로·세로 전환도 사용자가 읽는 위치를 강제로 바꾸지 않는다. 사용자가 직접 수정 폼을 열었을 때만 입력창에 스크롤 없는 포커스를 준다.

브라우저 검토 캡처는 Pencil `mobileUx20260906` 보드와 `docs/screens/mobile-ux-20260906/`에서 확인한다. 실제 기기의 키보드·Safari 확인은 별도 범위다.

Pencil은 아래 보드에서 실제 화면과 전환 설명을 함께 보여줍니다. 흐름이 달라질 때는 이 문서의 Mermaid를 먼저 갱신하고, 보드와 PNG를 동기화합니다.

| Workflow | Pencil Board ID | PNG |
| --- | --- | --- |
| WF-01 / 인증·작품 진입 | `q7BIt` | [WF-01.png](workflows/WF-01.png) |
| WF-02 / 작품·대시보드 | `xuHzb` | [WF-02.png](workflows/WF-02.png) |
| WF-03 / 원고 관리·원문·분석 | `XqFyi` | [WF-03.png](workflows/WF-03.png) |
| WF-04 / 회차 업로드 | `RLw7i` | [WF-04.png](workflows/WF-04.png) |
| WF-05 / 검토·리포트 | `i7MrrQ` | [WF-05.png](workflows/WF-05.png) |
| WF-06 / 인터랙티브 데모 | `BE15b` | [WF-06.png](workflows/WF-06.png) |

## 화면 한눈에 보기

| 화면 이름 | 경로 (클릭 시 이동) | 무슨 화면인가 |
| --- | --- | --- |
| 랜딩 | [`/landing`](https://catch-hole.vercel.app/landing) | 로그인 없는 공개 데모를 주 CTA로 안내하는 Theme V2 페이지. 영상 Hero(데스크톱 스크롤 진행·모바일 일반 재생) → 네 장면 실제 제품 소개 → 원고·분석 결과의 AI 학습 미사용 안내(`#manuscript-protection`)와 `/privacy` 링크 → 핵심 기능 3항목 요약 → 주요 서비스 카탈로그 → 제작자 이야기 → 마지막 시작 안내 순서로 표시한다. 모바일에서도 로그인 진입점을 유지한다. |
| 로그인 / 회원가입 | [`/login`](https://catch-hole.vercel.app/login) · [`/signup`](https://catch-hole.vercel.app/signup) | Theme V2 흰색 라우트 모달로 제공하는 서버 정책에 따른 이메일 또는 휴대폰 인증, 이메일·비밀번호 가입, 현재 게시 법률 문서 확인과 만 14세 이상 확인 |
| 약관·방침 개정 안내 | `/notices/2026-12-26` | 공개 공고에서 개정 전 문서 3·4와 개정 후 고정 원문 연결. 2027년 1월 26일 00:00 KST 시행 |
| 이용약관 / 개인정보처리방침 | [`/terms`](https://catch-hole.vercel.app/terms) · [`/privacy`](https://catch-hole.vercel.app/privacy) | Backend의 현재 `PUBLISHED` Markdown 원문·버전·시행일을 표시하는 공개 Theme V2 전체 화면 |
| **인터랙티브 데모** | [`/demo`](https://catch-hole.vercel.app/demo) | Backend·AI 없이 10문단 fixture 단일 시나리오를 따라 하며 후보 확정·수정·제외, 5명 캐릭터 상세·변화 이력·근거, 세계관 설정 근거까지 직접 확인하는 공개 화면 |
| 작품 선택 | [`/works`](https://catch-hole.vercel.app/works) | Theme V2 파일럿으로 작업할 작품을 고르는 진입점 |
| 사용자 메뉴 / 회원 탈퇴 | 별도 경로 없음 | 보호 화면 상단에서 필명·이메일, 로그아웃, 구분된 회원 탈퇴 진입점을 제공하고 현재 비밀번호·고정 문구 확인 모달을 표시 |
| 대시보드 | [`/dashboard`](https://catch-hole.vercel.app/dashboard) | 작품 설정·분석 목록·원고 허브. 관계도는 기본 제공하며 명시적 OFF에서만 숨김 |
| **캐릭터 DB 조회** | [`/dashboard?nav=settingDB&tab=characters`](https://catch-hole.vercel.app/dashboard?nav=settingDB&tab=characters) | Theme V2 카드 목록에서 현재 설정 상세·변화 이력·원문 근거를 이어서 조회 |
| **세계관 DB 조회** | [`/dashboard?nav=settingDB&tab=worldsettings`](https://catch-hole.vercel.app/dashboard?nav=settingDB&tab=worldsettings) | 이미지 분류 선택·대상 카드 목록·상세 모달에서 확정 설정과 원문 근거를 조회 |
| **분석 목록** | [`/dashboard?nav=analyses`](https://catch-hole.vercel.app/dashboard?nav=analyses) | Theme V2 파일럿으로 함께 올린 회차의 분석·실패·설정 후보 검토 상태를 업로드 묶음별로 확인. 신규 회차 검수는 검토를 마쳐 설정 추출이 시작된 뒤에만 설정 추출 카드로 나온다 |
| **오류 리포트 목록** | [`/dashboard?nav=reports`](https://catch-hole.vercel.app/dashboard?nav=reports) | 신규 회차 검수의 오류 검사·검토 단계를 회차별로 확인하고 오류 리포트를 연다 |
| **관계도 (기본 ON)** | [`/dashboard?nav=graph`](https://catch-hole.vercel.app/dashboard?nav=graph) | 기본은 회차별 인물 관계도. 오른쪽 가계도 탭 또는 `relationMode=family`로 가족 관계 그림·목록·후보·근거 조회. 이전 가족 상세 링크는 호환한다. 명시적 OFF에서는 업데이트 예정 안내를 유지하고 직접 주소는 캐릭터 설정으로 replace |
| 회차 원문 보기 | [`/editor`](https://catch-hole.vercel.app/editor) | 선택한 회차 원본을 읽기 전용으로 확인 |
| AI 챗봇 | [`/chat`](https://catch-hole.vercel.app/chat) | 설정 관련 질의응답 챗봇 |
| 분석 진행 | [`/episode-upload`](https://catch-hole.vercel.app/episode-upload) 내부 `processing` 단계 | Theme V2 상태 카드로 회차별 처리 단계·실패·완료를 추적하고 사용자가 결과로 이동 |
| 충돌·모순 리포트 | [`/report`](https://catch-hole.vercel.app/report) | 분석 결과(충돌/모순) 리포트 |
| 회차 업로드 | [`/episode-upload`](https://catch-hole.vercel.app/episode-upload) | Theme V2 방식 선택·입력·선택적 분리 확인·분석 추적 플로우 |
| **설정 후보 검토** | [`/setting-review`](https://catch-hole.vercel.app/setting-review) | 캐릭터·세계관 후보와 수정·연결 모달에 Theme V2를 적용하고 현재값 비교 제안 또는 이력 저장 방식으로 확정 |
| **회차 검사 결과** | [`/episode-validation-report`](https://catch-hole.vercel.app/episode-validation-report) | 새로 올린 회차가 **기존 설정과 충돌·모순**되는지 검사한 결과 |

## 범례 (Legend)

```mermaid
flowchart LR
  pub["공개 라우트"]:::public
  priv["인증 보호 라우트"]:::private
  modal["모달 / 화면 내부 상태"]:::modal
  decision{"분기 / 조건"}:::decision

  classDef public fill:#1A1A22,stroke:#00C896,stroke-width:1.5px,color:#F0F0F5;
  classDef private fill:#1A1A22,stroke:#7C5CFC,stroke-width:1.5px,color:#F0F0F5;
  classDef modal fill:#0F0F13,stroke:#9090A8,stroke-dasharray:4 3,color:#F0F0F5;
  classDef decision fill:#0F0F13,stroke:#F4A261,color:#F0F0F5;
```

---

## 1. 전체 라우트 맵

진입점에서 인증 토큰 유무로 갈라지고, 보호 라우트는 모두 `PrivateRoute` 게이트를 통과해야 합니다.

```mermaid
flowchart TD
  entry(["앱 진입 /"]) --> root{"로그인 되어 있나?<br/>(accessToken)"}
  root -- "아니오" --> landing
  root -- "예" --> works

  subgraph PUBLIC["공개 (로그인 불필요)"]
    direction TB
    landing["랜딩 페이지<br/>/landing"]
    login["로그인 라우트 모달<br/>/login"]
    signup["회원가입 라우트 모달<br/>/signup"]
    demo["인터랙티브 데모<br/>/demo"]
  end

  landing -- "모달 열기" --> login
  landing -- "모달 열기" --> signup
  landing -- "주 CTA · 로그인 없이 체험" --> demo
  demo -- "체험 나가기" --> landing
  demo -- "체험 완료 후 시작" --> signup
  login <-->|"현재 항목 대체"| signup
  login -- "닫기 · Esc · 뒤로" --> landing
  signup -- "닫기 · Esc · 뒤로" --> landing

  login -- "로그인 성공" --> gate
  signup -- "가입 = 자동 로그인" --> gate

  gate{{"로그인 안 되어 있으면<br/>로그인 화면으로 보냄<br/>(PrivateRoute)"}}:::decision

  subgraph PRIVATE["로그인 후 (보호 화면)"]
    direction TB
    works["작품 선택<br/>/works"]
    dashboard["대시보드<br/>/dashboard"]
    editor["회차 원문 보기<br/>/editor"]
    chat["AI 챗봇<br/>/chat"]
    loading["분석 진행<br/>/loading"]
    report["충돌·모순 리포트<br/>/report"]
    upload["회차 업로드<br/>/episode-upload"]
    review["설정 후보 검토<br/>/setting-review"]
    valreport["회차 검사 결과<br/>/episode-validation-report"]
  end

  gate --> works

  classDef public fill:#1A1A22,stroke:#00C896,stroke-width:1.5px,color:#F0F0F5;
  classDef private fill:#1A1A22,stroke:#7C5CFC,stroke-width:1.5px,color:#F0F0F5;
  classDef decision fill:#0F0F13,stroke:#F4A261,color:#F0F0F5;

  class landing,login,signup,demo public;
  class works,dashboard,editor,chat,loading,report,upload,review,valreport private;
```

---

### 1.1 공개 인터랙티브 데모 흐름

`/demo`의 10문단 원고·분석·후보 데이터는 고정 fixture이며, 상태는 React 메모리에만 둡니다. GH215에서 캐릭터 후보는 배포 화면의 `CandidateDetail`에 로컬 데이터를 주입하고, 세계관 후보는 같은 사진 제목·최종 내용·근거 펼치기 컴포넌트를 재사용합니다. 새로운 세계관 설정에는 빈 기존값 패널을 두지 않습니다. 세계관의 `수정`은 같은 카드 안의 최종 내용 편집을 열며, 내용이 비어 있지 않으면 원문대로 유지하거나 다듬어서 검토 완료할 수 있습니다. 지원하지 않는 대상·범위·반영 방식 입력을 데모에 보여주지 않습니다. 캐릭터 직업 변경 예시에서는 이력 저장을 선택하면 현재값이 바뀌지 않는다는 차이를 보여주고 현재 반영으로 되돌린 뒤 다음 체험으로 진행합니다. 결과 탐색은 데모 전용 화면을 복제하지 않고 배포 화면의 `CharacterDatabase`, `CharacterTimelineModal`, `WorldSettingDatabase`에 fixture를 주입합니다. 코치마크는 화면 전체를 회색으로 덮지 않고 한 번에 하나의 실제 서비스 행동을 안내하며, 타깃 바깥 윤곽선은 글자를 가리지 않고 코치마크 아래의 실제 클릭도 막지 않습니다. 현재 안내와 무관한 캐릭터·근거·이력을 열어도 안내 문구와 완료 상태는 바뀌지 않습니다. 에단 렌 상세에서는 현재 직업의 6화 근거를 확인한 뒤 변화 이력을 열고, 현재 설정의 `직업`을 선택해 실제 타임라인에서 1화와 6화 원문을 조회합니다. 이어 실제 세계관 설정 DB의 수정값과 6화 근거를 확인하도록 안내합니다. 결과 탐색에서는 근거 확인 여부와 무관하게 `체험 마치기`를 제공합니다. 안내된 세계관 원문을 한 번 확인하면 「체험을 모두 마쳤어요」와 자유 탐색 안내를 유지하고 추가 강조는 종료합니다. 상세를 닫거나 다른 대상을 열어도 완료 안내는 유지되며, 완료 화면으로의 이동은 사용자 버튼으로만 수행합니다.

```mermaid
flowchart LR
  landing["랜딩<br/>/landing"]:::public -->|"로그인 없이 체험"| manuscript["가상 원고 확인<br/>AI 분석 시작"]:::public
  manuscript --> analysis["fixture 분석 시뮬레이션<br/>자동 진행"]:::modal
  analysis --> character["캐릭터 후보<br/>모두 확정"]:::public
  character --> world["세계관 후보<br/>인라인 최종 내용 검토 → 모두 확정"]:::public
  world --> unsupported["근거 부족 후보<br/>제외"]:::public
  unsupported --> characterDb["캐릭터 설정 DB<br/>에단 렌 카드 선택"]:::public
  characterDb --> characterDetail["캐릭터 상세<br/>직업 설정 선택"]:::modal
  characterDetail --> characterEvidence["6화 원문 근거 확인"]:::public
  characterEvidence --> characterTimeline["실제 캐릭터 변화 이력<br/>현재 설정에서 직업 선택"]:::modal
  characterTimeline --> timelineEvidence["6화 직업 이력<br/>원문 근거 확인"]:::public
  timelineEvidence -->|"세계관 설정 탭"| worldDb["세계관 설정 DB<br/>거꾸로숲 대상·설정 확인"]:::public
  worldDb --> worldEvidence["귀환문의 조건<br/>6화 원문 근거 펼치기"]:::public
  worldEvidence --> freeExplore["안내 완료 · 자유 탐색<br/>완료 안내 유지"]:::public
  characterDb -->|"체험 마치기"| complete["이미지 기반 체험 완료<br/>회원가입 · 재체험 CTA"]:::public
  worldDb -->|"체험 마치기"| complete
  freeExplore -->|"체험 마치기"| complete
  complete -->|"다시 체험하기"| manuscript
  complete -->|"내 작품으로 시작하기"| signup["회원가입<br/>/signup"]:::public
  signup -. "X 닫기" .-> landing
  manuscript -. "체험 나가기" .-> landing

  classDef public fill:#1A1A22,stroke:#00C896,stroke-width:1.5px,color:#F0F0F5;
  classDef modal fill:#0F0F13,stroke:#9090A8,stroke-dasharray:4 3,color:#F0F0F5;
```

> 직접 URL 진입과 모바일·키보드 조작을 지원합니다. 실제 Backend/LLM 요청과 브라우저 저장은 없고, 새로고침하면 원고 확인부터 다시 시작합니다. 캐릭터와 세계관 결과 화면은 실제 배포 컴포넌트를 사용하며 fixture 주입 경계에서만 API를 비활성화합니다. 완료 후 `/signup`은 데모 히스토리를 대체하므로 X를 누르면 `/landing`으로 돌아갑니다. 모든 전환 애니메이션은 `prefers-reduced-motion`에서 정적으로 바뀝니다.

---

## 2. 인증 흐름 (Auth)

```mermaid
flowchart TD
  landing["랜딩 페이지<br/>/landing"]:::public
  landing -- "로그인" --> login
  landing -- "회원가입" --> signup
  landing -. "개정 안내" .-> legalNotice["개정 공고<br/>/notices/2026-12-26"]:::public
  signup -. "새 창에서 보기" .-> legalNotice
  legalPage -. "개정 안내" .-> legalNotice
  works -. "회원 메뉴" .-> legalNotice
  works -. "공고 기간 중 미확인 회원" .-> noticeDialog["개정 안내 팝업<br/>확인은 브라우저·회원별 저장"]:::modal
  noticeDialog -. "공고 전문" .-> legalNotice
  noticeDialog -. "확인 또는 시행 시각 도달" .-> works
  landing -. "Footer 법률 문서" .-> legalPage["이용약관 / 개인정보처리방침<br/>/terms · /privacy"]:::public
  landing -. "원고 학습 미사용 안내 · /privacy" .-> legalPage

  login["로그인 라우트 모달<br/>/login"]:::public
  signup["회원가입 라우트 모달<br/>/signup"]:::public

  landing -- "로그인 선택<br/>(history push)" --> login
  landing -- "회원가입 선택<br/>(history push)" --> signup
  login -- "닫기 · 배경 · Esc · 뒤로" --> landing
  signup -- "닫기 · 배경 · Esc · 뒤로" --> landing

  login -- "회원가입 링크<br/>(history replace)" --> signup
  signup -- "로그인 링크<br/>(history replace)" --> login
  signup -. "현재 게시본 조회" .-> legalDocs{"이용약관·개인정보처리방침<br/>모두 PUBLISHED인가?"}:::decision
  legalDocs -- "아니오: 가입 잠금·재시도" --> signup

  login -- "이메일·비밀번호 제출" --> loginReq{"로그인 결과"}:::decision
  loginReq -- "성공" --> ok["로그인 토큰 저장"]:::private
  loginReq -- "입력·인증·네트워크 오류" --> login
  loginReq -. "제출 중: 입력·중복 요청 잠금" .-> login

  signup -- "가입 인증 정책 조회" --> policy{"정책 조회 결과"}:::decision
  policy -- "오류·로딩: 가입 잠금·재시도" --> signup
  policy -- "EMAIL: 이메일 입력<br/>PHONE: 휴대폰 번호 입력" --> sendCode{"인증번호 발송 결과"}:::decision
  sendCode -- "중복 번호·한도·서비스 장애" --> signup
  sendCode -- "성공: 5분 타이머·60초 재전송" --> otp["6자리 인증번호 입력<br/>EMAIL: 스팸함 확인 안내 상자"]:::public
  otp -- "60초 뒤 재전송<br/>이전 번호 폐기" --> sendCode
  otp -- "인증번호 확인" --> confirmCode{"인증 결과"}:::decision
  confirmCode -- "오입력: 입력·타이머 유지" --> otp
  confirmCode -- "5회 초과·만료: 새 발송 필요" --> signup
  confirmCode -- "성공: 10분 가입 토큰<br/>메모리에만 보관" --> verified["이메일 또는 휴대폰 인증 완료"]:::public
  verified -- "인증 대상 수정<br/>토큰·진행 상태·늦은 응답 폐기" --> signup
  verified --> agree{"현재 문서 동의·확인과<br/>만 14세 이상 확인을 마쳤나?"}:::decision
  agree -- "아니오: 가입 버튼 비활성" --> signup
  agree -- "예: 문서 ID와 함께 제출" --> signupReq{"회원가입 결과"}:::decision
  signupReq -- "성공 = 자동 로그인" --> ok
  signupReq -- "게시본 교체 409<br/>법률 체크 해제·최신본 재조회" --> signup
  signupReq -- "게시본 사용 불가 503<br/>법률 체크 해제·재조회 성공까지 가입 잠금" --> signup
  signupReq -- "입력·중복·네트워크 오류" --> signup
  signupReq -. "제출 중: 입력·중복 요청 잠금" .-> signup

  login -. "약관/개인정보 보기" .-> terms["약관·개인정보 모달<br/>이용약관 / 개인정보 탭"]:::modal
  signup -. "약관/개인정보 보기" .-> terms
  terms -. "닫기 · Esc · 뒤로" .-> login
  terms -. "닫기 · Esc · 뒤로" .-> signup

  ok --> works["작품 선택<br/>/works"]:::private
  works -- "상단 아바타" --> userMenu["사용자 메뉴<br/>필명 · 이메일 · 액션"]:::modal
  userMenu -- "로그아웃" --> landing
  userMenu -- "회원 탈퇴" --> withdrawal["회원 탈퇴 확인 모달<br/>현재 비밀번호 · ‘회원 탈퇴’"]:::modal
  withdrawal -- "취소 · Esc · 배경" --> works
  withdrawal -- "두 입력 검증 완료" --> withdrawalReq{"DELETE /api/v1/members/me<br/>요청 결과"}:::decision
  withdrawalReq -- "비밀번호·검증·네트워크 오류<br/>입력과 세션 유지" --> withdrawal
  withdrawalReq -- "202 Accepted" --> sessionEnd["refresh 무효화<br/>token · Query/Mutation 캐시 삭제"]:::modal
  sessionEnd -->|"history replace · 1회 안내"| landing

  classDef public fill:#1A1A22,stroke:#00C896,stroke-width:1.5px,color:#F0F0F5;
  classDef private fill:#1A1A22,stroke:#7C5CFC,stroke-width:1.5px,color:#F0F0F5;
  classDef modal fill:#0F0F13,stroke:#9090A8,stroke-dasharray:4 3,color:#F0F0F5;
  classDef decision fill:#0F0F13,stroke:#F4A261,color:#F0F0F5;
```

> `/login`과 `/signup`은 독립된 전체 화면 대신 랜딩을 배경으로 유지하는 라우트 모달입니다. 데스크톱은 중앙 모달, 모바일은 전체 화면으로 표시합니다. 랜딩에서 연 모달은 브라우저 뒤로가기로 닫고, 직접 진입·보호 라우트 리다이렉트로 열린 모달은 닫을 때 `/landing`으로 대체 이동합니다. 인증 성공은 `/works`, 로그아웃은 `/landing`으로 현재 히스토리 항목을 대체합니다.
>
> 회원 탈퇴는 별도 계정 관리 라우트 없이 모든 보호 화면의 사용자 메뉴에서 시작합니다. `202 Accepted` 전에 오류가 나면 모달과 입력값·세션을 유지하고, 접수된 경우에만 로컬 인증 상태와 캐시를 제거한 뒤 `/landing`으로 대체 이동합니다. 랜딩의 접수 안내는 history state를 즉시 소비해 새로고침·뒤로가기에서 반복하지 않습니다. 복구·삭제 진행 상태 조회는 현재 범위가 아닙니다.
>
> 회원가입은 `signup-policy`가 반환한 인증 방식과 이메일·비밀번호를 사용합니다. 기본 EMAIL 정책은 이메일 소유 인증만 요구하고 전화번호 입력을 숨깁니다. PHONE 정책은 기존 SOLAPI 휴대폰 인증을 유지합니다. 정책 조회 실패 시 가입을 막고 재시도를 제공합니다. Backend 현재 게시 이용약관·개인정보처리방침을 한 체크박스로 동의·확인하고 만 14세 이상을 별도로 확인합니다. 법률 문서 ID의 현재 게시본 여부와 인증 토큰의 대상을 Backend가 검증한 뒤 자동 로그인합니다. 이메일·전화번호별 sessionStorage에는 `verificationId`, 인증 대상, 만료·재전송 시각만 저장하고 인증번호·비밀번호·가입 토큰은 메모리에만 둡니다. 발송/확인 중 주소 변경은 기존 흐름과 늦은 응답을 폐기합니다. 시간 표시는 API 응답을 따르며 기본값은 인증 5분·재전송 60초·가입 토큰 10분입니다. [상세 인증 계약](data-requirements/auth.md#회원가입-ssignup)
> 딥링크: 약관·개인정보 모달을 바로 열기 — [`/login?terms=terms`](https://catch-hole.vercel.app/login?terms=terms) · [`/login?terms=privacy`](https://catch-hole.vercel.app/login?terms=privacy) (회원가입은 [`/signup?terms=terms`](https://catch-hole.vercel.app/signup?terms=terms) · [`/signup?terms=privacy`](https://catch-hole.vercel.app/signup?terms=privacy)).
>
> AI 원고 처리와 GA4·Meta 자동 수집은 개인정보처리방침에서 고지합니다. 가입 이후 업로드·재시도·재분석마다 AI 동의를 반복하지 않고, GA4·Meta용 별도 쿠키 배너나 회원가입 체크박스를 두지 않습니다. 실제 측정 설치는 NVM-308·NVM-309 범위입니다.

---

## 3. 메인 작업 흐름 (Main Workflow)

작품 선택 → 대시보드 원고 목록 → 회차 업로드 → 업로드 묶음별 분석 목록 → 설정 후보 검토·결과 확인의 핵심 동선입니다.

```mermaid
flowchart TD
  works["작품 선택<br/>/works"]:::private
  dashboard["대시보드<br/>/dashboard"]:::private
  manuscripts["원고 목록<br/>/dashboard?nav=manuscripts"]:::private
  analyses["분석 목록<br/>/dashboard?workId&nav=analyses"]:::private
  source["회차 원문 보기<br/>/editor · 읽기 전용"]:::private
  upload["회차 업로드<br/>/episode-upload"]:::private
  uploadProgress["업로드 분석 진행<br/>/episode-upload 내부 단계"]:::private
  loading["기존 작업 분석 진행<br/>/loading"]:::private
  report["충돌·모순 리포트<br/>/report"]:::private
  review["설정 후보 검토<br/>/setting-review?workId&batchId&jobType"]:::private

  works -- "작품 선택" --> dashboard
  dashboard -- "작품 변경" --> works
  dashboard --> manuscripts

  manuscripts -- "회차 원문 보기" --> source
  source -- "뒤로" --> manuscripts
  manuscripts -- "회차 올리기" --> upload
  upload -- "회차 저장·분석 시작" --> uploadProgress
  manuscripts -- "진행·실패·검토 필요 배너" --> analyses
  analyses -- "진행 보기 / 실패 확인" --> uploadProgress
  analyses -- "결과 보기" --> review
  uploadProgress -- "신규 회차 검수 완료 후<br/>설정 후보 검토" --> review
  uploadProgress -- "기존 설정 구축 완료 후<br/>설정 후보 검토" --> review
  uploadProgress -- "뒤로" --> analyses
  review -- "뒤로" --> analyses

  analyses -- "검수 결과 진행 보기" --> loading
  loading -- "완료 후 결과 확인" --> report
  dashboard -- "발행 전 검수" --> report

  report -- "원고 목록으로" --> manuscripts
  valreport -- "뒤로" --> manuscripts
  settingDB -- "원고 목록" --> manuscripts

  classDef private fill:#1A1A22,stroke:#7C5CFC,stroke-width:1.5px,color:#F0F0F5;
```

> 회차 원문 보기는 선택한 회차 원본을 그대로 보여주는 **읽기 전용** 화면입니다. 설정집은 이 동선과 원고 목록에 노출하지 않고 설정DB의 `설정집 목록` 탭에서 목록·원문·수정·삭제를 제공합니다. 회차 reader에서는 편집·분석·공유·다운로드를 제공하지 않습니다. 설정집 Workspace는 원문 Save와 명시적 Analyze를 제공하고 근거의 revision reader는 읽기 전용입니다.
> 리포트는 **단일 회차 검수**([`/report`](https://catch-hole.vercel.app/report)) / **발행 전 전체 검수**([`/report?mode=prePublish`](https://catch-hole.vercel.app/report?mode=prePublish)) 두 모드가 있습니다.

---

## 4. 대시보드 내부 네비게이션 (사이드바 · 탭 · 모달)

대시보드 내부 상태는 모두 쿼리 파라미터로 딥링크됩니다. 사이드바는 다른 화면에서 눌러도 먼저 대시보드로 돌아간 뒤 해당 섹션으로 이동합니다. 아래 관계 목록·검토 동선은 기본 ON으로 열립니다. 명시적 OFF에서는 그래프 뷰와 작품 설정 관계도를 업데이트 예정으로 안내합니다.

```mermaid
flowchart TD
  dashboard["대시보드<br/>/dashboard"]:::private

  subgraph SIDEBAR["사이드바"]
    direction TB
    nav_manuscripts["원고 목록"]
    nav_settingDB["작품 설정"]
    nav_analyses["분석 목록"]
    nav_chat["챗봇<br/>/chat"]:::private
    nav_reports["오류 리포트<br/>nav=reports"]
    nav_graph["OFF: 그래프 뷰 · 업데이트 예정<br/>ON: 관계도 · nav=graph"]
  end

  dashboard --> nav_settingDB
  dashboard --> nav_reports
  dashboard --> nav_analyses
  dashboard --> nav_graph
  dashboard --> nav_manuscripts
  dashboard --> nav_chat

  subgraph TABS["설정 DB 하위 탭"]
    direction LR
    t_char["캐릭터 DB"]
    t_worlddb["세계관 DB"]
    t_world["설정집 목록"]
    t_search["검색"]
    t_relations["OFF: 관계도 · 업데이트 예정"]
  end
  nav_settingDB --> t_char & t_worlddb & t_world & t_search
  nav_settingDB -->|OFF에서만 안내| t_relations

  subgraph RELATIONSHIPS["플래그 ON 전용 · 인물 관계도와 가계도"]
    direction TB
    relation_people["인물 관계도 · 기본 진입"]
    relation_tree["가계도 · 가족 내부 기본 보기"]
    relation_list["가족 관계 목록"]
    relation_review["확인 필요 후보"]
    relation_evidence["설정·원문 근거"]
  end
  nav_graph -->|ON · 일반 진입| relation_people
  nav_graph -->|가계도 선택·가족 상세 링크| relation_tree
  relation_people --> relation_evidence
  relation_tree --> relation_list & relation_review & relation_evidence
  relation_tree -->|인물 선택| m_chardetail
  relation_list --> relation_evidence
  relation_review --> relation_evidence

  subgraph ANALYSES["분석 목록"]
    direction TB
    analysis_batches["UploadBatch별 분석 카드<br/>최근 분석 요청순·서버 페이지 10개"]
    analysis_actions["배치 상태별 단일 액션<br/>진행 보기 · 실패 확인 · 결과 보기"]
    analysis_history_delete["기록 삭제 확인창 (#401·#429)<br/>historyDeletable 카드만 · 거절 문장 표시<br/>오류 리포트 목록 카드도 같은 확인창"]:::modal
  end
  nav_analyses --> analysis_batches
  analysis_batches --> analysis_actions
  analysis_batches -. "기록 삭제" .-> analysis_history_delete
  analysis_history_delete -. "삭제하기 성공 → 카드·원고 알림 사라짐" .-> analysis_batches

  t_char -. "카드 클릭" .-> m_chardetail["캐릭터 상세 모달<br/>(→ 삭제 확인)"]:::modal
  t_char -. "설정 만들기" .-> m_settings["캐릭터 설정 빌더<br/>(AI 생성 / 직접 입력)"]:::modal
  m_chardetail -. "변화 이력 보기" .-> m_chartimeline["우측 캐릭터 설정 이력 패널<br/>현재 설정 즉시 복수 선택 · 회차 바로가기 · cursor 조회"]:::modal
  m_chartimeline -. "근거" .-> m_timeline_evidence["같은 우측 영역의 CharacterFact 원문 화면<br/>전체 원문 · quote 하이라이트"]:::modal

  subgraph WORLD_SETTINGS["확정 세계관 관리"]
    direction TB
    world_categories["이미지 분류 선택"]
    world_list["대상 카드 목록<br/>검색·정렬·페이지"]
    world_detail["선택 대상 상세 모달<br/>범위별 설정·원문 근거"]:::modal
    world_create["새 대상 추가 모달<br/>분류·대상·첫 설정"]:::modal
    world_edit["대상 정보 수정 모달"]:::modal
    world_property["설정 추가·수정<br/>상세 인라인 편집"]:::modal
  end

  t_worlddb --> world_categories
  world_categories -- "분류 선택" --> world_list
  world_list -- "분류 선택으로" --> world_categories
  world_list -- "대상 선택" --> world_detail
  world_detail -- "닫기 · 목록 위치 유지" --> world_list
  t_worlddb -. "새 대상 추가" .-> world_create
  world_detail -. "대상 정보 수정" .-> world_edit
  world_detail -. "설정 추가·수정" .-> world_property

  subgraph SETTING_BOOKS["설정집 파일 관리"]
    direction TB
    setting_source["설정집 파일 목록<br/>최근 업로드 순"]
    setting_viewer["전체 원문<br/>조회·수정"]
    setting_upload["설정집 업로드 모달<br/>원문 리비전 저장·분석 예약"]:::modal
    setting_delete["설정집 삭제 확인<br/>soft delete"]:::modal
  end

  t_world --> setting_source
  setting_source -- "파일 선택" --> setting_viewer
  t_world -. "설정집 업로드" .-> setting_upload
  setting_viewer -. "삭제" .-> setting_delete

  subgraph MANUSCRIPTS["원고 목록 상태·관리"]
    direction TB
    episode_list["회차 목록<br/>번호 내림차순·20개 페이지"]
    analysis_notice["진행·실패·검토 필요 배너<br/>분석 목록으로 이동"]:::modal
    list_state["목록 로딩·원고 빈 상태<br/>조회 실패·액션 실패"]:::modal
    source_viewer["회차 원문 보기<br/>읽기 전용"]:::private
    title_edit["회차 제목 인라인 수정"]:::modal
    file_replace["회차 파일 변경 모달<br/>성공 전 기존 원문·분석 유지"]:::modal
    delete_confirm["회차 원문 영구 삭제 확인<br/>ARCHIVED tombstone 유지"]:::modal
  end

  nav_manuscripts --> episode_list
  nav_manuscripts -. "현재 분석 배치 안내" .-> analysis_notice
  analysis_notice --> nav_analyses
  nav_manuscripts -. "빈·실패 상태" .-> list_state
  episode_list -- "원문 보기" --> source_viewer
  episode_list -. "제목 입력·수정" .-> title_edit
  episode_list -. "파일 변경" .-> file_replace
  episode_list -. "삭제" .-> delete_confirm

  dashboard -- "회차 올리기 (전체 플로우)" --> upload["회차 업로드<br/>/episode-upload"]:::private
  dashboard -. "설정집 올리기 (설정 대시보드 상단)" .-> setting_upload

  classDef private fill:#1A1A22,stroke:#7C5CFC,stroke-width:1.5px,color:#F0F0F5;
  classDef modal fill:#0F0F13,stroke:#9090A8,stroke-dasharray:4 3,color:#F0F0F5;
```

대시보드의 `회차 올리기`는 `/episode-upload` 전체 플로우로 이동합니다. 설정 대시보드 상단에는 `설정집 올리기` 보조 버튼을 `회차 올리기` 왼쪽에 나란히 표시합니다. `설정집 올리기`는 현재 작품의 `nav=settingDB&tab=worldrules&modal=setting-book-upload`로 이동해 기존 업로드 모달을 바로 열며, 체험 작품에서는 비활성화합니다. 회차 분석에서 확정한 세계관은 `세계관 DB` 탭에 분류·대상별로 저장하며, 설정집 목록과 섞지 않습니다. 원고 목록에는 설정집 영역을 표시하지 않습니다. 설정집 목록 탭의 `설정집 업로드`는 별도 모달을 열며, TXT·DOCX 원본과 화면 조회·수정용 텍스트를 분리해 저장합니다. 설정집 단독 업로드는 인물·세계관 분석을 예약하고 Save는 리비전만 저장합니다. 명시적 Analyze/재개와 origin별 검토, 수정·보관 후 고정 원문 조회는 [GH221 계약](setting-book-analysis.md)을 따릅니다.

> 세계관 DB와 설정 검색은 각각의 `q`·`page`를 보조 URL 키에 저장했다가 활성 탭의 공통 키로 복원합니다. 세계관 DB는 뒤로가기·분류명·개수·추가 버튼을 한 줄로 압축하고 모든 크기에서 목록을 먼저 표시하며, 900px 이하에서는 검색·정렬을 1열로 쌓습니다. 실제 목록 여유 높이와 열 수에 따라 12·18·24개로 페이징하며 `worldSize`에 경계를 저장합니다. 새로고침·공유·뒤로가기는 저장한 경계를 복원하고, 열 수/수용량이 바뀌면 기존 첫 항목을 포함하는 페이지로 보정합니다. 분류 선택 복귀와 탭 전환은 크기를 초기화합니다. 대상 클릭은 `settingId`가 있는 상세 모달을 열고, 닫기는 검색·분류·정렬·페이지·목록 스크롤을 유지합니다. 상세 공유 링크는 목록 조회 결과와 독립적으로 열립니다.

> 세계관 생성·대상 정보 수정 모달은 브라우저 Back으로 닫혀도 같은 화면 안에서 미저장 draft를 보존해 Forward 또는 재진입 시 복원합니다. 설정 근거는 최신 근거를 먼저 표시하고 과거 이력을 이어 표시하되 같은 후보는 중복하지 않습니다. HTTP 409 중 `WORLD_SETTING_VERSION_CONFLICT`에만 최신값 재조회 동선을 제공하며 대상명·설정명 중복은 입력과 오류 안내를 유지합니다.

> 캐릭터 DB와 세계관 DB의 조회 플로우는 같은 Theme V2 헤더·탭·surface·상태 패턴을 사용합니다. 캐릭터는 카드 → 상세 → 우측 변화 이력 → 원문 근거 순서, 세계관은 분류 선택 → 대상 카드 목록 → 상세 모달 → 펼친 원문 근거 순서를 사용하며, 테마 전환은 URL·API·캐시 경계를 변경하지 않습니다.

> Theme V2 화면에서 여는 상세·수정·연결·삭제·작성 취소 모달은 공통 흰색 overlay shell을 사용합니다. 후보 상세·설정 검색·캐릭터 이력에서 확인하는 원문 근거는 검정 패널 대신 밝은 블루 계열 근거 카드로 통일하며, 로딩·빈 상태·오류 상태도 같은 영역에서 교체합니다. 이 표현 변경은 딥링크와 API 계약을 바꾸지 않습니다.

> 설정 검색의 입력·필터·결과 카드와 설정집의 목록·선택 안내·원문 reader·업로드/삭제 모달도 같은 Theme V2 조회 패턴을 사용합니다. 캐릭터 상세의 비어 있는 설정 그룹은 compact 안내로 줄이고, 로그인·회원가입·약관 라우트 모달은 밝은 overlay와 입력 surface를 공유합니다.

> 캐릭터 상세 수정 행의 동적 prefix와 입력 필드, `/editor`의 회차·설정집 읽기 전용 원문도 Theme V2 밝은 surface를 공유합니다. 설정집을 고르지 않은 우측 원문 영역은 패널 높이의 중앙에 안내를 배치하며 URL·조회 API·원문 데이터는 변경하지 않습니다.

> 사이드바 아래쪽에 남은 사용량 막대와 퍼센트를 표시합니다(#418). 분석 생성·재시도에서 `AI_TOKEN_QUOTA_EXHAUSTED` 응답을 받으면 요청을 시작한 확인 모달을 닫고 전역 안내 모달을 연 뒤 미처리 추가 사용량 요청부터 조회합니다. 미처리 요청이 없을 때만 35~1000자 피드백 입력과 `제출`·`취소`를 제공하며, 제출한 뒤에는 운영자 검토 중 상태로 전환합니다. 운영자는 별도 Backend API에서 수동 승인·반려하고, 승인 시 신규 회원 초기 지급량과 같은 설정값을 추가합니다. 누적 지급량과 사용량은 초기화하지 않습니다.

> 실제 업로드한 회차가 활성 작품 합계 3개 이상이고 일반 의견을 아직 보내지 않은 계정에는 원고 목록에서 한 번 의견 안내를 띄웁니다. 서버의 노출 권한 부여 API가 계정별 기록을 저장하고 `shouldShow=true`를 반환한 경우에만 표시합니다. 진행 중 분석·다른 모달·입력 중에는 보류하며, `의견 남기기`는 기존 작성 창으로 연결하고 `닫기` 후에는 다시 자동 표시하지 않습니다. 노출 서버 오류 시에는 수동 작성 기능을 유지합니다. (#196)

> 인증 보호 화면의 사용자 아바타 왼쪽에는 `의견 보내기`를 항상 표시합니다. 상시 의견은 사용량 소진 여부와 무관하게 매번 저장하며, 첫 일반 피드백에서만 회원당 한 번인 `GENERAL_FEEDBACK_REWARD` 추가 사용량 요청을 함께 만듭니다. 다른 추가 사용량 요청이 처리 대기 중이면 의견은 저장하고 보상 요청만 보류합니다. 처리 뒤의 추가 의견도 계속 저장하지만 이미 일반 피드백 보상 요청 이력이 있으면 새 요청을 만들지 않습니다.

```mermaid
flowchart TD
  trigger["상단 의견 보내기"] --> form["10~1000자 의견 입력"]
  form -->|제출| save["의견 새 행 저장"]
  save --> lifetime{"일반 피드백 보상 요청 이력?"}
  lifetime -->|있음| feedback_only["의견 접수 안내"]
  lifetime -->|없음| pending_other{"다른 요청 PENDING?"}
  pending_other -->|있음| deferred["의견 저장 · 보상 요청 보류"]
  pending_other -->|없음| reward["GENERAL_FEEDBACK_REWARD 요청 생성"]
  reward --> reviewing["운영자 검토"]
```

```mermaid
flowchart TD
  exhausted["사용량 소진 이벤트"] --> pending["미처리 요청 조회"]
  pending -->|있음| reviewing["운영자 검토 중 안내"]
  pending -->|없음| feedback["피드백 입력"]
  feedback -->|35자 미만 또는 1000자 초과| feedback
  feedback -->|유효한 제출| creating["요청 저장 중"]
  creating -->|성공| reviewing
  creating -->|실패| retry["입력 유지 · 다시 시도"]
  retry --> feedback
```

> 피드백에는 원고 본문이나 민감정보를 자동 첨부하지 않습니다. 서비스 이메일은 보조 연락처로 계속 표시하고, 밝은 모달 surface에서 의미 색상·밑줄·4.5:1 이상의 실제 렌더링 명암비를 유지합니다. 요청 body의 `context`는 동기 차단, 1차 분석 실패, 1차 추출 뒤 비교 중단을 구분합니다.

> 분석 시작 뒤 비동기 Job에서 같은 failure code가 확인돼도 전역 안내 모달을 엽니다. 같은 배치의 현재 Job이 모두 종료될 때까지 최종 안내를 미루고, 1차 추출 전 실패는 대상 수에 따라 `회차 분석`, `전체 회차 분석`, `일부 회차 분석` 중단으로 구분해 실패 회차 재시도를 안내합니다. 1차 추출 뒤 세계관 비교가 중단된 경우에는 `51개 세계관 설정 비교가 사용량 부족으로 중단됐습니다.`처럼 건수를 표시하고, 완료된 추출·비교가 보존됐음을 안내합니다. 두 실패가 섞이면 한 모달에 실패 회차와 보존된 비교 수를 함께 표시합니다. Pencil 기준 프레임은 `qtP124`(`SEpisodeUpload / 5. 세계관 비교 일부 중단`)입니다.

> 분석 목록은 `UploadBatch` 단위로 최근 분석 요청순 10개씩 서버 페이지네이션합니다. 각 카드에서 캐릭터 설정 후보와 세계관 설정 후보의 검토 완료·대기 수를 분리해 표시하고, 두 종류의 대기 후보를 모두 반영해 분석 중·일부 실패·실패·검토 필요·완료 상태를 구분합니다. 일반 실패와 세계관 비교 중단이 함께 남으면 `실패 확인`을 먼저 제공하고 복구 뒤 `남은 비교 확인`으로 전환합니다. 같은 갱신에서 여러 배치가 함께 종료되면 새 중단 건수를 합산해 한 번 안내합니다.

> 분석 목록 카드의 `기록 삭제`(#401)는 서버가 `historyDeletable=true`로 준 카드에만 보입니다. 누르면 확인창이 목록·원고 알림에서만 사라지고 분석 결과·확정 설정은 남으며 다시 분석하면 다시 나타난다고 알립니다. `삭제하기`가 성공하면 확인창이 닫히고 카드와 원고 목록 위 알림이 사라집니다. 서버가 거절하면(진행 중·검토 대기 등) 그 문장을 확인창에 보이고 `다시 시도`로 바꾸며 카드는 남습니다. 취소·Esc는 요청 없이 닫고 초점을 버튼으로 되돌립니다.
>
> 오류 리포트 목록(`nav=reports`) 카드도 `historyDeletable=true`면 같은 `기록 삭제`와 확인창을 씁니다(#429). 제목은 `15화 오류 리포트 기록을 삭제할까요?`이고, 서버가 업로드 묶음 단위로 숨기므로 같은 업로드의 분석 목록 카드와 원고 목록 위 안내도 함께 사라지며 오류 검사 결과·확정 설정은 남는다고 알립니다. 원고에서 지운 회차의 검수는 서버가 목록에서 빼므로 그 카드와 원고 목록 위 `15화 신규 회차 검수 · …` 안내는 따로 지우지 않아도 사라집니다.

> 원고 목록 행에는 분석 `진행 보기`·`결과 보기`·`다시 시도`와 `미처리` 열을 두지 않습니다. 진행·부분 실패·실패·설정 후보 검토 필요 상태는 목록 위 배너에서 알리고, 실제 후속 액션은 업로드 묶음별 분석 목록에서 제공합니다. 원문 변경으로 `재분석 필요`가 된 회차의 `재분석` 액션은 유지하되, 해당 회차만 다시 분석하고 후속 회차에서 축적된 설정 때문에 후보의 시간 순서가 섞일 수 있다는 확인 모달을 먼저 표시합니다. 재분석 시작이 사용량 부족으로 거절되면 이 확인 모달은 즉시 닫고, 사용량 안내를 닫은 뒤 다시 노출하지 않습니다. 분석 중인 회차의 파일 변경·삭제·중복 분석 요청은 비활성화합니다.

> 배치 조회가 분석 시작을 확인하면 원고 목록도 즉시 갱신하며, 진행 중에는 10초 갱신을 함께 유지합니다. 배치 종료 시 최종 목록을 한 번 더 받고 진행 작업이 없으면 반복 조회를 멈춥니다. 업로드·재분석 시작 성공 때에도 두 조회의 캐시를 갱신해 이전 `재분석 필요` 표시가 남지 않게 합니다.

> 딥링크 (클릭 시 이동):
> - 사이드바 — [원고 목록](https://catch-hole.vercel.app/dashboard?nav=manuscripts) · [작품 설정](https://catch-hole.vercel.app/dashboard?nav=settingDB) · [분석 목록](https://catch-hole.vercel.app/dashboard?nav=analyses) · [챗봇](https://catch-hole.vercel.app/chat) · [오류 리포트](https://catch-hole.vercel.app/dashboard?nav=reports) · 기본 ON의 [관계도](https://catch-hole.vercel.app/dashboard?nav=graph)
> - 설정DB 탭 — [캐릭터 DB](https://catch-hole.vercel.app/dashboard?nav=settingDB&tab=characters) · [세계관 DB](https://catch-hole.vercel.app/dashboard?nav=settingDB&tab=worldsettings) · [설정집 목록](https://catch-hole.vercel.app/dashboard?nav=settingDB&tab=worldrules) · [검색](https://catch-hole.vercel.app/dashboard?nav=settingDB&tab=search). 캐릭터의 타임라인은 캐릭터 상세 `변화 이력`에서 연다.
> - 관계도(기본 ON) — [인물 관계도 · 기본](https://catch-hole.vercel.app/dashboard?nav=graph) · [가계도](https://catch-hole.vercel.app/dashboard?nav=graph&relationMode=family) · [가족 관계 목록](https://catch-hole.vercel.app/dashboard?nav=graph&relationMode=family&relationView=list) · [확인 필요](https://catch-hole.vercel.app/dashboard?nav=graph&relationMode=family&relationView=review). OFF에서는 작품 설정의 관계도도 업데이트 예정 안내이며 관계 직접 주소는 캐릭터 설정으로 replace한다. 이전 `relGraph=triangle|prosecution|court`는 과거 시안용 상태이며 현재 관계도에서 그림 샘플을 여는 계약이 아니다.
> - ID 필요(형식만) — 캐릭터 상세 `?modal=char-detail&charId=<id>`. 관계 화면 ON에서는 관계 후보 `?nav=graph&relationView=review&relationshipCandidate=<id>`, 관계 근거 `?nav=graph&relationshipId=<id>`, 원문 근거 `?nav=graph&relationshipFactId=<id>`를 사용한다. 과거 시안의 `node=<id>`는 현재 가족 관계 상세 계약이 아니다.

---

## 5. 회차 업로드 플로우

업로드 방식 선택 후 계정 전체의 분석 이력이 0건이고 아직 안내하지 않은 작가에게 설정 반영 방식 안내를 한 번 연다. `반영 방식 → 모든 설정 직접 검토 → AI 자동 반영 → 자동 반영 후 직접 검토 → 검토 완료`를 한 줄 단계 바와 방향키/이전·다음으로 이동한다. 최대 1,320px 모달에서 실제 업로드·검토·프로필 컴포넌트를 로컬 예시로 공유한다. PNG와 방식 탭은 없고 예시 이벤트는 차단한다. 전체 3개 검토, 명확한 2개 자동 저장, 모호한 1개 직접 확인의 차이를 보여준다. 다회차에는 직접 검토 선택이 단일 회차용임을 명시한다. 닫아도 업로드 입력·반영 방식은 유지하며 도움말로 언제든 다시 볼 수 있다. 조회/선점 실패는 업로드를 막지 않는다. [상세 노출·URL 계약](analysis-mode-guide.md). Pencil: `gh194AnalysisGuideDesktop`, `gh194AnalysisGuideMobile`.

회차 업로드 화면은 한 라우트 안에서 단계를 진행합니다. MVP 분기점은 2개입니다.

1. **업로드 방식** — `2B 다회차 단일 파일`일 때만 "회차 분리 확인" 단계가 추가됩니다. 2A·2C는 건너뜁니다.
2. **분석 목적** — 입력 폼에서 고른 `신규 회차 검수` / `기존 설정 구축`에 따라 설정 후보 검토 완료 후 다음 목적지가 갈립니다.

업로드 방식 카드에는 `단일 회차 업로드` 카드 왼쪽 상단에 `추천` 배지를 표시하고, 카드 안에 `가장 정확한 설정 분석을 위해 한 회차씩 업로드하는 것을 권장해요.`라고 안내합니다. 추천은 설정 분석 정확도를 기준으로 하며, 다회차 단일 파일의 회차 분리와 다회차 여러 파일 업로드도 계속 선택할 수 있습니다. 방식 카드가 표시되는 입력 단계에서도 같은 안내를 유지합니다.

업로드 방식 카드는 Tab으로 이동하고 Enter·Space로 선택할 수 있는 버튼이며, 선택 상태를 `aria-pressed`로 전달합니다. 회차 제목 편집 입력은 `N화 제목`, 세계관 검색 입력은 `세계관 설정 검색`이라는 접근성 이름을 유지합니다.

회차의 세 가지 업로드 방식에는 설정집 첨부 옵션이 없습니다. 책은 설정집 Workspace에서 별도로 업로드하고 저장한 원문 리비전으로 분석합니다. 진행 URL의 sourceAnalysisJobId로 책 상태를 복원하며 기존 인물·세계관 검토를 같은 origin으로 한정합니다.

```mermaid
flowchart TD
  start(["회차 업로드 진입<br/>/episode-upload"]):::private --> mode["1. 업로드 방식 선택"]

  mode --> mA["2A. 단일 회차 입력<br/>번호·선택 제목·TXT/DOCX 1개"]
  mode --> mB["2B. 다회차 단일 파일 입력<br/>명시적인 회차 제목 행 감지"]
  mode --> mC["2C. 다회차 여러 파일 입력<br/>TXT 최소 2개·파일별 매핑"]

  mB -- "2개 이상 정상 감지" --> bp["3. 회차 분리 확인<br/>고정 경계·번호·선택 제목"]
  mB -. "파일 수정 필요 / 처리 실패" .-> mBState["원본 수정·재선택<br/>또는 같은 파일 재시도"]:::modal

  mA --> startCheck["GH369 시작 확인 · 직접 검토 차단 / 애매 후보 종료 동의"]
  mC -- "모든 파일 번호 유효" --> startCheck
  bp -- "모든 고정 경계 확정" --> startCheck
  startCheck -- "조건 충족 또는 명시적 동의" --> persist["회차 저장 또는 저장된 묶음 재사용 + 분석 시작"]

  persist -- "회차 저장 성공" --> proc["5. 분석 진행<br/>회차별 Job PENDING / RUNNING"]
  persist -. "전체 저장 실패<br/>어떤 회차도 생성 안 함" .-> persist
  persist -. "회차 저장 성공·분석 시작 실패" .-> retryAnalysis["분석만 다시 시작"]:::modal
  retryAnalysis --> startCheck

  proc --> state{"회차별 Job·Episode 상태"}:::decision
  state -- "활성 Job 종료 후<br/>일부·전체 FAILED" --> retry["사용자용 실패 안내<br/>실패 회차만 새 Job으로 재시도"]:::modal --> proc
  state -- "WORLD_CANDIDATES_PUBLISHED 뒤<br/>AI_TOKEN_QUOTA_EXHAUSTED" --> interrupted["세계관 비교 일부 중단<br/>완료 추출·비교 보존"]:::modal
  interrupted --> review
  state -- "조회 실패" --> reload["마지막 성공 데이터 유지<br/>다시 불러오기"]:::modal --> proc
  state -- "모든 현재 Job SUCCEEDED" --> success["분석 완료<br/>현재 회차 상태 불일치 시 재분석 안내"]

  success --> review["설정 후보 검토<br/>/setting-review?workId&batchId&jobType"]:::private
  proc -- "뒤로<br/>서버 작업은 계속" --> analyses["분석 목록<br/>/dashboard?workId&nav=analyses"]:::private
  review -- "뒤로" --> analyses

  bookUpload["설정집 Workspace 단독 업로드"] --> bookJob["책 origin Job 하나<br/>인물·세계관 공통 분석"]
  bookJob --> bookProgress["설정집 진행<br/>sourceAnalysisJobId 복원"]
  bookProgress --> bookReview["기존 검토 화면<br/>origin별 목록·집계·변경"]
  bookReview --> bookReader["분석 당시 원문<br/>settingBookId + revisionId"]

  start -. "뒤로" .-> dashboard["대시보드<br/>/dashboard"]:::private

  classDef private fill:#1A1A22,stroke:#7C5CFC,stroke-width:1.5px,color:#F0F0F5;
  classDef modal fill:#0F0F13,stroke:#9090A8,stroke-dasharray:4 3,color:#F0F0F5;
  classDef decision fill:#0F0F13,stroke:#F4A261,color:#F0F0F5;
```

> 회차 처리 상태: `UPLOADED` → `CHUNKING` → `CHUNKED` → `PREPROCESSING` → `PREPROCESSED` → `ANALYZING` → `ANALYZED`. 실제 진행률을 계산할 수 없으므로 숫자 퍼센트를 표시하지 않습니다.

> 방식 선택부터 분석 완료까지 `/episode-upload` 안에서 같은 Theme V2 워크스페이스를 유지합니다. 업로드 방식·분석 유형·파일 입력은 카드와 form surface로, 회차별 진행 단계는 상태 pill로 표시하며 데이터·mutation·polling 계약은 기존과 같습니다. `/loading`은 이 업로드 분석 진행에 사용하지 않습니다.

> 분석 화면을 벗어나도 서버 작업은 취소되지 않습니다. 분석 진행 단계와 설정 후보 검토의 뒤로가기는 현재 작품의 `nav=analyses`로 돌아갑니다. 완료 후 자동 이동하지 않으며, 모든 대상 회차가 성공하고 후보 조회 결과가 준비됐을 때(후보 0건 포함) `설정 후보 검토`가 활성화됩니다.

> 토큰 부분 중단은 예외적으로 Job이 `FAILED`여도 대상 회차와 1차 추출 결과를 완료 상태로 보존합니다. 업로드 진행·분석 목록은 `tokenInterruptedAfterExtraction`과 배치의 중단 건수로 이 상태를 판별하며 일반 실패 회차 재시도 목록에서 제외합니다. 현재 대상 회차가 `ARCHIVED`이면 이 예외보다 이용 불가 상태를 우선해 보존 결과 검토로 이동시키지 않습니다.

---

## 6. 검토 · 리포트 흐름

`/setting-review`의 상단 제목은 캐릭터·세계관 탭 모두 `설정 후보 검토`로 표시한다. 후보 종류는 탭에서 구분한다.

분석이 끝난 뒤 사용자가 명시적으로 이동하는 결과 화면들입니다. `신규 회차 검수`와 `기존 설정 구축` 모두 같은 `batchId`의 설정 후보 검토로 이동하고, 모든 후보의 확정·무시가 끝난 뒤 분석 목적에 맞는 다음 단계로 진행합니다.

```mermaid
flowchart TD
  review["설정 후보 검토<br/>/setting-review<br/>캐릭터 후보 · 세계관 후보"]:::private
  review -- "이전" --> analyses["분석 목록<br/>/dashboard?workId&nav=analyses"]:::private

  manuscripts["원고 목록<br/>/dashboard?workId&nav=manuscripts"]:::private

  settingDB["설정 DB<br/>/dashboard?nav=settingDB"]:::private
  worldDB["세계관 DB<br/>/dashboard?nav=settingDB&tab=worldsettings"]:::private
  purpose{"업로드 분석 목적"}:::decision
  review -. "검토 완료 후 다음 단계<br/>후속 구현" .-> purpose
  review -- "세계관 DB에서 보기" --> worldDB
  review -- "사용량 부족 중단 후보 존재" --> resume["남은 비교 재개<br/>배치 mutation 1회 · 진행 polling"]:::modal --> review
  purpose -. "기존 설정 구축" .-> settingDB
  settingDB -- "원고 목록" --> manuscripts

  valreport["회차 검사 결과<br/>/episode-validation-report<br/>(신규 회차 ↔ 기존 설정 충돌 검사)"]:::private
  validation["오류 탐지 작업 진행<br/>/loading?workId&analysisJobIds"]:::private
  purpose -. "신규 회차 검수<br/>오류 탐지 작업 생성" .-> validation
  validation -. "모든 작업 성공" .-> valreport
  valreport -- "뒤로" --> manuscripts

  report["충돌·모순 리포트<br/>/report<br/>(단일 회차 / 발행 전 전체)"]:::private
  report -- "원문 보기" --> source["회차 원문 보기<br/>/editor · 읽기 전용"]:::private
  source -- "뒤로" --> manuscripts
  report -- "뒤로" --> dashboard
  report -. "공유" .-> share["공유·협업 모달"]:::modal

  classDef private fill:#1A1A22,stroke:#7C5CFC,stroke-width:1.5px,color:#F0F0F5;
  classDef modal fill:#0F0F13,stroke:#9090A8,stroke-dasharray:4 3,color:#F0F0F5;
  classDef decision fill:#0F0F13,stroke:#F4A261,color:#F0F0F5;
```

### 검토 위치 유지와 저장 상태 (#211 후속 1차, 2026-10-30)

- 캐릭터 단건 연결 뒤 URL `group`·`page`는 그대로다. 후보가 묶음을 떠나면 `‘설정명’ 설정을 ‘인물’에 연결했어요` 안내의 `연결한 묶음 보기`로만 이동한다(`group`+`candidate` → 기존 후보 ID 재탐색). 묶음이 비면 직전 목록의 다음 미처리 묶음을 연다.
- 캐릭터·세계관 그룹 확정 뒤에는 직전 목록 순서의 다음 미처리 그룹을 열고 제목에 초점, 상세 스크롤 맨 위. 탭의 마지막 그룹이면 자동 탭 전환 없이 완료 상태와 `세계관/캐릭터 후보 검토로` 버튼.
- 응답을 잃은 저장은 `저장 결과를 확인하지 못했어요` → 재조회(즉시, 1·3·8초) → 저장 완료 또는 `최신 상태 확인`·`다시 시도`. 세계관 결정 저장 뒤에는 그룹이 같은 페이지에 있으면 `page`를 유지한다.
- 스크롤·초점 후보는 sessionStorage로 탭 왕복·새로고침·분석 목록 왕복 뒤 복원한다.

### 작품 전체 인물 검색·연결 미리보기·선택 연결 (#211 후속 2차, 2026-10-31)

- 캐릭터 연결 모달: `작품 전체에서 인물 검색` 입력 → 300ms 뒤 `GET /characters?query=&page=0&size=8`(이름순) → 결과 행(이름·첫 등장·역할·대표 정보, 동명 배지) → 인물 선택 → 오른쪽(모바일은 아래) 미리보기 `GET /characters/{id}`(대상에 저장된 현재 설정·이 설정의 기존값) → 연결. 결과 없음은 `새 인물로 등록` 전환, 검색 실패는 입력을 유지한 채 `다시 시도`.
- 캐릭터 선택 연결: 대기 카드 체크(또는 `모두 선택(N)`) → 확정 영역 위 선택 바 `N개 선택 · 회차` → `선택 항목 연결` → 같은 모달(선택 모드) → `PATCH /setting-candidates/selected-character-match`(체크한 ID만) → 읽던 묶음 유지·`N개를 ‘이름’에 연결했어요`·`연결한 묶음 보기`(묶음이 비면 다음 미처리 묶음). 거절되면 `error.context.candidateIds` 카드만 표시하고 선택 유지. 미연결 묶음에는 묶음 전체 `캐릭터 일괄 연결`이 없다.
- 세계관 선택 대상 연결: 행 체크(공유 결정 원문은 함께) → `선택 항목 대상 연결` → 분류·대상 검색 또는 새 대상 이름 → 미리보기(행마다 `기존값 없음 → 추가로 저장`/`기존값 있음 → 병합/교체 결정 필요`) → `PATCH /world-setting-candidates/decisions`(같은 경로가 없는 행만 `ADD`) → 읽던 묶음 유지·`N개 저장(추가) · M개는 내용 결정이 남았어요`·`첫 항목으로`. 남은 행은 고른 대상이 채워진 병합/교체 카드에서 작가가 정한 뒤 기존 흐름으로 저장한다.


### 확정 영역·요약 카드·키보드 (#211 후속 3차, 2026-10-31)

```mermaid
flowchart TD
  open["묶음 열기<br/>결정이 끝난 카드는 한 줄 요약"] --> bar{"고정 확정 영역<br/>확정 가능 N · 결정 필요 M"}
  bar -- "결정 필요 M > 0" --> jump["다음 미결정 항목<br/>(Alt+.) 차단 카드로 초점·스크롤"]
  jump --> decide["카드에서 결정<br/>(radiogroup, 방향키 이동·Space 선택)"] --> bar
  bar -- "결정 필요 0" --> confirm{"주 버튼"}
  confirm -- "다음 묶음 남음: 확정하고 다음" --> post["POST group-confirm(기존 요청 그대로)"]
  confirm -- "마지막 묶음: 모두 확정" --> post
  post --> next{"남은 미처리 묶음?"}
  next -- "있음" --> nextGroup["직전 목록 순서의 다음 묶음<br/>제목 초점·맨 위에서 읽기"]
  next -- "없음" --> done["완료 상태 + 다른 종류 N개 남음<br/>(자동 탭 전환 없음)"]
```

- 단축키: `Alt+↓/↑` 카드, `Alt+Shift+↓/↑` 묶음(페이지 경계 포함), `Alt+Enter` 주 버튼 초점, `Alt+.` 다음 미결정 항목. 입력·선택 메뉴·한글 조합·모달 중에는 동작하지 않는다.
- 세계관 묶음에 대상 미정 행이 둘 이상이면 행의 대상 선택은 이번 검토에서 고른 대상 + 새 등록 + `대상 검색`부터 보여 준다.

### 세계관 root 설정 재범위화 검토 분기

기존 root 설정 이동은 별도 후보 row가 아니라 새 `ADD` 후보에 연결된 서버 이동 계획으로 표시합니다. Front는
확정 요청에서 이동할 설정명을 다시 보내지 않고, 사용자가 AI안을 그대로 그룹 확정할지 여부만 전달합니다.
일반 `CONFIRMED_ONLY` 검토에서는 실제로 함께 이동할 경로를 안내합니다. 검토 대기 후보가 모두
`ORDERED_PROVISIONAL + SUCCEEDED + SEALED`인 완료 회차의 늦은 검토에서는 과거 이동 제안과 이번 확정을
구분합니다. 이 경우 기존 설정의 위치는 유지하며, 하단 `이번에 확정할 내용`에서 선택한 설정 경로와 위치를
유지할 기존 설정명을 보여 줍니다. 최신·직접 수정 설정을 보존해야 하면 이번 내용은 이력에 저장되고, 완료된
다른 회차의 분석 결과는 유지됩니다. 사용자는 기존 `모두 확정` 한 번으로 처리하며 추가 승인 단계는 없습니다.

범위가 없는 후보가 기존 scoped 설정과 겹치면 자동 적용하지 않고 `범위 확인 필요`로 남깁니다. 모든 source가
동일한 기존 경로를 가리키고 필터로 숨은 source가 없을 때 `기존 범위 › 설정명에 병합`을 누르면 수정 모달에
그 경로와 `MERGE`가 채워지며, 사용자가 최종값을 확인한 뒤 연결된 source 전체를 한 번에 저장합니다.

세계관 batch 예상 출력이 16,000 token을 넘은 후보는 `출력 한도 검토`로 구분하고 자동 판단·확정을 하지
않습니다. 수정 모달에는 1차 원문의 범위·설정명·값과 기본 `ADD`를 채우며, 사용자가 반영 방식과 최종값을
저장한 뒤에만 그룹 확정을 허용합니다. 서로 다른 원문값은 하나의 최종값으로 확인하기 전까지 충돌 상태입니다.
미리 채운 충돌값을 그대로 두거나 공백·줄바꿈만 바꿔 반영하려 하면 수정 모달에서 오류를 표시하고 입력을
유지합니다. 최종값을 정리하기 전에는 저장 요청을 보내지 않으며, 반영하지 않는 제외는 허용합니다.

```mermaid
flowchart TD
  A["세계관 후보 상세 조회"] --> B{"ADD + proposedScopeName +<br/>existingRootPropertyNamesToMove?"}
  B -- "아니오" --> C["일반 후보 diff 검토"]
  B -- "예" --> D["AI 비교 판단에 실제 확정 정책 안내<br/>함께 이동 또는 기존 위치 유지"]
  D --> E{"사용자 행동"}
  E -- "AI안 그대로 모두 확정" --> F["POST group-confirm<br/>candidate 최종 결정만 전송"]
  F --> G{"Backend의 해당 확정 정책<br/>검증 성공?"}
  G -- "예" --> H["일반 검토: 기존 이동 + 새 ADD<br/>완료 회차의 늦은 검토: 선택 설정만 처리<br/>후보·세계관 DB 다시 조회"]
  G -- "일반 검토의 이동 snapshot 불일치" --> I["409 RECOMPARISON_REQUIRED<br/>상태 재조회 후 비동기 재비교"]
  E -- "수정 또는 row 제외" --> J["PATCH decisions 또는 POST group-dismiss"]
  J --> K["Backend가 이동 계획 decision-wide 비활성화"]
  K --> L["후보 재조회<br/>이동 안내 제거"]
  E -- "일부 source를 숨길 수 있는 필터" --> M["이동 안내 숨김 + 모두 확정 잠금<br/>필터 해제 안내"]
```

GH301 검증: `e2e/world-setting.spec.ts`의 합성 API 응답으로 일반 검토의 이동 안내, 완료 회차의 구체적인
확정 경로·기존 위치 유지 안내, 한 번의 그룹 확정 요청과 정확한 최종값, 확정 후 미래 이동 안내 제거를
확인했습니다. 세계관 E2E 34개가 통과했습니다. 이 검증은 브라우저 표시·요청 계약을 확인하며 실제 DB 저장이나
운영 데이터 변경을 검증한 것은 아닙니다.

> 딥링크 (클릭 시 이동): [분석 목록](https://catch-hole.vercel.app/dashboard?nav=analyses) · 리포트 [발행 전 검수](https://catch-hole.vercel.app/report?mode=prePublish).
> ID 필요(형식만): 캐릭터 설정 후보 검토 `?workId=<id>&batchId=<id>&group=<group-key>`, 세계관 후보 검토 `?workId=<id>&batchId=<id>&candidateType=world&group=<group-key>` ([/setting-review](https://catch-hole.vercel.app/setting-review)), 세계관 상세 `?workId=<id>&nav=settingDB&tab=worldsettings&settingId=<id>`, 회차 검사 결과 `?issue=<id>` ([/episode-validation-report](https://catch-hole.vercel.app/episode-validation-report)). 구형 `candidate=<id>` 딥링크는 진입 후 해당 그룹으로 정규화한다.

> 세계관 후보가 `PENDING`·`PROCESSING`이면 목록과 선택 상세를 2초 간격으로 갱신하고 terminal 상태에서 멈춥니다. 확정 충돌의 자동 재비교는 상태 전환마다 한 번만 보내며, 회복 뒤 같은 후보가 다시 충돌하면 새 전환으로 다시 자동 재비교합니다.

> `FAILED + AI_TOKEN_QUOTA_EXHAUSTED` 후보는 단건 재비교 대신 상단 배치 배너에서 정확한 중단 건수와 `남은 비교 재개`를 제공합니다. 버튼은 토큰 중단 후보만 재사용하고 완료·확정·제외·다른 실패 후보를 건드리지 않으며, 요청 뒤 기존 polling으로 `PENDING → PROCESSING → COMPLETED/FAILED`를 갱신합니다. 한 그룹에 일반 실패가 함께 있으면 `비교 중단·실패 혼합`으로 표시하고 배치 재개와 일반 `다시 비교`를 모두 안내합니다. 목록의 활성 비교 Job 수가 0이 될 때까지 재개된 `PENDING`의 단건 재시도와 최종 중단 모달을 막아 탭 전환·새로고침에서도 배치 재개 흐름을 유지합니다. 활성 Job이 끝나도 실패·재비교 필요 후보가 남으면 성공이 아니라 확인 필요로 표시합니다. Pencil 기준 프레임은 `wrP124`(`SSettingReview / 세계관 비교 일부 중단 · 일괄 재개`)입니다.

> 세계관 후보 목록의 최초 조회가 실패해도 공통 캐릭터·세계관 후보 탭은 오류 상태 위에 유지하여 정상 조회 가능한 다른 후보 종류로 이동할 수 있습니다.

> 범위가 다른 `SCOPE_MISMATCH` 후보는 `범위 비교 필요` 상태에서 원문 범위·항목과 비교한 기존 범위·항목을 함께 확인합니다. 수정창에서도 두 경로를 안내하고, 반영할 경로와 작업을 직접 저장한 뒤에만 그룹 확정을 허용합니다. 확인 필요 안내는 밝은 바탕·주황색 강조선, 반영안 저장 완료는 연한 파란색으로 구분하며 저장과 작품 설정 반영을 구별합니다. Pencil 기준 프레임은 `gh180ScopeReview20260910`입니다.

> 세계관 후보의 대상 연결 보류는 `대상 연결 확인 필요`, 범위 미정은 `범위 확인 필요`, 입력량 초과는 `비교 분량 확인 필요`로 구별합니다. 서버의 보류·실패 안내를 AI 판단으로 소개하지 않으며, 대상이 미정이면 기존값도 `비교 대상 미정`으로 알립니다. 범위가 없고 기존 항목명과 달라도 원문과 비교 경로를 모두 유지하고 직접 저장한 뒤 확정합니다. 진단이 제공된 실패 후보는 마지막 비교에서 선택한 범위·항목명만 확인할 수 있고, 선택 기록이 확정된 연결은 아니라는 설명을 함께 제공합니다. Pencil 기준 프레임은 `gh180ReviewReasons20260910`입니다.

> 세계관 검토 그룹은 같은 분류·이름으로 모인 후보입니다. 그룹으로 보인다는 사실만으로 같은 주체라고 소개하지 않습니다. 미수정·비교 완료 후보의 응답에 서로 다른 기존 대상 연결이 명시된 경우만 연결 확인을 안내하며, 대상 ID가 없는 신규 후보의 보류 원인은 추정하지 않습니다. 상세 보류 사유 API는 후속 검토 사항으로 남기고 현재 수정·확정 흐름은 유지합니다. Pencil `gh180ReviewReasons20260910`의 묶음 기준 설명과 함께 관리합니다.

> 검토 요약은 반영됨·제외됨·직접 확인을 중심으로 보여 주고 분석 중은 별도 상태로 분리합니다. 자동 반영 보류·수정 저장 후 미확정·발견 후보도 직접 확인에 남으며 후보마다 한 번만 셉니다. 탭·필터·페이지와 관계없이 같은 전체 집계를 사용합니다. 상세 사유는 연결·범위·비교 실패·같은 대상 확인 등의 배지로 구분합니다. 원문·고유명사·설정값은 보존하고 안내는 자연어로 설명합니다. Pencil `gh180DirectReview20260910Desktop`, `gh180DirectReview20260910Mobile`을 기준으로 관리합니다.

> 자동 회차의 개별 비교가 끝나도 회차 자동 반영이 끝날 때까지 해당 후보는 분석 중입니다. 현재 회차의 수정·제외·연결·확정은 잠기고 이전 완료 회차 보류는 개별 검토할 수 있습니다. 열린 수정 창도 입력을 보존한 채 저장만 잠급니다. 필터·페이지에 숨은 분석 후보도 완료까지 갱신하며 완료 후 반복 조회를 멈춥니다. 검증 화면: [캐릭터 320px](screens/gh180-auto-pending-character-320.png), [세계관 320px](screens/gh180-auto-pending-world-320.png), [캐릭터 데스크톱](screens/gh180-auto-pending-character-1280.png), [세계관 데스크톱](screens/gh180-auto-pending-world-1280.png).

> 목록 복귀 버튼은 밝은 보조 버튼으로 표시합니다. GH-194 세계관 상세는 모달의 닫기 버튼으로 목록에 복귀합니다. 흰색 표면·기본 테두리·파란색 안내 글자 토큰을 사용하고 최소 높이 44px, 4.5:1 이상의 명암비, 키보드 초점 표시를 유지합니다.

### GH180 자동 반영 기본값과 공개 체험 안내

랜딩의 일반 소개는 명확한 설정의 자동 반영과 필요한 항목의 직접 확인을 설명한다. 모든 내용을 작가가 확인한 뒤에만 저장한다고 안내하지 않는다. 8단계 예시와 공개 체험은 단일 회차에서 직접 검토를 선택한 흐름임을 명시하며 기존 단계·버튼·결과를 유지한다. 체험 완료에서는 실제 업로드의 자동 반영 기본값과 단일 회차의 전체 직접 검토 선택지를 구분해 알린다. 일반 소개 문구만 갱신하며 레이아웃·동작·원문·확정 예시는 바꾸지 않는다. Pencil 참고: `gh180LandingAutoCopy20260910`.

> 2026-09-11: 직접 해결 가능한 후보 비교 미완료는 `검토 필요`와 `자동 비교를 마치지 못해 대상과 내용을 확인해 주세요.`로 표시한다. 실패 기록은 유지하며 직접 저장 후 확정한다. 수정 불가능한 값은 잠긴 버튼을 누르라고 안내하지 않고 원문 확인·제외를 안내한다. 실제 회차 중단·후속 대기·사용량 부족과 재시도 동작은 바뀌지 않는다. 정상 일반 보류는 `대상·내용 확인 필요`, 해당 반영 방식 필터는 `AI 판단 보류`로 구분한다. 전체 반영·제외·직접 확인·분석 중 집계는 서버 기준을 유지한다.

## 랜딩 하단 스크롤 등장 (2026-10-12)

- 네 장면 제품 소개의 제목·설명부터 원고 보호 안내, 핵심 기능 카드 3개, 주요 서비스 제목·8개 항목, 마지막 체험 CTA, 푸터까지 한 번만 페이드 업한다. 실제 스크롤 컨테이너 `.landing-page`의 아래쪽 64px를 제외한 영역에 15% 진입할 때 시작한다.
- 72px 아래에서 900ms 동안 등장하며 같은 행은 180ms 간격으로 등장한다. 흐림은 2px에서 350ms 안에 해제한다. 되돌아 스크롤해도 다시 숨기지 않는다.
- 모션 감소 설정에서는 지연·이동 없이 표시한다. 키보드 포커스를 받은 영역도 즉시 표시하며, 관찰 API를 사용할 수 없어도 콘텐츠를 숨기지 않는다.
- 상단 영상의 기존 재생 동작과 CTA 목적지는 유지한다. 핵심 기능은 짙은 블루 패널로, 주요 서비스는 2개의 큰 업로드·AI 분석 카드와 3개의 설정 조회 카드로 구성한다. 예정 기능 3개는 별도 제목과 `업데이트 예정` 배지로 구분한다. 모바일에서는 모두 한 열로 읽는다. Pencil 참고: `gh180LandingAutoCopy20260910`의 `scrollReveal` 메타데이터와 2026-10-12 랜딩 카드 대표 프레임.
- GPT로 생성한 원고 트레이·설정 노트 일러스트를 투명 PNG로 사용한다. 대표 프레임은 `landingFriendlyDesktop20261012`, `landingFriendlyMobile20261012`이며 [데스크톱](screens/landing-catalog-friendly-desktop.png)·[모바일](screens/landing-catalog-friendly-mobile.png)에서 확인한다. [생성 프롬프트](../src/assets/landing/friendly-illustration-prompts.md)를 함께 보존한다.
- 주요 서비스와 마지막 체험 CTA 사이에는 `캐치홀을 만드는 마음`을 둔다. 웹소설 독자로서 작가의 설정 관리 수고를 줄이려 시작했다는 제작자의 이야기를 담으며 각 문단이 순서대로 나타난다. 마지막 체험·회원가입 동선은 유지한다. Pencil 프레임: `landingReaderStory20261012`.

## 랜딩 영상 Hero (NVM-321)

`/landing`의 기존 첫 화면을 교체한다. 새 라우트를 만들지 않는다.

- 설정 추출 장면의 안내는 `작성한 원고를 업로드하면 / 캐릭터와 세계관 설정을 추출해요.`로 표시한다.
- 데스크톱: 여백·둥근 모서리가 있는 작가 장면 → 스크롤/드래그로 확장·영상 진행 → 노트북 마지막 프레임 → 25화 원고 → 원고 주변의 설정 6개 → 종류별 확정 → 체험·무료 시작 CTA → 기존 제품 데모와 하단 소개. 같은 스크롤 위치에서 같은 장면을 표시한다.
- 모바일(680px 이하): 첫 화면 영상 일반 재생 → 같은 위치에서 25화 원고 표시 → 세계관·캐릭터·마법 설정 6개가 세로로 순차 추출 → 종류별 확정 → 완료 문구와 체험·무료 시작 CTA → 기존 제품 소개. 영상 이후 약 18초의 시간 기반 진행이며 스크롤 위치와 연결하거나 자동 스크롤하지 않는다. 영상과 추출의 일시정지·재개, 직접 확정, 전체 다시 보기를 제공한다. 모달·탭 비활성 시 진행을 멈춘다.
- 모션 감소: 자동 재생·스크롤 애니메이션 없이 수동 재생과 정적 장면 탐색을 제공한다. 모바일 영상이 끝난 뒤 추출 재생 버튼은 숨기고 종류별 수동 확정과 완료 후 다시 보기만 제공한다.
- 백그라운드 탭에서 처음 열면 영상 시작을 보류하고 탭이 보일 때 재생한다. 이미 재생 중이던 탭을 숨기면 멈추며, 복귀 후에는 사용자가 직접 재개한다.
- 높이가 낮은 데스크톱에서도 설정 본문·상태 글자의 최소 표시 크기를 유지하고, 오른쪽 두 카드의 간격은 실제 카드 높이를 기준으로 확보한다.
- 영상 탐색·설정 확정은 소개용 로컬 상태이며 API·로그인·설정 DB를 변경하지 않는다. CTA는 기존 `/demo`, `/login`, `/signup` 동선을 유지한다.

> 최신 main 통합: 영상 Hero의 장면·CTA 시점은 유지하며 서비스 신뢰 안내만 `필요한 내용만 직접 확인`으로 맞춘다. 기존 범위 병합 바로가기는 같은 판단의 모든 후보가 자동 저장 대기를 벗어난 뒤에만 사용한다.

## GH194 공용 대표 이미지 선택

`이미지 변경 → 내 이미지`에서 보관함 생성/복구키 보관 → 암호화 업로드 → 선택/저장으로 이어진다. 재방문 시 복구키로 잠금을 풀며, 업로드·삭제 중에는 창 닫기와 탭 전환을 막는다. 사용 중인 이미지 삭제는 거절하고 대표 이미지 변경을 안내한다. [개인 이미지 흐름과 보호 범위](private-world-images.md).

분류 선택 → 대상 카드 목록(썸네일·이름·설정 개수) → 상세 모달 → 이미지 변경 → 같은 분류 장르 추천(전체 도감 전환 가능) → 검색/선택 → 이미지 저장 → 상세 모달. 기본 이미지 선택으로 연결을 해제할 수 있다. 이미지 저장은 설정 내용·설정 version·분석 상태를 바꾸지 않는다.

`settingId`를 유지한 채 `modal=world-setting-image`를 열고, 이미지 창을 닫으면 modal만 제거해 상세로 돌아간다. 상세를 닫으면 기존 목록의 검색·정렬·페이지·스크롤·초점이 유지된다. 충돌은 초안을 보존하고 최신 조회 후 사용자가 다시 저장한다. `/demo`에는 API 호출·실제 이미지 변경을 추가하지 않는다.

### GH194 장르 이미지 연결

작품 장르 → 테마별 분류 8칸 → 대상 목록/상세의 기본 그림 7종 → 이미지 변경의 `장르 추천`으로 이어진다. `전체 도감`은 다른 장르의 공용 사진까지 같은 분류 안에서 선택하게 한다. 작품 장르 수정은 미선택 기본 그림과 추천을 갱신하고 수동·개인 선택은 유지한다. [구현·검증](world-image-themes.md).

### GH194 저장된 자동 이미지 선택 (2026-09-17)

캐릭터·세계관의 자동 사진은 서버가 확정/수정 시 연결해 저장한다. 세계관 이미지 모달에서도 대상 이름에 따른 자동 선택 복귀와 분류 기본 이미지 고정을 구분한다. 수동 도감·개인 이미지는 기존과 동일하고 409에는 초안을 유지한다. 조회마다 추가 매칭/LLM 호출은 없다.


### GH215 랜딩·공개 체험 검토 화면 동기화

후보 검토의 선택 저장은 최종 확정 전 초안이다. 세계관의 단순 추가·포함/별도 저장·병합/교체 카드는 기존처럼 초안을 즉시 저장한다. 대상 연결·새 등록은 로컬 선택 후 기존 인라인 폼의 ‘이 내용으로 검토 완료’에서 명시적으로 확인한 뒤 저장하며, `CONFLICT`의 기존 명시 확인도 유지한다. 서버가 저장한 초안을 확인하면 완료 요약으로 접고 기존 ‘수정’에서 다시 검토한다. 원래 추출값에서 다시 계산하고 변경한 대상의 현재값만 비교한다. 비교 실패의 수동 검토는 내용과 선택지를 먼저 보여 주고 수정 폼은 필요할 때 연다. 좌우 비교의 경로·본문은 같은 높이로 맞춘다. 데스크톱에서 긴 상세→짧은 상세로 대상을 바꿔도 현재 스크롤 위치를 유지하며, 위로 이동·창 크기·조회 조건 변경 때 임시 최소 높이를 해제한다. [후속 원인 분석·검증](review-clear-blue.md).

랜딩의 8단계 중 4단계(신규 세계관)와 5단계(캐릭터 비교·확정)는 `LandingReviewScene`이 실제 `WorldKeyDiffRow`와 `CandidateDetail`을 렌더링합니다. 사진 제목·변경 diff·그룹 확정을 사용하며 읽기 전용 영역은 `inert`입니다. 기존 8단계·키보드 탐색·자동 재생과 축소 모션 설정은 유지합니다. 두 단계의 구형 화면 배경 이미지도 제거했습니다. 영상 Hero의 영상·스크롤 연출은 유지하고 추출 카드의 사진·청색 테마·그룹 확정 문구를 새 검토 화면에 맞췄습니다. 모바일 랜딩의 읽기 전용 검토 예시는 사진 제목·diff·선택을 크게 보여 주도록 보조 액션과 근거 펼치기를 생략하며 실제 검토 화면과 공개 체험은 전체 기능을 유지합니다.

공개 `/demo`의 후보 상태와 입력은 컴포넌트 메모리 안에서만 바뀝니다. work ID를 전달하지 않아 실제 후보·도감·사진 API를 호출하지 않고 번들 기본 이미지를 사용합니다. 결과 DB·원문 근거·변화 이력·회원가입·다시 체험하기 흐름은 유지합니다. 320px/1280px 브라우저 캡처는 `docs/screens/gh215/landing-*`와 `demo-*`이며 fixture 예시입니다. 실제 운영 데이터 캡처가 아닙니다.

### 제품 미리보기 표시 방식 변경 (2026-10-12, 보관된 중간 시안)

사용자 피드백에 따라 단계별 장식 이미지·세로 아코디언을 제거했다. 상단 8개 탭과 아래 전체 너비의 단일 활성 화면으로 탐색하며, 단계별 제목·짧은 설명을 함께 보여준다. 1024px 이하에서는 탭을 4열×2행으로 표시한다. 호버만으로 장면을 바꾸지 않고 클릭·포커스·방향키·Home/End로 선택한다. 자동 순환은 6초이며 hover/focus/수동 일시정지 및 모션 감소 대응은 유지한다. 제품 예시의 데이터와 직접 체험 `/demo` 흐름은 변경하지 않는다.

- [데스크톱 미리보기](screens/landing-showcase-desktop.png) · [320px 미리보기](screens/landing-showcase-mobile.png)
- [독자의 마음으로 시작한 캐치홀 이야기](screens/landing-reader-story-desktop.png)

### 네 장면의 제품 이야기로 재구성 (2026-10-12, 최종 사용자 선택)

앞선 8단계 미리보기는 이 구성으로 대체한다. Craft의 친근한 문서 연출과 Linear의 핵심 화면 확대 방향을 사용자가 승인했고, 이전 구조를 유지할 필요가 없다고 명시했다. 최신 제품 컴포넌트를 `/demo`의 가상 데이터로 실행해 캡처했다.

1. **원고에서 발견**: 현재 원문 화면과 해당 원고에서 추출된 에단 렌의 직업을 함께 표시한다.
2. **원문과 함께 확인**: 실제 캐릭터 검토의 기존값·제안값·현재 반영/이력 선택·펼친 원문 근거를 보여준다. 모바일은 모바일 UI 캡처를 사용한다.
3. **나만의 설정집**: 현재 캐릭터 상세와 세계관 상세의 주요 내용을 겹쳐 배치한다.
4. **변화의 기록**: 현재 타임라인의 직업 필터·6화/1화 값과 원문 근거 버튼을 보여준다. 체험 링크는 `/demo`로 이동한다.

네 장면 모두 독립적인 scroll reveal이며 자동 순환 없이 읽는 위치를 유지한다. 캡처는 소개용이며 실제 체험·API 계약은 변경하지 않는다. 이전 미니어처 컴포넌트와 전용 스타일을 제거했다.

최종 화면 기록: [원고](screens/landing-product-extract-desktop.png) · [검토](screens/landing-product-review-desktop.png) · [설정집](screens/landing-product-library-desktop.png) · [이력](screens/landing-product-history-desktop.png) · [모바일 검토](screens/landing-product-review-mobile.png). `design/catchhole.pen`에 동일한 네 장면의 데스크톱·모바일 프레임을 반영했다.

### 2026-10-12 공개 체험 세계관 상세 안내 수정

세계관 상세창이 열린 상태에서 뒤에 가려진 목록 카드를 강조하지 않는다. `settingId`로 상세 열림을 구분하며, 거꾸로숲이 아닌 대상에서는 현재 상세의 닫기 버튼과 「상세를 닫고 안내를 이어가세요」를 안내한다. 닫은 뒤 목록의 거꾸로숲 카드, 거꾸로숲 상세 안에서는 귀환문의 조건 원문 근거 순서로 안내한다. 자동 스크롤·초점 이동이나 실제 API·저장소 변경은 없다.

Workflow: 백야 원정대/무저갱 관문 상세 탐색 → 현재 상세 닫기 → 거꾸로숲 목록 카드 → 귀환문의 조건 원문 근거.

[데스크톱](screens/demo-world-guide-desktop.png) · [모바일](screens/demo-world-guide-mobile.png). 전체 공개 체험 E2E 5개 통과: 마우스·키보드·모바일 안내 대상 위치, 상세 닫은 뒤 안내 복귀, 기존 체험 완료·초기화·API 호출 없음 유지.

### 2026-10-12 결과 탐색 → 체험 완료 (동작 유지, 시각 시안은 아래 최종본으로 대체)

결과 탐색에 들어오면 안내 카드 하단의 `체험 마치기`를 항상 제공한다. 특정 캐릭터·세계관·원문 근거를 선택하거나 펼쳐 놓을 필요가 없다. 상세창이 열린 상태에서도 누를 수 있으며 완료 전환 시 상세 선택 URL을 제거한다. 결과 탐색 안내 단계는 4/5로 표시하고 완료 화면에서 마지막 단계가 활성화된다. 기본 후보 확정·세계관 수정·근거 부족 제외까지의 체험은 유지한다.

완료 화면은 연보라 바탕의 두 영역이다. 왼쪽은 완료 안내와 회원가입/재체험, 오른쪽은 이번 원고의 확정·수정·제외 기록이다. 수정한 세계관 문장은 메모리의 실제 체험 입력값을 사용한다. 모바일은 한 열이며 자동 반영 기본 정책과 가상 데이터 안내를 유지한다.

Workflow: 후보 판단 완료 → 결과 자유 탐색 → 언제든 체험 마치기 → 내 작품으로 시작하기(`/signup`) 또는 다시 체험하기(초기 원고).

[완료 데스크톱](screens/demo-complete-1280.png) · [완료 모바일](screens/demo-complete-320.png).

### 2026-10-12 완료 안내 유지 (중앙 CTA 시안은 아래 최종본으로 대체)

- `viewedWorldEvidence`는 귀환문의 조건 원문을 한 번 확인한 사실이며, 현재 펼침 상태인 `expandedWorldEvidence`와 별도로 메모리에 유지한다. 근거/상세를 닫거나 다른 대상·탭을 봐도 「체험을 모두 마쳤어요」「자유롭게 더 둘러보셔도 좋아요」와 안내 완료 표시를 유지한다. 이후 대상·탭의 안내 강조는 종료한다. 자동 전환하지 않고 `체험 마치기`를 직접 눌러 결과 화면으로 이동한다. 재체험·새로고침만 확인 이력을 초기화한다.
- 앞선 보라색 좌우 카드 시안은 폐기했다. [Linear](https://linear.app/)의 실제 마지막 CTA에서 확인한 중앙의 큰 두 줄 제목·나란한 pill 버튼을 밝은 CatchHole 화면에 적용한다. [Craft](https://www.craft.do/ko)의 문서와 CTA 주변 여백을 참고한다. 따뜻한 중립 바탕, 큰 외곽 카드 없음, 아래쪽 기록 영역의 가는 가로·세로 구분선으로 구성한다. 모바일 결과는 세로로 읽는다. 타사 로고·이미지·카피는 복사하지 않았다.
- 이번 체험의 확정·수정·제외 결과와 사용자가 수정한 세계관 문장, 회원가입·재체험, 자동 반영 정책·가상 원고 고지는 유지한다.

Workflow: 세계관 원문 확인 → 완료 안내를 유지하며 자유 탐색 → 사용자가 체험 마치기 → 중앙 CTA와 검토 기록 → 회원가입 또는 재체험.

[완료 안내](screens/demo-finish-guide-desktop.png) · [완료 화면](screens/demo-complete-1280.png) · [모바일 완료](screens/demo-complete-320.png).

### 2026-10-12 최종 승인 방향: 생성 이미지 중심의 완료 화면

사용자 요청에 따라 내장 GPT 이미지 생성으로 `catchhole-story-world-v1.png`를 제작하고, 종이책에서 세계관이 펼쳐지는 구도를 완료 화면에 적용했다. 데스크톱은 그림 왼쪽 여백에 실제 제목·설명·CTA를, 모바일은 제목·CTA 아래 그림을 배치한다. 크림 바탕과 세이지 버튼은 이미지의 색을 따른다. 문구와 버튼은 이미지에 포함하지 않고 접근 가능한 HTML로 구현했다.

이미지 적용 후 사용자가 상단 디자인을 승인하고 아래 체험 기록 제거를 요청했다. 따라서 확정·수정·제외 요약과 그 영역의 자동 반영 안내를 제거했다. 가상 원고·저장 안 됨 고지는 그림 아래 한 줄로 유지한다. 실제 체험 단계의 수정값, 자유 탐색 완료 안내, 회원가입·재체험 동작은 유지한다. 앞선 중앙 CTA 및 검토 기록 시안은 이 버전으로 대체한다.

Workflow: 완료 안내를 유지하며 자유 탐색 → 사용자가 체험 마치기 → 이미지와 완료 CTA → 회원가입(`/signup`) 또는 처음부터 재체험.

대표 프레임: `demoCompleteDesktop20261012`, `demoCompleteMobile20261012`.


### GH241 챗봇 질문 입력 상태 보완 (2026-10-14)

질문 접수 성공 후 출처 회차 입력을 비워 다음 질문으로 자동 계승하지 않는다. 접수 응답 유실 시 같은 요청의 범위·멱등 키는 보존한다. 답변이 도착했어도 `SETTLEMENT_PENDING`이면 정산 완료까지 새 질문과 재시도를 잠그고 2초 상태 조회를 유지한다. 공통 계약은 [일회성 대화 문서](chat-sessions-v1.md)를 따른다. 기능 활성화·운영 배포를 의미하지 않는다.

답변 제한 안내가 하나면 바로 읽고, 여러 개면 `답변에서 확인할 점 N가지` → 펼치기 → 전체 안내 확인 → 접기로 이동한다. 정확히 같은 문장만 한 번 표시하며 서로 다른 안내와 본문·원문은 그대로 유지한다. 펼치기/접기는 키보드로 조작하고 초점을 유지한다. 근거 확인 → 직접 근거별 조회 → 질문 재검증 순서이고, 일부 직접 근거 조회 실패는 실패 건수 안내와 다른 인용을 함께 표시한다. 질문 재검증 실패·실행 변경이면 인용을 표시하지 않고 재확인을 안내한다.

본문의 `근거 N`과 근거 창의 번호를 일치시킨다. 직접 근거 순서 다음에 검색 인용 순서를 잇고 일부 근거를 읽지 못한 경우에도 원래 번호를 유지한다.


### GH241 대화방 탐색과 스크롤 보완 (2026-10-15)

진행 중인 대화를 드롭다운 대신 본문 옆 방 목록에서 선택한다. 각 방은 생성 시각과 질문 수로 구분하며 선택한 방을 강조한다. 폭 1,100px 이하에서는 목록을 접고 펼칠 수 있고 상단 `새 대화`는 유지한다. 제목·미리보기를 만들기 위한 추가 API나 본문 저장은 없다. 종료 또는 마지막 질문·답변 후 2시간 삭제 정책은 같다.

다른 방을 선택하면 질문 수 기준 마지막 메시지 페이지를 연다. 질문 접수 성공 시 진행 중인 첫 목록 조회까지 취소하고 방 목록을 재검증하며, 정상 세션 조회로 확인한 질문 수를 목록 캐시에 반영한다. 이전 목록 요청의 늦은 응답이 새 숫자를 덮지 않으며 질문 수를 임의로 더하지 않는다. 같은 방 재선택과 명시적인 페이지 URL·새로고침은 읽던 페이지를 보존한다. 새 질문·재시도 잠금은 현재 페이지뿐 아니라 서버의 대화 전체 진행 상태를 확인한다. 과거 사용량 부족 기록을 다시 읽는 것만으로 모달을 열지 않고, 관측한 진행 요청이나 직접 접수·재시도한 요청에서 새 사용량 부족 실패가 확인될 때만 한 번 안내한다.

워크스페이스 메뉴 순서는 원고 목록 → 작품 설정 → 분석 목록 → 챗봇 → 오류 리포트 → 그래프 뷰(관계도)다. 챗봇의 좌측 메뉴는 남은 화면 높이까지 이어진다. 입력창의 상시 Enter/Shift+Enter 설명은 제거하되 기존 키보드 동작과 한글 조합 처리는 유지한다.

모바일 전체 화면 작품 메뉴는 다이얼로그로 열어 배경 조작을 막고 초점을 메뉴 안에 유지한다. Escape나 닫기로 종료하면 열기 버튼에 초점을 돌려준다. 직접 근거의 값은 `조회한 설정값`으로 원문 인용과 구분해 보여주며, 직접 입력·과거 이력도 반환된 값을 표시하고 긴 값이 생략됐으면 이를 안내한다.

대화 진입·페이지 전환·본인 새 질문 접수 시에만 해당 턴으로 한 번 이동한다. 접수 성공 뒤 질문 수 조회가 실패하면 접수된 질문 ID를 보관하고, 새 성공 조회로 회복된 뒤 한 번 이동한다. 같은 질문을 다시 전송하지 않으며 그 전에 사용자가 페이지·방을 바꾸면 자동 이동을 취소한다. 같은 페이지에서 새 질문으로 이동할 때는 URL 이력을 교체해 뒤로가기 단계를 쌓지 않고, 실제 메시지 페이지 전환은 기존 이동 이력을 유지한다. 2초 주기 조회나 답변 갱신·완료는 읽던 위치를 보존한다. 맨 아래로 스크롤한 뒤 마지막 질문으로 되돌아가지 않으며, 접수 확인·실패 재시도는 같은 질문을 중복 생성하지 않는다.

서버의 고정 제외 안내 중 `관련 설정이 없는 N명/개` 집계만 생략한다. 미검토·판단 보류 등 답변 의미에 영향을 주는 제한은 남기고 일반 답변·설정값·인용문은 바꾸지 않는다. 앞선 10월 14일의 모든 제한 문장 표시 규칙보다 이 좁은 예외를 우선한다.

Workflow: 챗봇 진입 → 다른 방의 마지막 페이지 선택 또는 새 대화 → 대화 전체 진행 여부 확인 → 질문 접수 → 해당 질문으로 1회 이동 → 답변을 읽는 동안 주기 갱신에도 위치 유지 → 다른 방 선택 또는 대화 종료.

Pencil `PEIta`는 방 목록과 스크롤 계약을 반영한 상호작용 대표 프레임이다. 기존 Post-MVP 시안 `N0gSOX`는 후속 설계 참고용으로 보존하며 현재 제공 기능의 근거로 사용하지 않는다. 실제 반응형 화면은 구현 브라우저 검증을 따른다.

## GH260 관계도 — 현재 설정 기반 가족 관계

ON 화면에서 목록 밖 관계 직접 링크도 양쪽 인물·관계 종류·시점·상태를 표시한 뒤 근거와 철회 액션을 제공한다. 현재 대기 개수, 보고 있는 검토·관계 목록과 열린 상세는 5초 간격 및 창 복귀 시 갱신해 다른 창의 확정·제외·철회를 반영하며, 목록이 줄어들면 마지막 유효 페이지로 이동한다. 숨겨진 창의 주기 조회는 멈춘다. 후보 저장 성공 응답을 상세 캐시에 반영해 본인의 저장을 외부 변경으로 오인하지 않으며, 재시도 이후 정상 처리 상태가 확인되면 이전 요청 오류를 지운다.

관계 화면은 기본 ON이며 가족 종류의 `/dashboard?workId=<id>&nav=graph&relationMode=family`로 자동 반영 가족 관계와 별도의 확인 필요 후보를 조회한다. 일반 `nav=graph`의 기본은 인물 관계도이고 명시적인 가족 상세 링크의 호환은 유지한다. `VITE_RELATIONSHIP_WORKSPACE_ENABLED`가 정확히 문자열 `false`일 때만 OFF이며 미설정·빈 문자열·그 외 값은 ON이다. OFF에서는 기존 그래프 뷰·작품 설정 관계도의 업데이트 예정 안내를 유지하고 관계 직접 주소는 캐릭터 설정으로 replace하며 관계 API를 호출하지 않는다. ON에서는 작품 설정의 가족 관계 탭을 중복 노출하지 않고, 이전 `nav=settingDB&tab=relations` 및 nav 없는 `tab=relations` 링크의 작품·보기·페이지·후보·관계·원문 선택을 유지해 새 주소로 replace한다. 모바일은 같은 상태를 native select로 전환한다. 현재 대기 수는 PENDING 후보 pagination 집계이며 기존 설정 검토와 합치지 않는다.

ON에서도 `현재 설정에서 관계 찾기` 상시 버튼은 없고 FAILED 안내의 `관계 정리 다시 시도`만 유지한다. Backend 자동 후처리·API·DB는 UI 플래그와 무관하게 유지한다. 운영의 기존 데이터는 2026-10-21에 별도 일회성 백필을 완료했으며 화면 진입·플래그 변경·머지는 백필을 실행하지 않는다. 기존 편집·근거 확인 계약과 서버 권한 검증을 유지하고 가족 종류 안의 기본 보기로 GH261 가계도를 제공한다. 기본 E2E는 ON 가족 관계 목 테스트를 포함하고 명시적 `false`의 OFF 검증은 별도 CI로 실행한다. live 테스트는 격리된 localhost API·DB·전용 계정 설정이 있어야 실행한다. 아래 화면 흐름의 목록·후보·재시도는 ON 전용이며 상세 URL·동시 변경·날짜별 검증은 [가족 관계 계약](family-relationships.md)을 따른다.

```mermaid
flowchart LR
  address[relationMode=family 또는 이전 가족 상세 링크] --> flag{관계 화면 플래그 ON?}
  flag -->|OFF · replace · 관계 API 미호출| characters[캐릭터 설정]
  flag -->|ON · 이전 링크 선택 유지 · replace| entry[가계도 종류 · relationMode=family]
  entry --> tree[가계도 · 가족 내부 기본 보기]
  tree --> list
  tree -->|등록 인물 선택| profile[기존 캐릭터 프로필 모달]
  tree -->|프로필 미등록 인물 선택| mention[가족 설정과 접힌 원문 근거]
  tree -->|관계 선택| evidence
  entry --> candidates
  settings[현재 캐릭터 설정 저장] --> process[Backend 가족 관계 정리 · UI 플래그와 독립]
  process -->|명확한 관계| list[가족 관계 목록]
  process -->|대상·의미·시점 확인 필요| candidates[확인·연결]
  candidates -->|상대 이름과 관계를 읽고 행 선택| pair[두 인물 그림 · 관계 방향과 프로필 등록 여부]
  pair -->|상대 인물 카드 클릭| link[같은 인물의 프로필 직접 선택 · 저장 전]
  pair -->|확인 필요 또는 판단 변경| review[공통 가족 판단 세 선택]
  pair -->|명확한 관계 · 연결 없이 돌아가기| leave
  mention -->|프로필 연결 · 선택 사항| pair
  mention -->|관계 내용 수정| edit[상대가 어떤 가족인지 선택 · 보조 입력 분리]
  mention -->|원문 근거 펼침| quotes[출처와 실제 인용문 바로 표시 · 현재 설정 중복 없음]
  pair -->|원문 근거 펼침| quotes
  quotes -->|전체 원문 보기| original
  review -->|실제 가족이에요 · 판단 저장| judged[ASSERTED 저장 · 표시 자격 재조회]
  review -->|가족이 아니에요 · 판단 저장| dismiss[후보만 제외 · 기존 설정 유지]
  review -->|아직 모르겠어요 · 판단 저장| uncertain[UNCERTAIN 저장 · 후보 유지 · 가계도 제외]
  review -->|선택 취소| pair
  pair -->|목록 복귀| leave[저장 없이 돌아가기]
  judged --> ready[저장된 판단과 선택한 프로필 확인]
  link -->|그림의 상대 카드로 복귀| ready
  ready -->|대상 선택됨 · 의미와 시점 확인됨| apply[프로필 연결하기 또는 가계도에 반영하기]
  ready -->|가족 의미 확인이 남음| review
  edit --> apply
  edit -->|수정 내용만 저장| save[관계 내용만 저장 · 후보 유지]
  apply --> mutation[필요한 수정 저장 → 응답 검증 → 관계 확정]
  mutation -->|성공| tree
  mutation -->|충돌·실패| retry[입력 보존 · 저장 성공 여부 안내 · 근거 재확인]
  retry --> apply
  list -->|두 이름과 역할·상태를 읽고 행 선택| evidence[행 아래 설정·출처·실제 인용문 즉시 표시]
  evidence -->|같은 행 다시 선택| list
  evidence -->|전체 원문 보기| original[기존 Fact 원문 모달]
  evidence -->|이 연결 삭제| withdraw[프로필·원문 유지와 연결 삭제 영향 확인]
  withdraw -->|삭제하기| withdrawn[가계도 연결 제외 · 철회 이력 유지 · 자동 복원 보류]
  process -->|실패 · 화면 ON| reprocess[FAILED 안내의 관계 정리 다시 시도]
  reprocess --> process
```

GH261의 `familyFocus`는 활성 인물의 연결 가족 전체, `familyHistory=true`는 유효한 과거 관계 포함이다. 가계도 검색/인물 선택·표시 상한 안내·근거 조회·전체 보기·viewport 유지 및 실제 API 검증은 [가족 관계 계약](family-relationships.md)의 GH261 절을 따른다. Pencil 동기화는 2026-10-19 연결 실패로 대기하며 실제 브라우저 캡처와 이 문서를 먼저 갱신했다.

가계도에서 이름을 입력하면 일치하는 인물 카드를 진한 파란색과 `검색 결과`로 강조한다. 등록 인물의 검색 결과 또는 디렉터리 선택은 기존 `familyFocus`로 이어지고 해당 카드를 `중심 인물`로 강조한다. 미등록 검색 결과는 기존 근거 열기로 유지한다. 검색을 지우면 검색 강조만 사라지고 `작품 전체 보기`는 중심 인물 강조도 해제한다. 강조는 화면 배치나 확대·이동을 바꾸지 않는다.

2026-10-19 사용자 행동 교정: 위 단일 목적 버튼 흐름은 이전의 `수정 저장` → `관계에 반영` 두 버튼을 대체한다. SDK 요청과 최종 서버 검증은 분리된 채 유지한다. `확인·연결`의 현재 페이지를 관계 확인/선택적 프로필 연결로 구분하며 프로필만 없는 관계에는 가족 여부를 다시 묻지 않는다. 시점 미상은 직접 입력으로, 나머지 세부 수정과 원문은 펼침 영역으로 제공한다. `displayableAsMention`을 실제 현재 화면의 표시 여부로 해석하지 않고, 후보 판단 저장 후에도 서버의 표시 자격을 다시 따른다. 완료·제외 상태에는 과거 판단 행동을 남기지 않는다.

같은 날 후보 편집의 첫 화면을 두 인물 그림으로 정리했다. 부모는 위·자녀는 아래, 배우자·형제는 같은 높이에 놓고 이름과 프로필 등록 여부를 각 카드에서 읽는다. 의미가 불확실한 관계는 배치를 유지하면서 점선·`확인 필요`로 구분한다. 상대 카드의 `프로필 연결`로 선택 목록을 열며, 닫기·선택 뒤 카드로 초점을 돌린다. 새 선택은 `연결할 프로필 · 저장 전`이며 명시적 반영 전에는 저장 요청을 보내지 않는다. 별도 상대 인물 행과 중복 관계 요약을 제거하고 실제 설정은 그림 아래 짧게, 자세한 근거는 접어서 제공한다. 가계도에서 여는 미등록 인물 근거 상세의 관계 문장 → 실제 설정 → 원문 흐름은 유지한다.

후보 목록은 `확인할 가족 관계`와 `가족 프로필 연결`로 나누고 연결에는 별도 `선택 사항` 표기를 둔다. 큰 독립 카드와 가운뎃점으로 나열한 이름·방향·현재 시점 대신, 한 목록의 행에서 상대 이름을 강조하고 `비요른의 부모`처럼 관계를 읽게 한다. 필수 확인은 관계 문장에 `관계 확인`과 보류 사유를 붙이며 과거·시점 설명·세부 유형은 필요한 행에 보존한다. 행 전체 클릭 → 두 인물 그림 → 판단 또는 선택 → 명시적 반영으로 이어진다. 목록 복귀는 실행한 행으로 초점을 돌리고, 반영되어 사라졌으면 목록 제목이나 현재 보기 조작을 사용한다. 성공한 처리 결과는 표시하지 않으며 처리 중·실패 안내는 유지한다.

확정 가족 관계 목록은 흰 목록의 구분선을 유지하며 두 이름을 동등하게 표시한다. 부모는 왼쪽·자녀는 오른쪽이며 `CHILD_OF`는 응답의 인물 순서를 반대로 배치한다. 배우자·형제자매는 두 이름 사이의 동등한 연결로 읽고, 역할은 응답의 종류만 사용해 성별을 추정하지 않는다. 반영됨·재검토·보관·철회 상태는 별도 메타 정보 줄에서 확인한다. 유효하지 않은 항목은 `관계 기록`으로 구분하며 과거·시점 설명·세부 유형을 유지한다. 행 전체 선택 → 해당 행 아래 설정·출처·실제 인용문 표시 → 필요할 때 전체 원문 모달 또는 연결 제외 확인 → 같은 행으로 접기 흐름이다. 페이지 밖 직접 링크와 가계도에서 선택한 관계에도 같은 요약과 근거를 표시한다. 성공한 처리 결과는 가족 관계 목록에서도 표시하지 않고 기존 페이지·선택 URL·동시 변경 보호를 유지한다.

펼친 근거에서는 ID로 확인되는 소유자를 `인물 이름의 가족 설정`으로 표시하고 현재 프로필·이전 근거·직접 수정 상태를 함께 읽게 한다. 양쪽 인물 이름과 근거 ID가 대응되지 않으면 일반 근거 제목을 유지한다. 확정관계를 펼칠 때 기존 Fact 근거 API로 인용문을 직접 가져오며 설정과 인용을 중첩 카드 없이 놓는다. 원문 로딩·실패·빈 인용을 구분하고 작은 `전체 원문 보기`로 기존 모달을 연다. 후보와 미등록 인물도 원문 영역을 펼칠 때 출처와 실제 인용문을 바로 표시하며, 위쪽의 현재 설정을 반복하는 중첩 카드는 두지 않는다. 원문 영역이 닫혀 있을 때는 조회하지 않고 이전 근거 경고와 구조화 현재 설정의 충돌 표시는 유지한다.

2026-10-19 후속 교정: 관계 수정은 상대 이름과 `기준 인물에게 어떤 가족인가요?` 질문부터 시작하고, 원문 이름·세부 관계·설정의 의미와 시점·수정을 저장하는 행동을 분리한다. 후보 제외와 현재 설정 재조회도 각 안내와 함께 따로 둔다. 확정관계의 `이 연결 삭제` → 영향 확인 → `삭제하기`는 기존 철회 API를 사용하며 프로필·원문을 바꾸지 않는다. 연결을 가계도에서 제외하고 철회 이력을 유지하며 같은 관계의 자동 복원을 보류한다. 작품 속 이혼·관계 종료와 구분하고 새 API·LLM 책임·기본 OFF 정책 변경은 없다.


### GH261 가계도 가시성 교정 — 2026-10-19

관계도 ON → 인물 중심 가계도 → 한 관계의 선/표기는 기존 근거 상세로 이동, 여러 관계의 공유선은 `선택한 가족 연결` 목록 → 인물 쌍의 관계 선택 → 기존 근거/원문. 근거 닫기는 선택 목록 버튼으로, 가족 연결 닫기는 공유선 버튼으로 초점을 돌린다. 모바일은 장식 없는 이름 카드로 동일한 부모·자녀 구조를 보여 준다. 큰 관계 설명 상자와 중복 형제 선을 반복하지 않는다.


### GH261 성공 안내와 원문 펼침 후속 교정 — 2026-10-19

모든 관계 보기에서 `SUCCEEDED` 처리 결과와 접힌 최근 결과 요약을 제거한다. 처리 상태 조회·완료 후 갱신, 현재 확인·연결 집계, 처리 중·실패·미처리 안내와 오류 복구는 유지한다. 후보·미등록 인물의 원문 영역은 펼침 → Fact 근거 조회 → 출처·인용문 바로 표시 → 필요할 때 전체 원문 모달 순서다. 닫혀 있을 때 미리 조회하지 않고 현재 설정은 위쪽에서 한 번만 표시하며, 이전 근거 경고·빈 인용·실패·재시도를 보존한다. 이 흐름은 앞선 성공 요약 접기와 개별 근거 버튼을 다시 누르는 동선을 대체한다.


### GH261 가족 판단 통일 — 2026-10-20

두 인물 그림 아래에 가족 판단을 한 번만 둔다. 명시된 가족 후보는 상태행과 `판단 변경`, 다른 판단값은 펼쳐진 선택 영역으로 시작한다. `실제 가족이에요`·`가족이 아니에요`·`아직 모르겠어요` 선택 후 `판단 저장`을 누른다. 아직 모름은 실제 `UNCERTAIN` 저장으로 후보를 유지하고 가계도에서 제외하며, 가족 선택도 프로필 연결이나 확정을 자동 실행하지 않는다. 선택만으로는 저장하지 않고 목록 복귀는 초안을 버린다. `선택 취소`는 판단 선택만 되돌리고 다른 초안은 보존한다.

판단 저장에는 저장된 관계 필드와 선택한 판단, 명시적으로 선택한 근거만 사용한다. 미저장 프로필·관계·시점은 별도의 저장·반영으로 처리하고 판단 편집 중에는 잠근다. 기존 상세 수정의 다섯 값 의미 선택창과 중복 제외 액션은 제거한다. 최신 근거 재조회·명시 선택과 버전 충돌·부분 성공·인증 보호는 유지한다. 이 흐름은 앞선 `나중에 확인하기` 무저장 보류와 대상 없는 `관계 판단 저장` 흐름을 대체한다.


2026-10-20 관계 수정 행동 후속 교정: 펼친 입력 → `변경사항 저장`의 진한 주 버튼 → 구분선 아래 `최신 설정 불러오기`의 보조 버튼 순서로 읽는다. 재조회 옆에는 입력 유지 안내만 둔다. 충돌 안내에서도 같은 최신 설정 버튼을 사용하고 이후 명시적 근거 선택·저장 흐름은 유지한다. 모바일은 두 버튼을 한 열 전체 너비로 제공한다. 이전의 `수정 내용만 저장`·`현재 설정 다시 확인` 문구를 대체하며 API 호출이나 가족 판단/프로필 연결 의미는 바꾸지 않는다.

2026-10-20 최신 설정 자동 조회 후속 결정: 앞선 상시 `최신 설정 불러오기` 버튼을 제거한다. 편집 진입·근거/후보 변경 감지·저장 충돌 → 최신 후보와 근거 자동 조회 → 필요한 경우에만 변경 내용 확인·근거 선택 → 명시적 저장 순서다. 조회 실패 때만 `다시 시도`를 보여 준다. 외부 수정의 `변경 내용 확인`은 이미 읽은 최신 기준을 채택하며, 입력한 필드와 선택한 근거는 유지한다. 정상 상태의 근거 선택은 접힌 영역에 두며 조회·확인만으로 저장하거나 AI 분석을 요청하지 않는다.

같은 날 후속 결정으로 정상 상태의 `근거 선택` 버튼도 제거한다. 평소 편집 하단은 변경사항 저장 → 원문 근거 보기 순서다. 기존 근거의 변경·누락·선택 인물 불일치가 있을 때만 자동으로 확인 영역을 열고, 선택·제거 후에도 저장 성공까지 유지한다. 저장 후 문제가 해결되면 다시 정상 화면으로 돌아간다.

2026-10-20 연결 안내 교정: 두 인물 그림의 `관계 미리보기` 제목을 제거한다. 넓은 부모·자녀 화면은 상대 카드 오른쪽의 `← 캐릭터를 연결하려면 클릭` → 카드 또는 안내 클릭 → 인물 선택 순서다. 좁은 화면과 배우자·형제 그림에서는 안내를 카드 안에 둔다. 연결 대상이 있으면 변경 안내를 표시하고 조작 불가 상태에는 숨긴다. `저장 전`·불확실 관계 표시와 선택 후 명시적 저장은 유지한다.


2026-10-20 관계도 탐색 교정(당시 순서·비활성 상태 기록이며 현재 진입 정책은 상단의 2026-10-30 계약을 따른다): 별도 관계도 제목 없이 종류 선택(가계도 활성 / 인물 관계도 업데이트 예정·비활성) → 기존 가계도·가족 관계 목록·확인·연결 보기 순서로 표시한다. 종류 선택은 기존 가족 관계 상태를 감싸며 새 라우트를 만들지 않는다. 인물 디렉터리는 `특정 인물 중심으로 보기` → 인물 선택 → 기존 `familyFocus` 조회 흐름을 유지한다. 상단 장문 설명은 제거한다. 선택된 종류만 위쪽 두 모서리가 8px 둥근 흰 배경을 사용하고 내부 보기에는 흰 배경을 넣지 않으며, 두 단계의 파란 글자·밑줄은 유지한다. 모바일은 종류 선택 두 열과 기존 보기 select를 사용한다.

### 가계도에서 설정집 업로드로 이동 — 2026-10-20

가계도 검색 도구 위의 `설정집 업로드하기` → 같은 작품의 `nav=settingDB&tab=worldrules&modal=setting-book-upload` → 기존 설정집 파일 선택·업로드·분석 흐름으로 이어진다. 이동 버튼은 분석을 시작하지 않으며 브라우저 뒤로가기는 이전 가계도 URL로 복귀한다. 안내는 가계도 유무와 관계없이 제공하고 가족 관계 목록·확인·연결에는 반복하지 않는다.

### 명시된 조상·후손 확인 — 2026-10-20

기존 가계도·가족 관계 목록·확인·연결에서 `ANCESTOR_OF`·`DESCENDANT_OF`의 조상과 후손을 구분한다. 두 인물의 관계 → `N대손` 또는 `세대 차이 미상` → 기존 설정·원문 근거 순서로 확인하며 중간 인물은 만들지 않는다. 후보 그림의 점선과 목록·근거 요약의 `중간 계보 생략`은 직접 부모·자녀 연결과 구분하는 표기다.

`관계 내용 수정` → 상대의 조상/후손 역할 → 선택 입력 `대손 수` → `변경사항 저장`으로 nullable `generationGap`을 수정한다. 값을 비우거나 다른 관계 종류로 바꾸면 수치를 지운다. 미저장 세대 수는 `판단 저장`에 포함하지 않으며, 기존 프로필 연결·확정·충돌 확인 흐름과 URL을 유지한다. 원문 표현을 재작성하거나 새 LLM 분석을 요청하지 않는다.

### 미등록 인물을 직접 묶기 — 2026-10-20

미등록 노드 → 인물 근거 → `같은 인물로 묶기` → 관계별 두 인물·현재 설정·원문 확인 → 선택한 2~20개 관계 묶기 순서다. 같은 이름 자동 선택은 없고 다른 묶음의 구성원은 해제 전까지 선택할 수 없다. 저장 뒤 하나의 미등록 노드를 표시하되 관계와 근거는 각각 남긴다.

묶인 노드 → 관계 목록 → 각 후보의 기존 `relationshipCandidate` URL·근거로 전환한다. 관계 전환은 최초 진입 버튼을 덮지 않으며 닫을 때 해당 버튼, 없으면 가계도 검색 입력으로 돌아간다. `묶기 해제`는 모든 관계를 분리하며 개별 내용·판단 저장 또는 프로필 연결은 해당 관계만 분리한다. 정상 화면에 조회 버튼을 상시 노출하지 않고 충돌·근거 확인 실패 때만 다시 확인할 수 있게 한다.


## GH300 신규 회차 오류 리포트 초안 — 2026-10-28

**AI 결과 분류 합의:** 설정 검사 결과는 `설정 충돌 / 충돌 의심 / 추가 확인 필요`의 세 유형이다. 설정 충돌은 같은 대상·시점·조건에서 양립할 수 없는 내용이 직접 근거로 확인된 경우, 충돌 의심은 기존 상태와 어긋나 보이나 변화·예외를 확인하지 못한 경우, 추가 확인 필요는 대상·시점·해석이 불명확해 비교 판단이 어려운 경우다. 세 유형 모두 시스템 판단으로 작가가 `충돌 아님`으로 정정할 수 있으며 영향 등급 `심각 / 주의 / 참고`와 별개다. 검색 횟수나 검색 결과 없음만으로 충돌 의심을 설정 충돌로 높이지 않는다. 실행 미완료·자료 조회 실패는 추가 확인 필요가 아닌 검사 미완료다. 세 유형의 미검토는 모두 추출 보류이며 자동 0건은 세 유형 합계 0건을 뜻한다.

**추가 범위:** 오탈자는 같은 원고 버전에서 설정 충돌 검사와 독립 병렬 실행하고 별도 모델 설정을 사용한다. 설정 질문 0개여도 원고 전체 오탈자 검사를 수행한다. 분류·원문 위치·짧은 교정 제안을 표시하되 원문 자동 편집은 하지 않는다. 오탈자 범위·세 판단·수정 확인 흐름은 합의했다. 화면 배치·enum/HTTP 필드는 제안이고 오탈자 초기 모델은 사용자 지정 **6.1 Terra**, 추론은 **low**(사용자 표현 lite를 낮은 추론으로 해석)이며 품질 수치·처리 시간 한도는 미정이다. 오탈자 미검토·수정 대기·실패/일부 중단/재시도 실패는 추출을 보류한다. 성공 결과를 보존해 미완료 범위만 재시도하고 검사 생략 우회는 제공하지 않는다. 의도한 표현은 유지할 수 있다. 같은 신규 회차 내부 모순 검사는 첫 버전에서 제외한다. 과거 확정 설정·앞선 원문과 비교하기 위해 현재 회차의 회상·대상·조건·예외 문맥을 읽는 것은 유지한다. 아래 그림은 두 검사 정상 완료와 작가 검토를 함께 확인하는 추출 조건을 설명한다. [질문 생성·누락 방지 상세안](planning/gh-300-validation-question-planning.md)을 함께 본다.

[화면 명세](data-requirements/analysis.md#충돌-의심-상세-리포트-sepisodevalidationreport)를 기준으로 검토한다. 아래 순서가 이전 WF-06·초기 병행안·후보 선추출안보다 우선한다. 아직 배포된 흐름은 아니다. [Pencil 초안 7개](planning/gh-300-error-report-design-draft.md)는 배치 참고이며 최신 상태·행동 반영 대기다.

```mermaid
flowchart TD
    A[신규 단일 회차 저장] --> B[추출 없이 원고 버전·기준 확보]
    B --> S[설정 충돌 검사]
    B --> T[독립 오탈자 검사]
    S --> C{두 검사 모두 정상 완료?}
    T --> C
    C -- 아니오 --> D[추출 보류 · 성공 결과 보존·미완료 범위 재시도]
    D --> C
    C -- 예 --> E{설정 검사 3유형 합계·오탈자 제안 모두 0건?}
    E -- 예 --> I[최종 원고 설정 추출·비교]
    E -- 아니오 --> F[작가가 설정 항목·교정 제안 확인]
    F -- 원고·설정 수정 --> G[저장 뒤 명시적 재검사]
    G --> B
    F -- 설정 모두 충돌 아님·오탈자 확인 완료·수정 대기 없음 --> H[검토 완료 후 설정 추출 버튼]
    H --> I
    I --> J[후보·버전 검증 후 전체 확정 또는 보류]
```

- 오탈자 범위: 문자 오타·맞춤법·띄어쓰기·분명한 문자/조사의 중복·누락을 검사한다. 허용 표기, 의도적 반복·말더듬·방언, 문체 통일·윤문, 추측에 의한 단어·문장 보충은 제외한다. 고유명사 표기 차이 자체는 첫 버전에서 제외하며 이름 주변의 일반 오타는 검사한다. 새 이름·별칭의 불확실성을 설정 검사로 자동 이관하지 않는다.
- 오탈자 검토: 항목별 `수정 필요 / 원문 유지 / 검토 필요로 되돌리기`를 제공한다. `원문 유지`만 현재 원고의 해당 항목 검토를 해소하며 작품 전체 예외 사전에 등록하지 않는다. `수정 필요`는 판단만 저장하고 추출 보류를 유지한다. 외부 수정→기존 파일 교체→새 원고 재검사로 확인하며 원문 자동 수정이나 `수정 완료` 체크만으로 해제하지 않는다. 새 원고에는 이전 판단을 자동 승계하지 않고 같은 입력 재시도에는 변경 없는 성공 결과·판단을 보존하고, 새 근거·발생 위치 등으로 판단 내용이 바뀐 항목만 재검토한다. 마지막 판단 저장만으로 추출하지 않고 기존 명시적 완료 버튼을 사용한다.
- 검토 전에는 설정 추출 Job/후보가 없다. 두 검사 정상 완료·설정 검사 3유형 합계와 오탈자 제안 모두 0건은 서버가 자동 추출하고, 항목이 있었다면 설정 모두 충돌 아님·오탈자 확인 완료·수정 대기 없음 뒤 별도 완료 버튼을 사용한다. 판단 저장만으로 추출하지 않는다.
- 미판단·수정 필요·검사 실패·일부 중단이면 회차 전체 추출 보류다. 추출 이후 후보 비교/확정 실패는 별도 단계로 안내한다.
- 원고는 기존 파일 교체, 잘못 저장한 설정은 기존 설정 관리에서 수정하고 같은 리포트로 돌아와 명시적으로 재검수한다. 후보를 먼저 다시 만들지 않는다.
- 같은 대상·같은 충돌 원인은 묶고 모든 발생 위치를 표시한다. DB에 없는 새 내용 자체는 의심 항목이 아니며 자료 조회 실패는 미검사다.
- 이미 확정된 최신 회차는 새 추출·설정 적용 없이 진단 결과만 갱신한다. 과거 확정 사실을 취소하거나 중복 반영하지 않는다.
- 같은 원고·기준의 중단 재시도는 확인된 결과·판단을 보존한다. 새 입력 재검사는 판단 초기화, 과거는 시각·상태·건수 요약만 유지하며 파기된 인용을 다시 보여주지 않는다.
- 실행 중에는 발견된 항목부터 읽기 전용으로 표시한다. 정상 완료/중단 뒤 판단을 저장할 수 있고 재시도 중에는 다시 잠근다. 일부 중단에서 모두 판단해도 추출은 보류한다.
- 미완료 신규 검수의 검토·추출·확정이 끝나기 전 다음 회차 등록을 모든 업로드 경로에서 막고 해당 리포트로 안내한다. 첫 버전에는 별도 검수 포기나 미완료 검사를 건너뛰고 진행하는 동선을 추가하지 않는다. 화면을 나가도 검사는 취소되지 않고 저장된 결과·판단을 유지한다. 복귀해 검토를 이어가거나 중단된 검사를 재시도한다.
- 모바일은 목록→상세→목록 복귀에서 선택·필터를 유지한다. 기존 캐릭터·세계관 설정 확정 화면의 Theme V2·Clear Blue를 디자인 기준으로 삼는다.

#303은 추출 없는 접수·기준·우회 차단 기반이다. 검수 Worker·판단/검토 종료·추출 허용·화면 연결은 후속 구현이다. 기존 `기존 설정 구축`의 동작은 유지한다.

**#314 F1 (2026-10-30):** `/episode-validation-report?workId&reportId`가 위 흐름의 리포트 화면이다. 단계 문구는 서버 `reviewStage`, 판단·완료·반영·재시도 버튼은 서버의 `allowedActions`·`canCompleteReview`·`judgmentLocked`로만 연다. URL은 `branch`·`judgment`(생략=검토 필요, `ALL` 명시)·`outcome`·1-based `page`·`findingId`·`evidence`·`history=1`을 보존하고 인용·본문은 넣지 않는다. 768px 이하는 목록→상세→`목록으로`이며 초점은 상세 제목과 원래 항목으로 돌아간다. 업로드·목록 진입과 재검수 연결은 F2다.

**#314 F2 (2026-10-30): 업로드 → 리포트 → 교체/정정 → 재검수 흐름**

```mermaid
flowchart TD
    U["/episode-upload<br/>단일 회차 · 신규 회차 검수"] -->|"작품 단위 자격 조회<br/>nextEpisodeAdmission.allowed=false"| X["차단 안내 · 현재 리포트로 이동<br/>(모든 업로드 방식 저장 잠금)"]
    U -->|"uploadEpisodes → getEpisode<br/>→ startEpisodeValidation"| R["/episode-validation-report<br/>?workId&reportId (replace)"]
    U -->|"접수 응답 유실·새로고침"| C["getCurrentEpisodeValidation<br/>있으면 리포트, 없으면 접수 다시 시도"]
    C --> R
    L["분석 목록 카드·원고 목록 배지·최근 배치 배너<br/>(reviewStage)"] --> R
    R -->|"A9 원고 고치기(#428: 리포트 위 창)"| M["회차 파일 변경 창<br/>(원고 목록과 같은 창 · staging.episodeId)"]
    M -->|"교체 성공 · 접수 플래그 OFF(분석 시작 없음)"| R2
    M -->|"교체 성공 · 접수 플래그 ON"| RS["같은 주소 &recheck=1 (replace)<br/>→ 재검수 한 번 접수 → 검수 로딩창"]
    R -->|"A10 설정 고치기(#428: 리포트 위 창 · 여럿이면 고칠 설정 선택)"| S["캐릭터 편집 창 / 세계관 상세 창"]
    S -->|"저장(정정) → 창 닫힘"| R2["리포트: 무효 · 재검수 필요"]
    R2 -->|"A11 확인 뒤 recheckEpisodeValidation"| N["새 reportId의 리포트 (replace)"]
```

- 업로드는 화면 진입과 전송 직전에 `getEpisodeValidationEligibility`(episodeId 없음)를 읽는다. 차단이면 `이 회차의 검토와 설정 저장을 마친 뒤 다음 회차를 등록할 수 있어요.`, 검토 중인 회차 번호·단계와 `현재 리포트로 이동`을 보여 주고 세 업로드 방식의 저장을 잠근다. 조회 중·실패는 잠그지 않고 409 `VALIDATION_NEXT_EPISODE_BLOCKED`(error.context)를 같은 안내로 바꾸며 입력·파일을 유지한다.
- `신규 회차 검수`는 단일 회차에서만 고를 수 있다. 업로드 뒤 설정 추출 Job을 만들지 않고 회차 상세의 원고 hash/key/version으로 검수를 한 번 접수한 뒤 리포트로 replace 이동한다. 주소에는 `validationEpisodeId`·`batchId`만 남겨 새로고침에도 현재 검수만 확인한다. 비교 자료 없음·접수 대상 아님은 서버 사유를 보여 주고 사용자가 고른 경우에만 기존 설정 구축으로 분석한다.
- 분석 목록 검수 카드, 원고 목록 행 배지, 원고 목록의 최근 배치 배너는 배치 요약·원고 목록의 `reviewStage`만 표시하며 0건·부분 결과·확정 보류·확정·무효 모두 같은 리포트를 연다. 카드마다 상세 조회를 보태지 않는다. 설정 추출 실패 단계만 기존 진행 화면의 `추출 상태 보기`를 함께 둔다.
- A9는 #428(2026-11-11)부터 리포트를 떠나지 않는다. 취소·실패는 창만 닫거나 창 안에 오류와 고른 파일을 남기며 리포트의 선택 항목·필터·페이지를 바꾸지 않는다. 교체 자체는 검사·분석을 시작하지 않는다. #428 전의 복귀 문맥 주소(`/dashboard?nav=manuscripts&modal=episode-replace&episodeId&returnTo=validation-report&reportId&reportFindingId…`, 식별자·필터 값만)는 이미 공유된 링크를 위해 원고 목록이 계속 받고 `오류 리포트로 돌아가기`를 유지한다.
- A10은 공개 계약에 기준 항목(entryRef·entryHash)과 대상 식별자가 없어 설정 관리로만 이동하고 `저장만으로는 정정이 연결되지 않아요` 안내와 복귀를 제공한다. 정정 receipt(`/corrections`) 연결은 Backend 후속이다. (F3에서 아래 정정 흐름으로 대체)
- A11은 서버가 `RECHECK`를 허용했거나(무효화된 현재 report) 확정 완료 report의 진단 재검수이고, 회차 자격 조회가 최신 회차라고 확인했을 때만 연다. 확인 영역에서 대상 회차·적용할 변경·`새 결과는 모두 검토 필요로 시작해요`를 보여 준 뒤 요청한다. (F3부터 확정 완료 report도 서버 `RECHECK`로만 연다)

**#314 F3 (2026-10-30): 대상·설정명, 등급·대상 필터, 대상 설정 보기, 정정 → receipt → 재검수**

Backend B2(catchhole-backend-java#335) 계약을 화면에 연결했다. 생성 SDK는 그 OpenAPI로 다시 만들었다.

```mermaid
flowchart TD
    R["/episode-validation-report 상세<br/>basis[] · subject"] -->|"A5 subject.id 있음"| V["/dashboard?nav=settingDB&tab=characters&modal=char-detail&charId<br/>또는 tab=worldsettings&settingId · &reportView=subject"]
    V --> B["오류 리포트로 돌아가기"]
    R -->|"A10 basis 1개: 바로 · 여러 개: 작가가 고름<br/>(#428: 리포트 위 창, 정정 문맥은 화면 상태)"| E["캐릭터 편집 창(CharacterDatabase detailOnly) 또는<br/>세계관 상세 창(WorldSettingDatabase detailOnly)의 해당 설정 수정"]
    E -->|"저장 = correctValidationBaselineSetting 하나<br/>(설정 편집 + receipt 한 트랜잭션)"| OK["창 닫힘 · 리포트에 저장됐어요. 재검수해 주세요.<br/>리포트 주소 &correctionReceiptId (replace)"]
    E -->|"409 VALIDATION_CORRECTION_CONFLICT<br/>(아무것도 저장 안 됨, 입력 유지)"| P["다시 저장 = 기준 연결 없이 일반 저장"]
    P --> UN["창 닫힘 · 저장됐지만 검수 기준 연결을 확인하지 못했어요"]
    OK --> RC["리포트: 무효 · allowedActions RECHECK"]
    UN --> RC
    RC -->|"A11 recheckEpisodeValidation<br/>+ correctionReceiptId"| N["새 reportId의 리포트 (replace)"]
```

- 목록 행 제목은 `subject.name · settingName`, 설정명이 없으면 대상 이름이고 판단 이유는 한 줄로 그 아래에 둔다. 대상이 없으면(오탈자·대상 없는 질문) 판단 이유가 제목이다. 대상 종류는 `캐릭터`/`세계관` 라벨이다. 상세 첫 줄도 `대상 종류 · 대상 · 설정명`이다.
- 필터 막대에 `등급`(impact)·`대상`(subjectType)을 더했다. URL `impact`·`subjectType`, 768px 이하 이름 있는 선택 메뉴, 바꾸면 첫 페이지·선택 해제다. 서버가 오탈자와 대상 없는 항목을 빼므로 `오탈자` 분류에서는 두 필터를 숨기고 주소에서 지운다. 건수는 목록 `totalElements`, 결과 요약은 `/review` 그대로다.
- A5는 `subject.id`가 있을 때만 상세를 연다. 없으면 `연결된 대상이 없어요.`(대상은 있으나 ID 없음은 `이름이 같은 설정으로 대신 연결하지 않아요.`를 덧붙임)로 잠근다.
- A10 정정 문맥은 basis와 report 단건 조회 값만 옮긴다(`expectedBaselineHash`는 단건 조회의 `baselineHash`). 요청 직전 report를 다시 읽어 `expectedReportVersion`을 넣는다. 캐릭터는 slot 하나만 바꿀 수 있고(basis의 factType/factKey, 없으면 작가가 바꾼 slot) 이름·역할·첫 등장이나 여러 slot을 바꾸면 요청 전에 안내한다. 세계관은 basis 경로가 있으면 그 설정의 수정을 바로 열고 `expectedVersion`·`edit.version`에 basis version을 쓴다. 응답 유실은 같은 키·같은 요청으로 다시 보내 원래 receipt를 받는다. basis가 없거나 당시 version이 없으면 잠근다.
- (#428) 리포트 위 정정 창 안 안내는 `오류 리포트의 검사 기준과 연결해 정정해요.`와 정정 결과·거절 사유이며 이미 리포트 위이므로 `오류 리포트로 돌아가기`를 두지 않는다. 저장되면 창을 닫고 리포트 결과 안내(`저장됐어요. 재검수해 주세요.` / `저장됐지만 검수 기준 연결을 확인하지 못했어요.`)와 스크린리더 알림을 보인다. 저장만으로 재검수하지 않는다. #428 전의 대시보드 정정 주소(`returnTo=validation-report&correction*`)는 공유 링크 호환으로 남아 설정 관리 위·상세 모달 안 안내와 `오류 리포트로 돌아가기`, 결과 `correctionResult`를 그대로 쓴다.
- A11은 `allowedActions`의 `RECHECK`로만 연다(확정 완료 report도 서버가 알려 줄 때만). 409 `VALIDATION_SOURCE_VERSION_CONFLICT`의 `context.reason`이 `BASELINE_FINGERPRINT_REQUIRED|MISMATCH`면 report를 다시 읽고 `검사 기준 식별값이 바뀌어 최신 검수 상태를 다시 확인했어요.`를 보여 주며, context가 없으면 기존 원고 충돌 문구를 유지한다.

### 2026-10-29 일반 설정의 검증 가능한 인용만 표시

설정 검토·검색·세계관 이력은 서버가 검증한 공개 근거만 표시한다. 캐릭터 원문 패널과 가족 근거는 전달받은 본문 구간도 확인하고 위치가 없거나 일치하지 않는 인용은 숨긴다. 정상 인용과 설정값은 유지한다. 모든 인용이 숨겨지면 기존 근거 영역에 `표시할 원문 근거가 없습니다.`를 표시하며, 저장된 인용 fallback·별도 검토 행동은 제공하지 않는다.

### 2026-10-29 인물 관계도 배치 조정

인물 관계도 진입 → 라벨을 분리한 기본 배치 → 인물 카드를 끌어 이동 → 선/라벨 자동 재배치 순서다. 근거 선택·자동 갱신은 이동한 위치를 유지한다. 전체 보기는 라벨과 선까지 화면에 맞추고, 배치 초기화는 자동 배치를 복원한다. 새로고침·다른 회차/중심 인물 선택은 기본 배치로 시작한다. 드래그로 관계의 방향이나 인물 연결 대상을 바꾸지 않으며 서버 쓰기 요청을 만들지 않는다.


### 2026-10-30 전체 관계망과 특정 인물 탐색 — 현재 실험

인물 관계도 전체 보기 → 4명 이상은 연결 수로 고른 중심축을 가로로 배치하고 주변 인물을 위·아래 부채꼴로 모음 / 3명 이하는 기존 방사형 배치 → 인물 클릭 → 해당 인물을 중심으로 직접 연결된 상대를 둘러 배치한다. 여러 중심축과 연결된 인물은 그 사이에 한 번만 표시한다. 중심축 강조는 주요 인물이나 진영을 뜻하지 않는다. 중심 보기에서는 복수 관계가 가장 많은 상대를 왼쪽에 놓고 관계가 많은 상대에 더 넓은 간격을 배분한다. `전체 인물 보기`로 돌아가면 전체 범위의 기본 배치로 시작한다.

같은 작품·회차·중심 범위에서 연결을 골라 근거를 펼치거나 갱신해도 드래그한 좌표와 확대·이동 위치는 유지한다. 드래그 중에도 선과 연결점을 보존한다. 다른 회차·중심 인물 전환과 새로고침은 새 기본 배치를 사용한다. `전체 보기` 도구는 현재 카드·선·라벨 전체를 맞추고, `배치 초기화`는 옮긴 카드 위치를 지운 뒤 기본 배치를 복원한다. 4명 이상 전체 보기의 최초·초기화 확대율은 최소 0.6배이며 빈 공간을 끌어 화면 밖을 탐색한다. 중심 보기와 3명 이하 전체 보기는 기존 배치·전체 맞춤을 유지한다.

전체 보기의 선은 개별 곡선과 필요한 둥근 대각 우회로 표시하며 중심 보기와 3명 이하의 곡선은 유지한다. 인물·관계 ID, 한 쌍의 여러 관계, 의미 방향·종료 상태·근거를 모두 보존하고 인물을 복제하거나 관계를 합치지 않는다. 이 탐색은 서버 데이터를 수정하지 않으며 선·라벨을 선택하면 같은 근거를 연다. 이전 stress 배치·1.8배 간격·관계 수에 따른 직교 경로는 과거 실험으로 [화면·검증 기록](episode-relationships-ui.md)에 남긴다. 복원용 소스는 workspace의 `.codex-artifacts/relationship-50people-100edges-local-20261029/hub-diagram-20261030/before-source/`에 보존한다. 현재 로컬 미리보기는 격리된 `3301`이며 다른 checkout의 `3000`과 구분한다.


### 2026-10-30 관계도 종류 선택과 이전 가족 링크

사이드바 관계도 → 왼쪽 인물 관계도 기본 진입 → 오른쪽 가계도 선택 시 `relationMode=family` 명시 → 가족 내부의 가계도·목록·확인·연결을 탐색한다. 명시적 `relationMode=people/family`가 우선하며 종류가 없는 기존 `relationView`·`relationPage`·`familyFocus`·`familyHistory`·`relationshipCandidate`·`relationshipId`·`relationshipFactId` 링크는 가족 화면으로 유지한다. 이전 `tab=relations` 가족 링크의 정규화도 열린 가족 선택을 보존한다. 실제 선택 종류를 기준으로 가족 프로필 모달을 표시하므로 무지정 인물 관계도 위에 현재 프로필을 띄우지 않는다. 탭의 좌우키와 Home/End는 인물 관계도→가계도 순서를 따른다.


### 2026-10-30 인물 관계도 갱신 실패와 부분 분석

관계 설명 편집 → 같은 범위의 네트워크/5xx 자동 갱신 실패 → 이전 그래프·근거·초안과 재시도 안내 유지 → 조회 복구 후 같은 입력으로 편집을 이어간다. 409 상태도 유지하며 최신 기준은 명시적으로 확인한다. 이용불가 4xx 또는 작품·회차·세션 변경 시 이전 내용을 제거한다. 부분 분석은 빈 결과에도 `관계 분석에 반영하지 못한 내용이 있어요.`만 안내하고 필수 검토 흐름을 추가하지 않는다.

2026-11-02 GH359 기록(상단 문구는 GH416에서 제거): 기존 보호 라우트의 세션 확인 뒤 관계도를 읽으며 새 응답의 `updateIncomplete=true`일 때만 `일부 관계 업데이트 미완료`와 서버의 미완료 회차를 표시한다. 회차가 많으면 처음 3개와 `외 N개 회차`로 줄인다. `FAILED`·`INVALIDATED`이면 기존 실패 안내에 미완료 회차를 함께 표시하고 부분 안내를 중복하지 않는다. `updateIncomplete=false`이면 의미 판단 보류만으로 추가 안내·배지·검토 큐를 만들지 않는다. 미완료 빈 결과는 관계 없음과 구분하고, 상단은 `N화까지의 관계`로 표시한다. 새 필드가 없는 구응답에만 앞선 부분 안내를 유지한다.

기존 연결 → 선택한 관계 근거 → 미완료 관계에 한해 `마지막 확인: N화`를 읽는 기존 동선을 유지하며 필수 검토 단계는 없다. 확인 회차는 서버의 `lastVerifiedEpisodeNo`만 사용하고 `0`이면 `앞선 회차부터 관계 업데이트를 마치지 못했어요.`로 안내한다. 정상 관계에는 이 안내를 붙이지 않는다. 이전 회차 선택 → 해당 회차까지의 관계·근거로 전환하며 뒤 회차의 미완료 상태를 노출하지 않는다. 인증 경계는 [보호 화면 계약](data-requirements/auth.md#인물-관계도-보호-화면-gh359)을 따른다.

**#314 V1 (2026-10-30): 오류 리포트 흐름 상태 — 로컬 실제 연결 검증 완료, 배포 전**

로컬 B1 Backend(`local` 프로필)·일회용 PostgreSQL·실제 AI Worker(Terra)·이 화면으로 업로드부터 확정까지 이어 확인했다. 운영 배포·Pencil 동기화 전이다.

- 확인한 흐름: 단일 회차 `신규 회차 검수` 업로드 → 리포트 replace 이동(추출 Job 없음) → 검사 중 읽기 전용 → 일부 중단 뒤 판단 저장·`중단된 검사 다시 시도` → 수정 필요가 남은 동안 `검토 완료 후 설정 추출` 잠금 → 리포트에서 원고 파일 변경·복귀(INVALIDATED) → `수정 내용으로 재검수` → 새 report. 항목 판단 뒤 `검토 완료 후 설정 추출` → 확정 완료(live e2e), 0건 report는 화면 조작 없이 확정 완료(APPLIED)까지, 확정 뒤 진단 재검수는 추출 없이 검토 대기에서 멈춤. 미완료 동안 업로드 화면 차단 안내와 409, 확정 뒤 다음 회차 등록 허용.
- 실제 모델 검수가 정상 완료(COMPLETED)에 도달하지 못한 report는 항목 판단을 모두 마쳐도 추출이 열리지 않는다(`EXECUTION_NOT_COMPLETED`). 이 상태와 실제 모델 결과·한계는 AI `docs/episode-validation-evaluation.md`와 Front V1 PR에 있다.
- 캡처는 `docs/screens/gh314/`(1440×900·390×844)이며 `docs/screens/gh300/`의 초안 PNG는 보존한다.

## 오류 리포트 목록과 설정 추출 연결 — 2026-11-04

기존 설정 추출 파이프라인(업로드 → 추출 로딩창 → 분석 목록 → 설정 후보 검토)에 신규 회차 검수(업로드 → 오류 검사 → 오류 리포트 검토 → 설정 추출)가 붙으면서 검수 카드가 분석 목록에 섞이고, 검토 종료 뒤 추출 로딩창으로 가는 길이 없었다(소유자 피드백). 두 파이프라인을 다음 한 줄로 잇는다.

```mermaid
flowchart LR
  U["회차 올리기<br/>신규 회차 검수"] --> P["검수 로딩창<br/>/episode-upload?…&validationReportId"]
  P -->|"오류 리포트 보기"| R["오류 리포트"]
  L["사이드바 오류 리포트<br/>nav=reports"] --> R
  R -->|"검토 완료 후 설정 추출"| R2["오류 리포트<br/>설정 추출 중"]
  R2 -->|"추출 진행 보기"| X["설정 추출 로딩창<br/>fromReportId"]
  A["분석 목록<br/>nav=analyses"] -->|"설정 추출 카드 · 진행 보기"| X
  X -->|"오류 리포트로"| R2
```

- 목록 분리는 서버 `GET /analysis-jobs/batches`의 `kind`로 한다. 분석 목록은 `kind=ANALYSIS`(분석 Job이 있는 배치), 오류 리포트 목록은 `kind=VALIDATION`(삭제하지 않은 회차의 현재 검수 report가 있는 배치, #429)이다. 화면에서 걸러 내면 페이지마다 카드 수가 달라지므로 화면 필터로 대신하지 않는다. 사이드바로 두 목록을 오가면 `analysisPage`를 지운다.
- 분석 목록의 검수 배치는 검토 종료가 만든 `SETTING_EXTRACTION` 그룹의 상태로 `설정 추출 중/실패/취소/완료`를 표시한다(배치 status는 검수 단계를 가리키므로 쓰지 않는다). 진행·실패·취소는 추출 로딩창, 완료는 `reviewStatus=ALL` 설정 후보 검토를 열고 `오류 리포트 보기`를 함께 둔다.
- 오류 리포트의 `설정 추출 중`·`설정 추출 실패` 안내 오른쪽 버튼은 staging의 `batchId`·`extractionJobId`로 기존 추출 로딩창을 연다. 로딩창은 `fromReportId`가 있으면 `신규 회차 검수 · 설정 추출`로 표시하고 뒤로 가기는 `오류 리포트로`다. 리포트의 뒤로 가기는 진입한 목록 이름(`returnLabel`)을 따르며 기본은 오류 리포트 목록이다.
- 검수 접수 뒤에는 바로 리포트로 넘기지 않고 설정 추출 로딩창과 같은 구성(스피너·배경 안내·회차 카드·단계 칩)의 검수 로딩창에 머문다. 단계 칩은 `검수 접수 → 비교 기준 준비 → 원고 색인 → 검사 계획 → 설정 충돌 판정 → 오탈자 확인 → 검사 완료`다. 기준 준비와 검사 완료는 서버 `reviewStage`로 정하고, 서버가 검사 중의 세부 단계를 알려 주지 않으므로 검사 중(VALIDATING)에는 걸린 시간(report별 탭 세션에 처음 본 시각)으로만 칩을 넘기며 `오탈자 확인`에서 멈춘다(표시용, 소유자 결정). 기준 준비·검사 중에는 staging을 5초마다 다시 읽고, URL에는 `validationReportId`만 남겨 새로고침해도 접수를 다시 보내지 않는다. 검사 중에도 찾은 항목을 읽을 수 있어 `오류 리포트 보기`는 접수 뒤 바로 열리며 검사가 끝나면 `오류 리포트에서 검토하기`로 바뀐다. 접수 실패·거절 안내는 기존 화면을 유지한다.
- 재검수도 같은 로딩창으로 간다(2026-11-04 소유자 피드백). 리포트의 `수정 내용으로 재검수 → 재검수 시작`이 접수되면 새 report ID만 담은 `/episode-upload?workId&validationReportId`로 바꾸고, 로딩창은 `previousReportId`가 있으면 `신규 회차 재검수`로 표시한다.
- 검수 회차의 원고 교체는 곧 재검수다(소유자 결정). 리포트의 `원고 고치기`(#428부터 리포트 위 창)나 원고 목록에서 연 검수 회차의 교체 창은 `파일 변경하고 재검수` 하나만 두고, 교체가 끝나면 리포트 주소에 `recheck=1`을 붙인다(리포트 위 창은 같은 주소에 replace, 원고 목록은 리포트로 돌아간다). 리포트의 재검수 패널은 다시 읽은 최신 상태로 같은 확인·요청 경로(원고 버전·기준 식별값·최신 회차 확인)를 한 번만 실행하고 표시를 지운 뒤 로딩창으로 간다. 서버가 재검수를 허용하지 않으면 표시만 지우고 리포트에 머문다. 서버의 파일 교체 API는 여전히 검사를 시작하지 않으며 접수 플래그가 꺼진 빌드는 교체만 한다.


## 오류 리포트 위에서 고치기 — #428 (2026-11-11)

운영 피드백: 오류 리포트 항목 상세의 `원고 고치기`·`설정 고치기`가 원고 목록·설정 관리로 이동해 리포트 맥락을 잃었다. 두 버튼 모두 리포트를 떠나지 않고 그 위에 창을 띄운다.

```mermaid
flowchart LR
  R["오류 리포트 항목 상세 · 고치기"] -->|"원고 고치기"| M["회차 파일 변경 창<br/>(EpisodeFileReplaceModal)"]
  M -->|"교체 · 플래그 ON"| RC["같은 주소 &recheck=1 → 재검수 접수 → 검수 로딩창"]
  M -->|"교체 · 플래그 OFF"| R2["리포트(무효 상태 안내)"]
  R -->|"설정 고치기"| S["캐릭터 편집 창 / 세계관 상세 창"]
  S -->|"정정 저장"| R3["창 닫힘 · 결과 안내 · &correctionReceiptId"]
  R3 -->|"수정 내용으로 재검수"| RC2["재검수 접수(receipt 포함) → 검수 로딩창"]
  M -. "취소·실패" .-> R
  S -. "취소·409·응답 유실(입력 유지)" .-> R
```

- 원고 고치기: 원고 목록과 같은 교체 창·경고 문구·파일 검증·요청을 공용 `EpisodeFileReplaceModal`로 쓴다. 대상은 리포트의 `staging.episodeId`이며 회차 번호·제목·현재 파일명은 리포트가 이미 읽는 회차 목록에서 표시만 한다. 교체 뒤 같은 범위의 검수·회차 조회를 다시 읽은 다음, 접수 플래그가 켜져 있으면 같은 리포트 주소에 `recheck=1`을 replace로 붙여 재검수 패널의 자동 접수 경로를 그대로 탄다. 꺼져 있으면 창만 닫는다.
- 설정 고치기: `fix`는 주소가 아니라 여는 동작이다. 저장 설정이 하나면 바로, 여럿이면 `고칠 설정` 목록에서 고른다(잠금 사유는 그대로). 정정 문맥은 리포트의 화면 상태로만 들고 주소에 `correction*`를 싣지 않는다. 캐릭터는 처음부터 편집으로 열고 취소하면 창을 닫는다. 세계관은 목록 없이 상세만 띄우며 리포트 주소의 `page` 등 목록 키를 읽거나 쓰지 않는다. 저장은 대시보드와 같은 정정 저장이며 409·버전 충돌·응답 유실 때 창과 입력을 유지한다. 저장 중에는 창을 닫지 않는다.
- 결과: 정정이 연결되면 창을 닫고 받은 receipt를 리포트 주소의 기존 `correctionReceiptId`에 남겨 재검수 패널이 바로 쓴다. 리포트에 `저장됐어요. 재검수해 주세요.`(일반 저장이면 `저장됐지만 검수 기준 연결을 확인하지 못했어요.`)를 보이고 스크린리더에 알린다. 결과 안내는 리포트 주소의 `correctionResult`(`linked`·`unlinked`)에도 남겨 새로고침 뒤에도 보이고(스크린리더 알림은 다시 읽지 않는다), 다른 고치기 창을 열면 지운다. 재검수로 지난 결과가 된 리포트에는 보이지 않는다.
- 접근성: 창은 열 때 안으로 초점을 옮기고 Tab을 가두며 Esc로 닫고(처리 중이면 무시) 닫으면 누른 버튼으로 초점을 돌린다. 고친 결과로 리포트가 무효가 되어 그 버튼이 사라지면 결과 안내·재검수 영역으로 초점을 옮긴다. 320px에서도 저장·파일 변경 버튼에 닿는다.
- 리포트 위 창에서 열지 않는 기능: 캐릭터의 변화 이력·이미지 변경·삭제(상세 보기 머리), 세계관의 이미지 변경·대상 정보 수정(주소 `modal`로 열리는 창). 원문 근거 보기는 창 안에서 그대로 연다.
- 호환: #428 전 공유 주소(원고 목록 `modal=episode-replace&returnTo=validation-report…`, 설정 관리 `returnTo=validation-report&correction*`)는 계속 동작한다. `대상 설정 보기`(A5)는 그대로 설정 관리로 이동한다.

## GH410 캐릭터 누적 기록순·이름/별칭 검색

작품 설정 → 캐릭터 설정은 저장된 현재·과거 설정 기록이 많은 인물부터 보여준다. 카드는 이미지·이름·첫 등장만 표시한다. 제목·검색·보관함을 한 줄로 모으고 제목 아래 설명을 생략하여 카드 두 줄을 위한 공간을 확보한다. 이름 또는 확정 연결된 별칭을 입력하면 작품 전체에서 서버 검색한다. 검색은 첫 페이지부터 시작하며 결과가 없으면 검색 초기화 안내를 보여준다. 검색어와 첫 카드 순번은 URL의 `characterQuery`/`characterOffset`에 보관하여 새로고침·뒤로가기·상세 모달 닫기 뒤 복원한다. 목록에서 인물별 상세나 이력 API를 호출하지 않는다. 보관함의 기존 최근 수정순은 유지한다.

### GH412 관계도 탐색

작품 관계도 → 회차 선택 → 작은 관계도는 전체 개요 / 관계 300개 또는 인물 100명 이상은 인물 검색·추천 → 중심 인물 선택 → 직접 관계 100개 단위 페이지 → 관계 근거·설명 수정/삭제. 이름·확정 별칭 검색은 서버 전체 범위를 대상으로 한다. `relationEpisode`, `relationFocus`, `relationPeoplePage`, `relationEdge`로 복귀 상태를 유지한다. 화면 밖 인물도 검색으로 접근할 수 있다.


### GH416 전체 인물과 연결 상대 선택

GH412의 추천 8명과 중심 100개 페이지 흐름을 아래 흐름으로 변경한다. 작은 개요의 300개 관계/100명 기준은 유지한다.

```mermaid
flowchart TD
  A[큰 관계도 진입] --> B[전체 인물 · 관계 수 내림차순 · 24명 페이지]
  B --> C[중심 인물 선택]
  C --> D{직접 관계 200개 이상?}
  D -->|아니오| E[직접 관계 전부 표시]
  D -->|예| F[연결 상대 검색 · 복수 선택]
  F --> G{최대 20명 · 합계 200개 이하?}
  G -->|예| H[관계 보기 · 중심과 선택 상대만 표시]
  G -->|한 상대만 200개 초과| I[단독 선택 · 200개 페이지]
  G -->|다른 초과| F
  H --> J[상대 선택 변경 · 초안 취소 가능]
  J --> F
```

목록과 상대 선택에서 검색/페이지를 바꿔도 체크를 유지한다. 선택 한도 초과 항목은 잠그되 선택 해제는 가능하다. 체크 중에는 관계선을 요청하지 않고 적용 버튼으로만 가져온다. 적용 범위와 목록 위치는 URL에 복원하며 가계도 페이지와 섞지 않는다. `관계 새로고침`은 관계와 활성 목록을 함께 갱신한다. 사용자가 요청한 상단 `일부 관계 업데이트 미완료` 문구는 제거하고, 실제 분석 실패·빈 결과 구분·상세 마지막 확인 회차는 유지한다.

실제 Spring HTTP + PostgreSQL 합성 231명에서 목록·2명 선택·2개 관계·새로고침·취소·320px를 확인했다. 운영 배포는 아직 하지 않았다. Pencil은 사용자 승인으로 동기화를 보류한다.

한글 검색 입력은 컴포넌트의 초안으로 즉시 갱신하고 조합 중에는 URL을 변경하거나 검색하지 않는다. 조합 종료 뒤 300ms가 지나면 URL 검색어와 첫 페이지를 함께 적용한다. 주소 복원·브라우저 뒤로가기는 검색창에도 반영하며, 늦게 반영된 자신의 URL 변경으로 새 입력을 덮어쓰지 않는다. 전체 인물 검색과 연결 상대 검색에 같은 규칙을 적용한다.

중심 인물을 고른 뒤에는 도구 모음 왼쪽에 `← 뒤로가기`를 표시한다. 선택한 상대의 관계도에서는 체크한 상대를 유지한 채 상대 선택으로, 상대 선택 또는 작은 중심 관계도에서는 전체 인물 목록/개요로 돌아간다. 전체 목록의 검색어·페이지와 선택 회차는 유지한다. 브라우저 방문 이력이 없는 직접 링크에서도 같은 동선으로 복귀한다.


### GH416 가계도 초기 화면

가계도 진입 → 유효 가족 관계가 201개 이상이면 아래의 인물 선택 화면 / 200개 이하면 그래프 조회 → 실제 배치와 캔버스 크기로 전체 맞춤 배율 계산 → 주요 관계명을 12px 이상으로 표시할 수 있으면 전체 맞춤 / 더 작아지거나 일부 응답이면 인물 주변 1배로 시작한다. 지정 중심이 우선이며 없으면 서로 다른 가족 연결이 가장 많은 등록 인물을 선택한다. 미등록 인물만 있으면 그 안에서 고른다.

큰 가계도에서 작은 지도 클릭·드래그로 이동하고 `전체 보기`로 전체 구조를 보거나 `인물로 이동`으로 중심에 복귀한다. 서버가 일부 범위만 반환하면 `불러온 범위 보기`로 표시하고 기존 누락 안내·목록·중심 범위 선택을 유지한다. 한도 없이 추가 조회하거나 분석하지 않는다. 작품·중심 인물·과거 관계 포함 변경에만 초기 위치를 다시 계산하고, 자동 재조회·창 크기 변경에는 사용자의 위치를 유지한다.


### GH416 가계도 200개 초과 시 인물 선택 — 2026-11-10

과거 관계 포함을 변경하면 검색어를 유지한 첫 페이지에서 다시 조회한다. 조회 결과가 줄어 현재 페이지가 없어진 경우에는 마지막 유효 페이지(결과가 없으면 첫 페이지)로 자동 복구한다. 성공한 현재 요청의 결과로만 보정하며, 인물 선택 후 뒤로가기는 같은 조건의 목록 위치를 유지한다.

가계도는 유효 가족 관계가 200개 이하면 기존 가독성 기준으로 바로 열고, 201개부터는 가계도 대신 중심 인물 선택으로 시작한다. 이는 앞선 전체 범위의 임의 200개를 먼저 그리던 동작을 대체한다. `GET /family-tree/explore`가 현재/과거 포함 조건의 전체 범위에서 계산한 등록 인물을 24명씩 표시한다. 직접 연결된 서로 다른 가족 인원 내림차순, 동률 이름·ID 순이며 이름 부분 검색을 제공한다. 같은 상대의 복수 관계는 한 명으로 계산한다.

선택 목록에는 잘린 200개 밖의 인물도 포함된다. 선택 전 관계선·이미지를 요청하거나 ELK 배치를 계산하지 않는다. 목록은 상시 polling 없이 창 복귀·수동 새로고침·검색/페이지 변경에 조회한다. 검색은 한글 조합 종료 뒤 300ms에 적용하고 입력창을 유지한다. `familySearch`·`familyPage`는 URL에 보존하며 비공개 관계 URL 키로 처리한다. 이전 결과는 같은 세션·작품·과거 포함 조건의 선택 목록에만 임시 유지하고 조회 중에는 이전 카드를 숨긴다.

인물 선택 → 해당 인물과 연결된 가족 범위 → 뒤로가기로 선택 목록/작은 전체 가계도에 복귀한다. 선택 인물은 `familyFocus`에 보존하고 목록 검색·페이지도 유지한다. 중심 가족 범위 자체가 200개를 넘으면 거리순으로 최대 200개만 표시하며 누락 안내·불러온 범위 보기·가족 목록/확인·연결 이동을 유지한다. 중심 선택이 가족 전체의 무제한 표시를 보장하는 것은 아니다.

Theme V2 표면·테두리·색과 44px 조작을 사용하고 작은 화면은 한 열 카드로 표시한다. Pencil 동기화 보류는 유지한다. 합성 화면: [데스크톱](screens/gh416/family-selection-desktop.png), [모바일](screens/gh416/family-selection-mobile.png).

## GH436 작품 표지

/works → 카드 수정 → 기존 작품 수정 모달의 표지 항목 → 이미지 선택/교체/삭제 초안 → 저장 성공 → 목록 카드 즉시 반영. 새로고침/재로그인은 서버 표지를 조회한다. 취소는 초안만 폐기하며 저장 실패는 모달과 초안을 유지한다. 삭제 저장은 기본 표지로 돌아간다. 원고·설정·분석·검수 흐름으로 이동하거나 분석을 실행하지 않는다.

실제 데스크톱·320px 캡처와 연결 검증은 [작품 표지](work-cover-images.md)에 기록한다. 디자인 원본은 UTFAZ의 fFnMB, 새 항목 hyw3G다.

GH441 개정안 확인: 개발 모드의 `/dev/payment-review` → 이용약관/개인정보처리방침 새 탭 → `/dev/payment-review/terms` 또는 `/dev/payment-review/privacy` → 사용량 충전으로 복귀. 서버 게시본 조회·가입 동의는 수행하지 않는다. 회원용 `/billing`의 링크는 같은 서버 권한으로 보호되는 `/billing/terms`, `/billing/privacy`를 사용한다. 공개 `/terms`, `/privacy`와 가입 동의는 유지하며 실제 게시 절차는 [배포 준비](payment-release-readiness.md)를 따른다.
