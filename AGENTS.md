# CatchHole Front Agent Guide

이 문서는 `CatchHole-Front`에서 작업하는 자동화 에이전트가 따라야 할 저장소 규칙입니다. 제품·디자인·라우팅 배경은 `CLAUDE.md`를 함께 확인합니다.

## 기본 검증

변경 범위에 맞춰 아래 명령을 실행하고 결과를 남깁니다.

```bash
npm run lint
npm run typecheck
npm run build
npm run test:e2e
npm run check:unused
npm run doctor
```

실제 API 연동 변경은 브라우저에서 요청·응답, 인증 저장소와 쿠키, 백엔드 DB 반영까지 확인합니다.

- 미사용 코드·의존성은 고정 버전 Knip으로 검사합니다. `knip.json`은 PostCSS 설정과 E2E의 Vite `/src/*` 모듈 경로를 포함합니다. 생성 API는 검사에서 제외하고, fixture는 실제 import 경로를 확인한 뒤 제거합니다.
- React Doctor는 고정 버전으로 전체 범위를 검사하는 참고용 명령입니다. `doctor.config.json`은 생성 API 파일만 제외하며, 남은 진단·오탐과 리디자인 후속 범위는 `docs/react-doctor-cleanup.md`에 기록합니다. 종료 코드 0만으로 오류가 없다고 판단하지 않습니다.
- 검토 흐름 조작 수 측정은 `e2e/review-flow-metrics.spec.ts`를 `METRICS_FLOW`로 실행하며 결과 JSON을 `docs/review-flow-metrics/`에 둔다. 절감률은 측정 후에만 문서에 쓴다.

## 설정집 분석 (GH221)

- [설정집 분석 계약](docs/setting-book-analysis.md)을 따른다. 회차 co-upload를 제거하고 설정집 단독 업로드가 같은 원문 리비전으로 인물·세계관 분석 하나를 예약한다. Save는 분석하지 않으며 미저장 초안은 Analyze를 잠근다. 책은 AUTOMATIC+ORDERED_PROVISIONAL만 사용한다.
- 출처는 `source.sourceKind`로 식별한다. 책 검토의 `sourceAnalysisJobId`는 origin 추출 Job이며 모든 조회·집계·페이지·mutation·cache·URL에 전달한다. 출처 조회 대기/실패를 회차로 추측하지 않고 목록 액션을 보류한다.
- SUCCEEDED+INCOMPLETE는 재개 가능한 중단이다. 완료는 SEALED+automaticAppliedAt까지 확인한다. 리비전/최신 origin 변경·보관된 책의 과거 검토는 읽기 전용이며 열린 수정·연결 초안을 보존하고 제출을 잠근다.
- 책 원문 링크는 settingBookId+revisionId로 frozen revision GET을 사용하고 실패 시 최신 원문으로 대체하지 않는다. 회차 GET 링크는 현재 원문이므로 분석 당시 원문이라고 표시하지 않는다. SourceFacts/evidence/search/timeline/world history의 source를 제거하지 않는다.

## OpenAPI와 생성 코드

- 최초 분석 방식 안내는 계정 전체 기준이다. `analysis-mode-guides` 조회/선점 API의 결과만 자동 노출에 사용하고 브라우저 저장소나 현재 작품의 개수로 대체하지 않는다. 한 번 선점한 뒤에는 수동 도움말만 제공한다. 안내 내부는 실제 업로드·검토·프로필 컴포넌트에 로컬 예시 데이터를 넣는 읽기 전용 화면이다. 캡처 이미지를 쓰지 않으며 반영 방식 → 전체 직접 검토 → AI 자동 반영 → 자동 반영 후 직접 검토 → 검토 완료의 한 줄 5단계만 제공한다. 대상 선택·확정 실습이나 실제 분석·설정 변경 요청을 넣지 않고 기존 업로드 선택을 유지한다. 상세 계약은 `docs/analysis-mode-guide.md`를 따른다.

- 백엔드 Swagger/OpenAPI가 API 계약의 단일 출처입니다.
- Hey API 설정은 `openapi-ts.config.ts`, 런타임 설정은 `src/app/api/client-config.ts`에 둡니다.
- 기본 생성 입력은 `http://localhost:8080/v3/api-docs`입니다. 다른 환경이나 포트는 `CATCHHOLE_OPENAPI_INPUT=<OpenAPI URL> npm run api:generate`로 지정합니다.
- `src/app/api/generated/`는 항상 생성기로 갱신하고 직접 수정하지 않습니다. 생성 오류는 백엔드 OpenAPI annotation 또는 생성기 설정에서 해결합니다.
- 서버 상태를 다루는 새 API 호출은 생성된 SDK와 `@tanstack/react-query.gen.ts`의 query/mutation options를 우선 사용합니다.
- 회차 감지·업로드 multipart 요청도 생성 SDK를 사용하고 JSON part 이름은 `metadata`로 유지합니다. 직접 `FormData`를 직렬화해야 할 때도 생성 타입의 `EpisodeDetectionRequest`와 `EpisodeUploadRequest`를 사용해 같은 계약을 보존합니다.
- 회차 감지 결과는 `detectedEpisodes`/`detectionOrder`, 사용자가 편집해 최종 전송하는 값은 `episodeConfirmations`/`confirmation`으로 구분합니다. 감지값과 확정값을 모두 `episodes`나 `drafts`로 부르지 않아 API 단계가 코드에서 드러나게 합니다.
- 최종 업로드에서 `SINGLE_EPISODE`는 `singleEpisodeNo`만 확정값으로 보내고 `episodeConfirmations`를 보내지 않습니다. 두 다회차 방식은 단일 회차 전용 필드 없이 감지 결과 전체와 대응하는 `episodeConfirmations`를 반드시 전송합니다.
- 분석 작업 생성 응답은 회차별 `AnalysisJobResponse[]`입니다. `UploadBatch`를 대표 Job 하나로 축약하지 말고 반환된 모든 Job ID를 저장·URL 복원·polling 대상으로 사용합니다.
- 신규 `AnalysisJob` 하나는 명시적인 `source`의 단일 회차 또는 단일 설정집 리비전 상태를 나타냅니다. 아래 회차 집계 규칙은 EPISODE 작업에 적용합니다. 업로드 진행 화면의 전체 성공·일부 실패·진행 중 표시는 같은 batch의 현재 Job 목록을 집계해 계산하고, 다른 Job이 아직 진행 중이면 실패 재시도나 세계관 중단 알림·검토 이동을 먼저 열지 않습니다. 모든 Job 종료 뒤 일반 실패와 세계관 토큰 중단이 함께 남으면 `실패 확인`을 먼저 제공하고, 실패 회차 복구 뒤 `남은 비교 확인`으로 전환합니다.
- 실패 재시도 응답도 새 회차별 Job 목록입니다. 전체 과거 Job ID는 추적 이력으로 유지하되, 현재 polling 목록에서는 재시도 대상 실패 ID만 새 ID로 교체하고 기존 성공·복구 불가 current ID는 유지합니다. 성공 응답의 추적/현재 ID와 URL은 후속 상태 GET을 기다리기 전에 보존합니다. 후속 읽기가 실패하거나 대기 중이어도 새로고침 때 시작된 작업을 잃지 않습니다.
- 회차 진행 화면은 `useAnalysisJobProgress` 한 곳에서 생성 SDK의 `GET /analysis-jobs/progress?analysisJobIds=...`를 사용합니다. 요청당 최대 100개를 순차 묶음으로 읽고 모든 묶음이 성공한 뒤 캐시를 갱신합니다. 이력은 범위별 처음 한 번만 읽으며 현재·이력·대체 ID와 작품 ID를 캐시 키에 포함합니다. 큰 상태 JSON을 읽는 개별 상세로 fallback하지 않습니다.
- 교체된 과거 Job은 반복 조회하지 않습니다. 현재 ordered Job은 완료 뒤 무효화 감지를 위한 조회를 유지합니다. 활성·미확인·자동 저장 미완료는 3초, 실패·완료·선행 실패 뒤 차단 대기만 남으면 30초마다 확인하고 종료된 무효화 작업·취소 또는 일반 종료만 남으면 멈춥니다. 무효화되어도 PENDING/RUNNING이면 종료를 확인할 때까지 조회하며 RUNNING은 3초, 무효화로 차단된 PENDING은 30초입니다. focus/reconnect·수동 재조회에도 같은 대상 규칙을 적용합니다. 세계관 비교는 같은 batch의 `/world-setting-candidates/progress` 세 집계를 독립 조회하며 후보 목록으로 집계를 보완하지 않습니다. 새 순차 분석은 현재 Job 전체의 응답이 확인되고 실행 중인 회차가 없을 때만 확인창과 제출을 허용합니다.
- GH180 다회차 업로드는 선행 단일 회차 개수 조건 없이 두 방식 모두 제공한다. `upload-policy`는 작품 전체 미확정 캐릭터·세계관 후보와 분량 상한 안내에만 사용한다. 안내 조회 실패나 총 후보 수만으로 분석 자격을 추측하지 않는다. GH369의 다음 분석 시작 검사는 아래 별도 계약을 따른다.
- GH369 신규 회차 설정 추출은 `POST /analysis-start-checks`의 대상 회차 번호·서버 분류를 사용한다. 이전 회차 분석이 진행 중이면 후보 생성 전에도 차단한다. 직접 검토 후보는 반영/제외 전까지 차단하고 자동 분석의 정상적인 애매 캐릭터·세계관 후보만 정확도 영향과 종료 범위를 안내한 뒤 `closeAmbiguousCandidates=true` 및 확인한 `reviewGateRevision`을 생성 요청에 보낸다. 관계 HOLD만 남았다면 확인창 없이 종료 동의 필드도 보내지 않고 진행하며, 보류 기록은 다음 분석의 참고로 유지한다. 기술 실패·처리 중 후보를 프론트에서 정상 보류로 추측하지 않는다. 동의는 요청마다 새로 받고 브라우저 저장소에 보존하지 않는다.
- GH369 업로드는 저장 전에 검사하고, 저장 뒤 상태 변경 409에는 같은 batch로 다시 검사·동의한다. 저장된 batch와 반영 방식은 URL에 남겨 재업로드를 막으며 생성 성공 시 Job ID를 즉시 보존한다. 확인 실패·직접 검토 잔존·동의 취소는 생성하지 않는다. 새 순차 분석과 단건 재분석도 같은 검사로 진행하되 실패 재개 및 이미 시작된 순차 묶음의 내부 회차 진행에는 적용하지 않는다. 신규 회차 검수의 접수·완료 후 내부 추출은 별도 계약이며, 설정 추출 fallback을 직접 선택했을 때만 검사한다. 종료된 `CLOSED` 후보는 기본·전체 목록에서 제외하고 명시적 검토 종료 필터에서 읽기 전용으로 표시한다. 기존 candidate 공유 링크도 CLOSED를 명시 조회해 원래 근거로 연결한다. 상세 범위는 `docs/analysis-review-gate.md`를 따른다.
- 다회차는 분석 방식 선택 없이 항상 `analysisMode=ORDERED_PROVISIONAL`, `reviewMode=AUTOMATIC`을 보낸다. 한 회차의 자동 저장 완료 뒤 다음 회차를 분석한다. 단일 회차도 ordered+automatic이 기본이며 모든 설정 직접 검토를 선택하면 `reviewMode=MANUAL`과 기존 분석 모드 생략 계약을 사용한다. 업로드 방식을 바꾸면 단일 반영 선택을 AUTOMATIC으로 되돌린다.
- 모든 회차 업로드는 선택 원고 전체의 공백 포함 Unicode 문자 수 합계 250,000자까지 허용한다. 감지 응답의 `totalUploadCharacters`를 사용하고 공백 제외 기존 `charCount/totalCharCount`를 제한에 사용하지 않는다. 감지 단계의 분량 초과 서버 오류도 최종 저장 버튼을 잠근다. 최종 검증은 Backend가 동일 원본을 다시 계산한다.
- 자동 반영 결과도 기존 검토의 기본 `PENDING_REVIEW`를 유지하고 확정된 정상 후보를 기본 검토 큐에 다시 포함하지 않는다. 모든 Job의 성공·저장 완료 뒤 확인이 필요한 설정 검토를 열며, 이미 반영된 내용은 기존 확정/전체 필터와 작품 설정에서 조회한다.
- 누적 Job은 `analysisRun`의 실행 ID·세대·순서·변경 기록 상태를 사용한다. 같은 실행의 선행 실패·미완료로 차단된 `PENDING`은 진행 중으로 세지 않아 실패 회차 재개를 막지 않는다. `SUCCEEDED+INCOMPLETE`도 미완료이며, 모든 Job의 `SEALED`와 자동 모드의 `automaticAppliedAt`까지 확인해야 후보 검토를 연다. 서버 목록 집계와 완료·실패 숫자도 같은 기준을 따른다. 차단된 대기만 남으면 `IN_PROGRESS`로 표시하지 않고 완료된 앞 회차 유무에 따라 실패/일부 실패를, 무효화된 실행은 취소를 표시한다.
- 누적 재개는 동일 Job ID를 반환할 수 있으므로 재개 응답으로 상세 Query 캐시를 갱신하고 현재 Job을 다시 조회한다. `INVALIDATED`는 기존 실행의 재개·후보 검토를 제공하지 않고 원고 목록 확인 또는 범위를 확인한 새 분석 시작을 안내한다. 내부 무효화 사유 문자열은 화면에 표시하지 않는다. 일반 회차의 기존 종료·재시도 정책은 유지한다.
- 무효화된 실행의 `새 순차 분석`은 원본 batch에서 현재 `ARCHIVED`가 아닌 회차 전체를 대상으로 한다. 확인창에서 최신 회차 목록·개수와 AI 사용량 재차감을 표시하고 명시적 시작 뒤에만 새 ordered 생성 요청을 보낸다. 현재 Job이 `PENDING/RUNNING`이면 잠근다. 서버의 시작 상태·진행 작업 검증 오류를 유지하고 기본 분석으로 자동 전환하지 않는다. 사용량 부족이면 이 확인창을 닫고 공통 사용량 안내만 유지한다.
- GH201은 기존 회차별 Job 재개와 전체 완료 뒤 batch 검토를 유지한다. 부분 검토·잔여 취소·부분 종료를 추가하지 않는다. `ANALYSIS_FUTURE_HISTORY_CONFLICT`로 생성이 거절되면 같은 batch의 자동 생성 버튼을 반복 제공하지 않고 저장된 원고 목록의 기존 개별 직접 검토 경로를 안내한다. `ANALYSIS_ORDERED_JOB_RETRY_REQUIRED`는 기존 분석 목록으로 안내한다. 일반 모드 오류·일시적 작업 충돌을 영구 거절로 추측하지 않는다. 재개 응답 유실/충돌 뒤에는 기존 Job을 다시 조회하며 새 분석을 만들지 않는다. 자세한 계약은 `docs/analysis-recovery.md`를 따른다.
- 세계관 순차 후보의 복구 안내는 `sourceAnalysisJobStatus`·`sourceAnalysisJournalStatus`를 사용해 진행·실패·무효화를 구분한다. 후보 PENDING만으로 중단을 단정하지 않고 원본 상태 없는 구응답은 확인 안내로 둔다. 사용량 부족은 일반 후보만 서버의 배치 전체 `canResumeTokenInterruptedComparisons`에 따라 비교 재개를 제공하고, 순차 후보는 기존 회차 분석 목록으로 안내한다. 별도 비교 Job 수와 현재 페이지의 후보로 원본 실행 상태·전체 배치 재개 가능 여부를 추측하지 않는다.
- ordered 후보는 개별 재비교 API를 호출하지 않는다. 자동 완료 후 서버가 직접 검토를 허용한 후보는 기존 검토 흐름을 유지하고, legacy/중단 후보에 개별 재비교 버튼이나 자동 재비교 effect를 제공하지 않는다.
- 비동기 Job의 `failureCode=AI_TOKEN_QUOTA_EXHAUSTED`도 전역 사용량 안내 이벤트를 발생시킨다. `tokenInterruptedAfterExtraction=true`이면 전체 회차 실패 재시도에 포함하지 않고, 보존된 결과와 세계관 중단 건수를 안내한 뒤 `candidateType=world` 검토로 이동시킨다. 단, 현재 대상 회차가 `ARCHIVED`이면 결과 이용 불가가 우선이므로 검토 이동과 재시도를 모두 막습니다. 분석 목록의 한 갱신에서 여러 배치가 함께 종료되면 새 중단 건수를 합산해 한 번 안내하며 첫 배치만 소비하지 않습니다.
- 사용량 소진 모달은 생성 SDK로 미처리 추가 사용량 요청을 먼저 조회하고, 요청이 없을 때만 trim 후 Unicode 35~1000자인 `feedback`과 발생 원인 `context`를 전송한다. 입력 폼 액션은 `제출`과 `취소`로 구분하고, 입력 실패 시 내용을 유지하며 한 회원의 미처리 요청은 하나만 허용한다. 서비스 이메일은 보조 연락처로 표시하며 원고·민감정보와 정확한 token 수치는 전송·노출하지 않는다. 동기 요청이 사용량 부족으로 막히면 그 요청을 시작한 확인 모달을 닫아 사용량 안내 종료 뒤 다시 드러나지 않게 한다. 운영자 승인 UI는 만들지 않고 Backend가 신규 회원 초기 지급량과 같은 설정값을 추가 지급하며, 사이드바의 남은 사용량은 서버 `remainingPercent`만 막대와 퍼센트로 표시하고 30초 간격으로만 갱신한다(#418). 토큰 수와 분석 중 짧은 간격 갱신은 추가하지 않는다.
- 실패 원문은 화면에 직접 표시하지 않는다. Job과 후보의 typed failure code 및 Backend가 정규화한 사용자 메시지만 사용하고 내부 URL, `Client error 409`, stack trace를 렌더링하지 않는다.
- 분석 목록은 생성 SDK의 배치 요약만 사용해 `UploadBatch` 단위로 10개씩 서버 페이지네이션하고, URL의 1-based `analysisPage`를 API의 0-based `page`로 변환합니다. 회차는 `episodeStatus`/`episodeJobGroups`, 설정집은 `settingBooks`의 정규화 상태·origin·후보 수로 표시·이동하며 전체 Job/설정집/회차/개별 상세/후보 조회로 보완하지 않습니다. 큰 상태 JSON·원문을 목록에 읽지 않기 위한 경계이며 새 요약 계약을 제공하는 Backend를 먼저 배포합니다. 상세는 이동한 기존 화면에서 읽습니다. 분석 목록과 오류 리포트 목록 카드의 `기록 삭제`는 서버 `historyDeletable`일 때만 보이고, 같은 확인창(목록별 문구)·같은 요청 뒤 목록에서만 숨긴다(#401, #429). 서버가 업로드 묶음 단위로 숨기므로 한 목록에서 지우면 다른 목록의 같은 묶음 카드와 원고 목록 위 안내도 사라진다. 삭제한 회차의 검수 report는 서버가 배치 요약에서 빼므로 화면에서 회차 상태로 거르지 않는다(#429). [분석 목록 요약 계약](docs/analysis-list-summary.md)을 따릅니다.
- 분석 목록(`nav=analyses`)과 사이드바 오류 리포트 목록(`nav=reports`)은 같은 배치 요약을 `kind=ANALYSIS`/`kind=VALIDATION`으로 따로 페이지 조회한다. 화면 필터로 나누면 페이지마다 카드 수가 달라지기 때문이다. 검수 배치는 검토 종료가 만든 설정 추출 Job부터 분석 목록에도 나오며 그 카드는 추출 그룹 상태로 표시하고 추출 로딩창·결과·오류 리포트를 연다. 검수 접수 뒤에는 설정 추출 로딩창과 같은 구성의 검수 로딩창(`validationReportId`, reviewStage 단계 칩)에 머물고, 오류 리포트의 `설정 추출 중/실패` 안내는 `extractionJobId`로 추출 로딩창(`fromReportId`)을 연다. 재검수 접수도 같은 검수 로딩창으로 가고, 검수 회차의 교체 창은 `파일 변경하고 재검수`로 교체 뒤 리포트 주소의 `recheck=1`로 리포트 재검수 경로를 한 번만 실행한다(서버 교체 API는 검사하지 않는다). 리포트 항목 상세의 `원고 고치기`·`설정 고치기`는 리포트를 떠나지 않고 그 위에 창을 띄운다(#428): 원고는 원고 목록과 같은 `EpisodeFileReplaceModal`(리포트 회차 `staging.episodeId`, 교체 뒤 같은 주소에 `recheck=1`을 replace로 붙이고 플래그 OFF면 창만 닫는다), 설정은 `CharacterDatabase detailOnly`(편집으로 바로 열기)·`WorldSettingDatabase detailOnly`(목록 조회·목록용 주소 키를 읽거나 쓰지 않음)에 대시보드와 같은 정정 저장(`useReportSettingLink.tsx`의 `useInPlaceCorrection`)을 붙인다. 원고 목록의 `modal=episode-replace`·`returnTo=validation-report` 주소는 이미 공유된 링크를 위해 계속 받는다. 로딩창의 검사 중 세부 칩은 걸린 시간으로만 넘기는 표시용이다. 흐름은 `docs/screen-flow.md` "오류 리포트 목록과 설정 추출 연결"을 따른다.
- 배치의 `REVIEW_REQUIRED`는 회차 분석 완료 후 남은 설정 확인을 뜻한다. 목록은 `분석 완료 · N개 확인 가능`으로 표시하며 캐릭터·세계관 미확정 수를 합산한다. 다음 분석 시작 가능 여부는 GH369 검사 응답으로 판단하며 목록 DTO에 없는 자동/수동 여부를 추측하지 않는다. 직접 검토의 완료 버튼 조건은 유지한다.
- 설정 검색은 URL에 `q`, `factType`, `scope`, 1-based `page`, 고정 `size=20`을 유지하고 API 호출에서만 `page`를 0-based로 변환합니다. 검색어·필터 변경은 URL 페이지를 1로 되돌리고, Fact 상세 모달을 닫을 때는 `modal`과 `factId`만 제거합니다.
- 원고 목록은 행별 진행·결과·실패 재시도 대신 최근 배치 상태 배너에서 분석 목록으로 안내합니다. 원문 변경으로 `REANALYSIS_REQUIRED`가 된 회차의 새 분석 시작 액션은 별도로 유지합니다.
- 원고 목록은 행의 `IN_PROGRESS`뿐 아니라 원고 화면의 배치 진행 조회에서도 활성 분석을 감지해 10초 갱신한다. 배치 진행 시작·종료 전이에는 목록을 즉시 무효화하고 종료 후 최종 상태를 받는다. 업로드·재분석 Job 생성 성공 시에도 해당 작품의 원고 목록과 분석 배치 캐시를 함께 무효화한다. 목록·배치에 활성 작업이 없으면 반복 조회를 멈추며, 캐시 상태를 바탕으로 서버 분석 상태를 추측해 덮어쓰지 않는다.
- 파일을 교체한 회차의 `재분석`은 원문 청킹과 캐릭터·세계관 후보 재추출이 목적이므로 `episodeId`를 지정한 `SETTING_EXTRACTION` Job을 생성합니다. 시작 전에는 변경한 회차만 다시 분석하고 이미 완료된 뒤 회차의 결과를 보존한다고 안내합니다. 확정 설정은 자동 변경되지 않으며 직접 검토·확정할 때 뒤 회차의 같은 항목과 직접 수정한 값을 보호하면 이력에 저장하고, 그 외에는 선택한 반영 방식에 따라 현재 설정에도 반영할 수 있습니다. 구현되지 않은 충돌 검수용 `EPISODE_VALIDATION`으로 보내지 않되 과거 검수 Job의 진행 화면 조회 호환은 유지합니다.
- 원문 교체 후 재분석은 `reviewMode=MANUAL`을 명시해 기존 확정 설정을 자동 변경하지 않는 안내를 지킵니다. 새 원고 업로드의 기본 자동 반영 정책은 유지합니다.
- GH201 원문 교체는 완료된 뒤 회차의 분석을 자동 재시작하지 않는다. 진행·실패로 입력이 고정된 미완료 분석의 변경 제한은 서버 판단을 표시한다. 확정 결과의 `historyOnly`는 `CONFIRMED_ONLY`에서도 서버 응답대로 표시하며 프론트가 회차 번호·mode·제안 operation만으로 현재값 반영을 추측하지 않는다.

- 일반 의견은 trim 후 Unicode 10~1000자이며 별도 사용량 소진 요청의 35~1000자 제약과 구분한다. 자동 의견 안내는 실제 업로드 회차가 활성 작품 합계 3개 이상인 계정 중 기존 의견·노출 이력이 없는 경우, 원고 목록의 안전한 시점에만 서버의 일회 노출 권한을 받은 뒤 표시한다. 브라우저 저장소나 마지막 회차 번호로 계정별 대상 여부를 추정하지 않는다.

## 인증과 세션

- `/login`과 `/signup`은 랜딩 위에 표시하는 라우트 모달로 유지합니다. 랜딩에서 열 때만 브라우저 뒤로가기로 닫고, 직접 진입·보호 라우트 리다이렉트로 연 경우 닫을 때 `/landing`으로 대체 이동합니다. 로그인↔회원가입 전환과 인증 성공에는 `replace`를 사용하며, 로그아웃은 `/landing`으로 대체 이동합니다.
- `/demo`는 `PrivateRoute`와 Auth용 `PublicLayout` 밖의 독립 공개 라우트로 유지합니다. `interactiveDemoFixture.ts`와 컴포넌트 메모리만 사용하고 생성 SDK·API·localStorage·sessionStorage에 연결하지 않으며, 새로고침과 `다시 체험하기`는 첫 단계로 초기화합니다.
- `/demo`의 결과 탐색 화면은 배포 화면의 `CharacterDatabase`, `CharacterTimelineModal`, `WorldSettingDatabase`를 fixture 주입으로 그대로 재사용합니다. 같은 화면을 데모 전용 JSX·CSS로 복제하지 않습니다.
- `/demo`는 진입·새 화면·재체험 시 맨 위에서 읽게 한다. 안내 대상을 보여주려고 자동 스크롤하거나 초기 포커스를 보내지 않으며, 안내 변경·화면 회전에도 사용자의 읽는 위치를 유지한다. 사용자가 직접 연 수정 폼의 입력 포커스는 `preventScroll`로 처리한다.
- access token은 응답 body에서 받아 localStorage에 저장하고, refresh token은 HttpOnly 쿠키로만 취급합니다. refresh token을 JavaScript에서 읽거나 로그에 남기지 않습니다.
- 모든 백엔드 요청은 `credentials: include`와 공통 `fetchWithAuth` 경로를 유지합니다.
- 결제창 복귀의 주문번호는 서버에 승인 확인을 요청하는 데만 쓴다. 토큰 충전 완료는 회원 본인 주문의 `credited=true` 응답으로 표시한다. `/billing/history`는 로그인 세대별로 조회하며 서버의 충전·차감·소멸·가용 잔액을 그대로 표시한다.
- 보호 API의 401은 refresh 한 번과 원 요청 한 번만 재시도하며, signup/login/signup-policy/email-verifications/phone-verifications/refresh/logout에는 refresh 재시도를 적용하지 않습니다.
- 로그아웃이나 세션 제거 시 진행 중인 refresh를 즉시 무효화하고, 이전 세션에서 시작된 refresh 응답으로 access token을 복원하지 않습니다.
- 회원가입은 `signup-policy`의 서버 지정 `EMAIL`/`PHONE` 인증을 사용합니다. 정책 조회 실패 시 가입을 막고 재시도를 제공합니다. EMAIL은 전화번호 입력 없이 `email-verifications` 확인 뒤 `emailVerificationToken`을, PHONE은 기존 `phoneVerificationToken`을 보냅니다. 이메일은 trim만 적용하고 대소문자를 보존합니다. 인증 대상 변경 시 토큰·진행 상태와 이전 발송·확인의 늦은 응답을 폐기합니다.
- 회원가입 화면은 Backend의 현재 `PUBLISHED` 이용약관·개인정보처리방침을 조회해 한 체크박스로 동의·확인을 함께 표시하고, 만 14세 이상 확인은 별도 필수 체크로 표시합니다. 가입 요청에는 `termsAccepted`, `privacyPolicyAcknowledged`, `age14OrOlderConfirmed`와 사용자가 본 `termsDocumentId`, `privacyPolicyDocumentId`를 보냅니다.
- Backend가 가입 시점의 현재 게시본과 문서 ID를 같은 트랜잭션에서 검증하고 문서 FK·종류·버전·행위·서버 기록 시각을 저장합니다. 문서가 교체된 409 응답에서는 체크를 해제하고 최신 게시본을 다시 조회해 재확인받습니다. Front에 문서 원문이나 현재 버전을 하드코딩하지 않습니다.
- AI 원고 처리 정책은 개인정보처리방침에 포함한다. GH219 사용자 요청에 따라 회차 업로드의 모든 방식과 분리 확인 화면에 “원고와 분석 결과는 AI 학습에 사용하지 않습니다.”를 짧게 표시한다. 별도 동의·확인창은 추가하지 않는다.
- GA4·Meta Pixel의 자동 수집 항목·목적·보유기간·국외 처리·거부방법은 개인정보처리방침에 공개합니다. 별도 쿠키 배너나 회원가입 선택 체크박스는 두지 않으며 실제 측정 코드는 NVM-308·NVM-309 범위에서 방침과 일치하도록 설치합니다.
- GA4는 `vite.config.ts`의 `ga4Plugin`이 Vercel Production 빌드에서 환경변수 `GA_MEASUREMENT_ID`가 올바를 때만 `gtag.js`를 주입합니다. 로컬·Preview·ID 미설정 빌드에서는 동작하지 않아 e2e와 개발 데이터에 섞이지 않습니다. 자동 `page_view`는 끄고 `AnalyticsPageView`가 Meta Pixel과 같은 경로 규칙(리다이렉트 전용 경로 제외, 연속 같은 경로 중복 제거)으로 `ga4.ts`의 `trackGaPageView`를 호출합니다. 전송 주소에는 UTM만 남기고 나머지 query는 버립니다. GA4가 스스로 보내는 `user_engagement` 같은 자동 이벤트도 같은 주소를 쓰도록 `page_view` 직전에 `gtag('set', { page_location })`으로 전역값을 지정합니다. Google 신호·광고 개인화 신호는 끕니다. 전환 이벤트는 가입 성공 직후의 `sign_up`(`SSignup.tsx`)과 데모를 완료 화면으로 넘길 때의 `demo_complete`(`SInteractiveDemo.tsx`의 `finishDemo`)만 매개변수 없이 보내고, 데모 시작은 `/demo`의 `page_view`로 봅니다(#425). 첫 분석 완료 `first_analysis_complete`는 브라우저가 첫 분석인지 알 수 없으므로 서버의 `first-analysis-completion-reports` 조회·선점 결과만 따릅니다(#426). 로그인 레이아웃의 `FirstAnalysisCompletionReporter`가 앱 진입 때 확인하고, 업로드·설정집 진행 화면이 완료를 본 순간 `recheckFirstAnalysisCompletionReport`로 다시 확인하며, claim이 `true`일 때만 매개변수 없이 보냅니다. GA4(`gtag`)가 없는 환경에서는 조회·선점하지 않습니다. Preview도 운영 API를 쓰므로 선점하면 이벤트 없이 기록만 소비되기 때문입니다. 새 측정 이벤트를 추가하면 개인정보처리방침의 이벤트 범위와 일치하는지 먼저 확인합니다.
- GA4 관리 콘솔(코드로 제어할 수 없는 설정): 이벤트·사용자 데이터 보존 14개월, Google 신호 끔, 사용자 제공 데이터 수집 끔, 향상된 측정의 `페이지 변경 이벤트(브라우저 기록)`와 `사이트 검색`은 끈다. 앞의 것은 직접 보내는 `page_view`와 중복되고, 뒤의 것은 `?q=` 같은 query를 검색어로 수집하기 때문입니다.
- 인증 진행 복원에는 이메일·전화번호별 sessionStorage 키에 `verificationId`, 인증 대상, 인증 만료 시각, 재전송 가능 시각만 보관합니다. 인증번호·비밀번호·가입 토큰은 컴포넌트 메모리에만 두고 브라우저 저장소·로그·공유 Mutation 캐시에 남기지 않습니다.
- 실제 Backend를 사용하는 live E2E는 매 실행마다 가입하지 않고 사전에 휴대폰 인증된 전용 계정으로 로그인합니다.
- 회원가입은 가입과 토큰 발급을 한 요청으로 완료합니다. 소셜 로그인은 실제 OAuth 계약이 준비되기 전까지 비활성 상태로 둡니다.
- 실제 로그인·회원가입 성공으로 access token을 저장할 때는 데모 모드와 데모 작품 데이터를 함께 제거해 실제 API 모드로 전환합니다.
- 인증 상태는 `GET /api/v1/auth/me`로 검증하며, localStorage 토큰 존재만으로 로그인 성공을 판단하지 않습니다.
- `/auth/me`의 401에서만 세션을 제거하고 로그인으로 이동합니다. 5xx나 네트워크 오류에서는 토큰을 유지하고 보호 화면 진입을 보류한 채 재시도를 제공합니다.

## 변경 원칙

- 제품 브랜드는 `ui-v2/BrandLogo.tsx`에서 왼쪽 `public/brand/catchhole-glossy-v1.png` 심볼과 오른쪽 기존 `catchhole-wordmark.png`를 함께 표시합니다. 글자를 제거하거나 새 폰트로 대체하지 않으며, 워드마크 원본 여백 크롭을 심볼에 적용하지 않습니다. 파비콘은 심볼 단독입니다. 공유 카드 제목·설명·절대 이미지 URL은 크롤러가 JavaScript 없이 읽는 `index.html`에서 유지합니다.

- 회원가입을 포함한 화면 디자인·상태·흐름을 바꾸면 `design/catchhole.pen`, `docs/data-requirements/auth.md`, `docs/screen-flow.md`를 구현과 함께 갱신하고 기존 Obsidian Violet 토큰을 재사용합니다.
- `/demo`의 단계·코치마크·CTA 흐름을 바꾸면 `design/catchhole.pen`, `docs/screen-flow.md`, `design/PENCIL_MIGRATION.md`의 대표 프레임과 Workflow 정보를 함께 갱신합니다.
- OmD 스킬은 저장소의 `.cursor/skills/`에 복제하지 않고 각 에이전트의 전역 설치본을 사용합니다. Cursor 규칙에는 저장소에 존재하지 않는 로컬 스킬 경로나 slash command를 안내하지 않습니다.
- Theme V2의 밝은 modal·card surface 안에서는 legacy dark `C.t*` 색상을 인라인으로 지정하지 않고 `--ch-*` 의미 토큰을 사용합니다. 연락처·액션 같은 일반 크기 텍스트는 실제 브라우저에서 4.5:1 이상 명암비와 식별 수단을 검증하고 E2E 스타일 assertion을 남겨, CSS override와 인라인 색상 조합으로 글자가 사라지는 회귀를 막습니다. 밝은 surface의 작은 경고 텍스트·액션에는 장식용 `--ch-warning` 대신 명암비를 보장한 `--ch-warning-ink`를 사용합니다.
- 사용자 입력 제약은 프론트 검증과 OpenAPI DTO 계약을 일치시킵니다.
- 민감한 토큰, 쿠키, 비밀번호를 테스트 출력·문서·커밋에 남기지 않습니다.
- 커밋과 push는 실제 연동 검증이 끝나고 사용자가 명시적으로 요청한 뒤에만 수행합니다.

## 설정 후보 검토

- 캐릭터 검토의 세계관 집계는 생성 SDK의 `/world-setting-candidates/summary`로 `batchId`와 선택 `sourceAnalysisJobId`만 전달해 읽는다. 집계를 위해 세계관 상세 목록을 요청하거나 실패를 0으로 대체하지 않는다. 처리 중 전체 집계의 기존 2초 갱신과 마지막 성공값을 유지하고, 세계관 변경·재개·결정 저장/복구 및 자동 반영 후 같은 범위의 summary 캐시도 무효화한다.

- 캐릭터 후보의 화면 설정명은 Backend의 `attributeDisplayName`을 우선 사용한다. 응답에 없거나 비어 있을 때만 기존 표시명 fallback을 적용하며, 저장·수정 요청에는 원래 `attributeName`을 보낸다. DB에 추가한 스키마의 표시명을 프론트 번역 목록에 중복 등록하지 않는다.

- 기본 검토 상태 필터는 `PENDING_REVIEW`로 유지한다. 이 기본 검토 흐름에서 확정·무시 후에는 서버에서 다시 받은 다음 검토 대기 후보를 자동 선택하고, `ALL`은 URL에 명시해 기본값과 구분한다.
- 후보 수정 폼은 사용자용 설정명과 표시값만 전송한다. `valueType`, `valueJson`, 원문 근거와 raw AI payload를 클라이언트에서 재조립하거나 수정 요청에 포함하지 않는다.
- 고정 schema 설정명은 잠그고, 동적 pattern 설정명은 기존 prefix를 잠근 채 suffix만 수정한다. 편집 가능 여부와 prefix는 Backend 응답의 `attributeNameEditable`, `attributeNamePrefix`만 사용하며 FE key 목록으로 추측하지 않는다. 최종 key 검증과 `valueJson.name` 동기화도 Backend 계약을 따른다.
- 내용 미수정 후보의 rich JSON은 Backend가 유지한다. `SettingValueType.JSON` 복합 후보의 이름 또는 값이 실제로 바뀌면 현재 JSON을 name-only로 축소하는 MVP 정책이며, 숨은 level·effect·quantity를 FE가 추측해 보존하지 않는다.
- 비어 있는 표시값은 빈 문자열이 아니라 `null`로 전송해 원래 `null`인 후보를 실제 수정으로 오인하지 않게 한다.
- 캐릭터 연결 변경은 후보 내용 수정과 별도 mutation으로 처리한다. 기존 캐릭터 연결과 신규 등록 예정 지정은 모두 `PENDING_REVIEW`를 유지하며, 실패하면 사용자의 모달 입력과 선택을 유지한다.
- 캐릭터 직접 검토 선택은 서버의 `reviewedApplicationMode`를 사용하고 로컬 Set으로 완료를 추측하지 않는다. 내용·대상 변경 시 서버가 선택을 무효화하며, 대상만 선택해도 안전한 ADD 등은 서버가 명시적으로 재승인한 결과만 따른다. 의미·시점 보류는 대상 연결만으로 해소하지 않는다. PATCH와 저장된 검토 선택의 confirm에 응답의 `expectedUpdatedAt`을 전달한다.
- `MATCHED`와 `AUTO_MATCHED_BY_NAME`은 모두 연결 완료로 조회하되 배지에서는 분석 시점부터 존재한 기존 캐릭터 연결과 이번 확정에서 생성된 신규 캐릭터 연결을 구분한다. 신규 캐릭터를 만든 최초 확정 후보와 같은 이름으로 자동 연결된 형제 후보는 모두 `AUTO_MATCHED_BY_NAME`이다.
- 캐릭터 후보의 2차 비교는 세계관 후보 DTO·컴포넌트와 합치지 않는다. 공통 색상·상태 표현만 재사용하고, 캐릭터에는 `AI 제안대로 현재 설정 반영(APPLY_PROPOSAL)`과 `이력에만 저장(HISTORY_ONLY)` 두 확정 방식만 노출한다.
- 캐릭터 후보 목록은 같은 분석 배치에서 기존 연결은 캐릭터 ID, 미연결은 정규화한 이름별로 묶으며 서버의 `groupKey`를 사용한다. 단건 연결 변경은 해당 후보만 이동하며 화면은 현재 묶음·페이지·스크롤을 유지한다. 연결한 묶음으로의 이동은 안내의 버튼으로 사용자가 선택하고(후보 ID로 실제 그룹·페이지를 찾는다), 현재 묶음이 비면 직전 목록 순서의 다음 미처리 묶음을 선택한다. 단, 미연결(`미상`·빈 이름, `isUnlinkedCandidateGroup`) 묶음에서 시작한 단건·선택 연결과 제외는 어떤 경우에도 다른 묶음으로 옮기지 않는다(운영 피드백: 미상에서 먼저 다 정하고 옮긴 인물은 나중에 한꺼번에 본다). 연결 안내에는 `(이번에 연결 N개 · M명)`과 이 묶음에 머문다는 문장을 붙이고, 묶음이 비면 URL `group`을 그대로 둔 채 그 자리에 완료 상태(`미연결 후보를 모두 정리했어요.`, 이번 화면에서 옮긴 인물 묶음별 `보기`, 직전 목록에서 뒤 → 앞쪽 → 새로 생긴 묶음 순의 `다음 미처리 묶음`)를 보이고 완료 제목에 초점을 둔다(`unlinkedGroupAfterChange`·`nextGroupKeyWrapping`). 연결로 생긴 인물 묶음이 앞에 끼어 미연결 묶음이 다음 페이지로 밀리면 그 페이지로 따라가고, 마지막 페이지가 사라져도 묶음 자리는 지우지 않는다. 다른 페이지를 읽지 못하면 비었다고 단정하거나 첫 묶음으로 옮기지 않고 묶음 자리를 붙잡은 채 `남은 미연결 후보 위치를 확인하지 못했어요.`와 같은 탐색을 다시 하는 `다시 시도`를 보인다(작가가 직접 고른 묶음은 따른다). 늦게 끝난 저장(응답 유실 복구 포함)은 보낸 묶음·필터에 작가가 그대로 있을 때만 이 처리를 하고, 검토 범위가 바뀐 뒤 끝난 연결은 옮긴 기록에 넣지 않는다. 옮긴 기록은 화면 메모리에만 두며, 기록한 후보가 어디서든(이름 있는 묶음·묶음 일괄 연결·응답 유실 복구) 다시 연결되면 새 대상으로 맞추고 `보기`는 그 묶음이 지금 목록에 있으면 바로 열고 없으면 그 묶음에 있다고 기록된 후보 ID로 찾는다. 새로고침·탭 왕복 뒤 미연결 묶음 URL은 연결·제외 직후와 같은 기준으로 다룬다: 지금 페이지에 없으면 다른 페이지를 확인한 뒤, `전체` 필터처럼 처리된 후보만 남아 목록에 있으면 바로 완료 상태로 복원하고 왼쪽 목록을 안내한다. 이름 없는 묶음의 화면 key는 첫 후보와 무관한 고정 `__unnamed__:blank`다. 미연결(`미상`·빈 이름) 묶음은 같은 인물로 표현하지 않는다. 내용·반영 방식 저장은 현재 그룹을 유지한다. 연결된 후보의 표시 이름은 실제 캐릭터 이름이며 원문 표현은 별도 보존한다. `미상` 미연결 그룹은 마지막에 둔다. 그룹 상세은 모든 row를 세로로 이어서 보여준다. row별 설정명·설정값 수정과 제외, 단건 캐릭터 연결은 유지하되 단건 확정은 노출하지 않는다. 이름 있는 묶음 header의 `캐릭터 일괄 연결`은 모든 대기 후보를 하나의 기존 캐릭터 또는 동일 이름의 신규 캐릭터 등록 예정 상태로 함께 바꾸며, 일반 수정 폼에서는 캐릭터 이름을 편집하지 않는다. 체크한 후보만 연결하는 `selected-character-match`는 요청한 ID만 바꾸며 묶음 전체를 요구하지 않는다. 미연결 묶음에는 묶음 전체 일괄 연결을 두지 않고 체크한 설정만 연결한다. 체크는 화면에 그려진 대기 후보만 대상이며(필터로 숨은 후보 제외) 묶음·필터·페이지를 바꾸면 비운다. 선택 연결 요청은 API 상한에 맞춰 한 번에 100개(세계관은 원문 수)까지이며, 넘으면 연결 버튼을 잠그고 `한 번에 100개까지 연결할 수 있어요. 선택을 줄여 주세요.`를 보여 준다(모두 선택은 실제로 전부 고른다). 선택 연결이 거절되면 `error.context.candidateIds`의 후보만 표시하고 선택과 모달 입력을 유지하며, 응답을 잃으면 각 후보를 다시 읽어 요청한 대상에 연결됐는지 확인한다. 캐릭터 연결 검색은 `GET /characters?query=` 서버 검색이며 클라이언트 필터를 쓰지 않는다. 연결 미리보기는 `GET /characters/{id}` 상세에서 후보 key를 찾아 보여 주되 비교 결과로 표현하지 않고, 상세를 읽지 못한 경우를 기존값 없음과 구분한다.
- 저장 응답을 받지 못한 선택(캐릭터 연결·반영 방식·제외·재비교·그룹 확정, 세계관 결정 저장·그룹 확정)은 재조회로 서버 값을 확인하기 전까지 저장 완료로 표시하지 않는다. 곧바로 다시 읽고 1→3→8초 뒤 최대 3회 더 확인하며(첫 재조회가 아직 이전 값·대기여도 확인과 잠금을 이어 가고, 끝까지 다르면 세계관은 `저장되지 않았어요`/`확정되지 않았어요`로, 캐릭터 선택·묶음 연결은 `요청한 대로 연결되지 않았어요`로 정리하고 잠금을 푼다. 확인하지 못한 선택·묶음 연결 요청은 체크·모달과 무관하게 그 후보가 있는 묶음의 확정 영역에 확인·다시 시도를 두고, 그 후보의 단건 저장이 확인되면 다시 읽어 정리한다), 재조회·재시도는 서버의 상태 기반 멱등성(같은 대상 재연결 no-op, 그룹 확정 decision hash)에 기대고 반영 방식 재시도는 최신 `updatedAt`으로 보낸다. 결과 미확인 분류는 `isResponseLost` 하나로 한다(서버 오류 응답과 보내기 전 화면 거절 `ClientRejectedError`만 실패, 본문 읽기·해석 실패를 포함한 나머지는 재조회). 자동 확인 동안 그 요청에 제출한 후보(그룹 확정 포함)의 다른 쓰기와 그 후보를 포함한 묶음·선택 연결을 잠그고 버튼과 핸들러가 같은 판정을 쓴다. 확정 복구는 대기가 아님이 아니라 `CONFIRMED`(제외 제안·EXCLUDE 결정은 `DISMISSED`)를 확인한다. 재조회로 확인한 성공은 정상 응답과 같은 성공 후 처리 함수(캐릭터 `afterConfirmSaved`·`afterUpdateSaved`·`afterLinksSaved`·`afterGroupLinked`, 세계관 `finishDecisionSave`·`afterGroupConfirmed`)를 쓴다. 세계관 결정 저장 뒤 이동은 응답의 묶음 키가 아니라 저장한 후보로 서버 목록에서 묶음·페이지를 찾는다. 결과를 확인하는 동안 열린 수정·연결 모달은 입력·저장을 잠그고(닫기는 허용) 확인 안내를 보인다. 서버에 저장하지 않는 로컬 선택은 `선택됨 · 확정할 때 적용`으로 저장 완료와 구분한다. 확정 뒤에는 직전 목록 순서의 다음 미처리 그룹을 열고 제목에 초점을 둔다.
- `확정하고 다음`은 기존 그룹 확정 요청 그대로이며 성공 뒤 직전 목록 순서의 다음 미처리 묶음으로 이동한다(사라진 묶음 뒤에 있던 묶음 → 직전 목록에 없던 묶음 → 첫 묶음 순). 같은 탭에 열 묶음이 없으면 `모두 확정`이고, 탭의 마지막 묶음은 자동 전환하지 않고 완료 상태와 다른 종류 이동 버튼을 보여 준다. `전체` 상태 필터에서는 지금 페이지에 미처리 묶음이 없으면 다음 페이지부터(끝나면 첫 페이지부터) 읽어 첫 미처리 묶음과 페이지로 옮기고, 끝까지 없으면 확정한 묶음에 머물러 같은 완료 안내를 보여 준다. 이때 `확정하고 다음`/`모두 확정`은 같은 필터의 미처리 묶음 수로 판단한다. 차단 사유는 후보 ID와 함께 계산해(`computeGroupConfirmBlock`·`computeWorldGroupConfirmBlock`) `결정 필요 N`과 `다음 미결정 항목`에 쓰며 문장은 기존 체인 그대로다. 확정 영역은 상세 스크롤 영역 하단에 sticky로 붙으므로 그룹 카드에 `overflow: hidden`을 쓰지 않는다(`clip` 사용). 결정 완료 카드는 처음 열 때 요약으로 접되 수정·제외·연결 변경은 유지하고, 막는 후보·저장 중·결과 미확인·오류는 항상 펼친다. 단축키는 Alt 조합만 쓰고 글자 입력·선택 메뉴·한글 조합·모달 중에는 처리하지 않는다. 검토 화면의 선택 카드는 radiogroup(방향키는 초점만, Space·Enter로 선택)이고 가족 관계·검수 판단 카드는 기존 토글 버튼(`semantics="toggle"`)을 유지한다.
- 검토 화면의 스크롤·초점 후보는 sessionStorage `catchhole:review-position:<workId>:<batchId>:<sourceAnalysisJobId|EPISODE>:<character|world>`에 24시간 보관하고 URL에는 넣지 않는다. 공유 링크에 의미가 없고 history를 늘리지 않아야 하며, 탭 전환은 화면을 언마운트하므로 메모리 상태로는 복원할 수 없기 때문이다. 같은 그룹을 다시 열 때만 한 번 복원한다.
- 신규 캐릭터 그룹 화면의 목록·집계 조회는 `includeLegacyCandidates=false`를 보내 deprecated 단건 페이지의 중복 payload를 받지 않는다. 구버전 Backend가 이 파라미터를 무시하고 `groups` 없이 `candidates`만 반환하는 배포 구간에는 기존 단건 페이지를 이름별로 묶는 fallback을 유지한다. 단, legacy 응답이 여러 페이지면 같은 이름 그룹의 전체 범위를 보장할 수 없으므로 일괄 연결·확정은 잠그고 조회와 단건 작업만 허용한다. 다른 페이지를 읽는 경로(미연결 묶음 찾기·복원, 완료 상태의 `다음 미처리 묶음`, `전체` 필터의 다음 묶음)도 메인 목록과 같은 legacy 묶음 fallback(`legacyGroupPageOf`·`listDataGroups`)과 화면 전용 key를 쓰고, legacy 다중 페이지에서는 미연결 묶음을 찾지 못해도 비었다고 단정하지 않고 `위치를 확인하지 못했어요`와 `다시 시도`를 보인다.
- 비교 결과의 사용자용 diff는 Backend의 `proposedFactValue`와 `snapshotChanges[].beforeFactValue/proposedFactValue`를 우선한다. 구조화 JSON을 화면에서 다시 조립하지 않으며 구응답 호환 표시가 필요할 때만 fallback으로 직렬화한다.
- 후보의 `valueValidation.status=INVALID`는 row 내 danger 경고와 Backend `message`로 표시하고 그룹 확정과 비교 시작·재시도를 잠근다. `repairable=true`만 수정·제외를 허용하고, schema 해석 오류인 `false`는 수정 버튼을 잠근 채 제외만 유지한다. 수정 불가일 때는 Backend의 입력 지시 대신 `설정값의 형식을 확인해야 합니다.`와 원문 확인·제외 선택을 안내한다. NUMBER 수정값은 숫자 문자열, BOOLEAN은 소문자 `true`/`false`로 프론트에서도 검증하며, 저장 성공 후 재조회한 `VALID` 결과에서만 비교와 확정 잠금을 해제한다.
- `CONFIRMED_ONLY` 캐릭터의 완료된 단일 회차 수동 검토는 남은 그룹 전체에 `acceptDisplayedResults=true`와 후보별 `expectedUpdatedAt`을 보내 표시된 최종 결과를 승인한다. 내용 수정·제외로 다른 후보를 재비교하지 않으며 저장된 초안은 `reviewedApplicationMode`와 `applyEditedValue=true`를 사용한다. 서로 다른 원본 Job의 후보가 섞인 구형 그룹은 최신 `COMPLETED` 비교 revision 검증을 유지한다. 서버가 명시한 `analysisMode=ORDERED_PROVISIONAL` 후보는 회차별 비교 문맥을 사용하므로 batch 공통 revision을 요구하지 않고 기존 비교 완료·자동 반영 대기·직접 수정 확인 규칙을 적용한다. 신규 캐릭터는 빈 snapshot에서 같은 그룹 후보를 순서대로 비교하고, `PENDING`·`PROCESSING`·`WAITING_FOR_CHARACTER_MATCH`이나 누락·이전 revision에서는 확정을 잠근다. 배포 전 후보가 `WAITING_FOR_CHARACTER_MATCH + UNRESOLVED`, 비교 누락, 또는 `NOT_REQUIRED`로 남아 있으면 `현재 설정 비교 시작` retry를 제공한다. `FAILED`·`RECOMPARISON_REQUIRED`는 상세와 1차 원문 근거를 유지한 채 retry를 제공하며, `EXCLUDE`는 기존 무시 액션, `REVIEW_REQUIRED`는 서버가 허용한 현재값/이력 직접 선택을 저장한 뒤 그룹 확정하며, 수동 확인을 허용하지 않은 실패는 기존 복구 경로를 따른다.

## GH215 Clear Blue 검토 화면

- 승인된 `theme-blue.html`을 기준으로 공통 사진 제목·선택 카드·값 비교·근거 펼치기를 사용한다. 기존 정적 시안과 팀 공유 HTML은 보존한다. 구현 및 43개 상태 대응표는 `docs/review-clear-blue.md`에 기록한다.
- 신규 설정은 새 값만 표시한다. 비교 실패나 비교 대상 미정을 기존값 없음으로 단정하지 않는다. 빨강/초록은 실제 반영 전후 변화, 노랑은 결정 전 비교, 중립은 제외·이력이다. 색상만으로 의미를 전달하지 않는다.
- 실제 연결 후보 API가 없는 경우 실제 등록된 대상을 조회·탐색하여 선택한다. 시안의 예시 이름이나 AI 추천을 만들어 넣지 않는다. 원문 줄바꿈을 독립적인 충돌 선택지로 추측하지 않는다.
- 세계관의 대상 연결·새 등록은 카드 선택으로 로컬 초안을 준비하고 기존 인라인 폼의 ‘이 내용으로 검토 완료’에서 서버 초안을 저장한다. 묶음의 `선택 항목 대상 연결`은 체크한 행을 실제 등록 대상(또는 이름을 입력한 새 대상) 하나에 연결하되, 대상에 같은 경로(범위+설정명)가 없는 행만 원문 경로·추출값 그대로 `ADD` 초안으로 한 번의 `PATCH /decisions`에 저장하고, 같은 경로가 있거나 원문 충돌·선택 안 경로 중복인 행은 저장하지 않고 고른 대상과 함께 행의 병합/교체·최종 내용 결정으로 남긴다. 이 저장 뒤에는 읽던 묶음을 유지한다. 행에 남긴 대상은 화면 안 초안이라 묶음·필터·페이지 이동이나 새로고침에서 사라진다. 단순 추가·범위·병합·교체 카드는 기존 즉시 저장 흐름을 유지하며 `CONFLICT`의 명시 확인도 유지한다. 서버가 저장한 초안을 확인한 뒤 완료 요약으로 접는다. 고급 수정은 유지한다. 개별 확정은 추가하지 않는다. 분석 진행·중단은 짧은 잠금/복구 안내와 기존 분석 화면 이동으로 처리하며 별도의 분석 진행 페이지를 만들지 않는다.

## GH314 신규 회차 오류 리포트

- `/episode-validation-report`와 업로드·분석 목록·원고 목록의 검수 표시는 서버 `reviewStage` 하나로 단계 문구를 고르고 `ERROR_REVIEW_*`·판단 개수로 단계를 추측하지 않는다. 판단·검토 완료·명시 반영·재시도·재검수 버튼은 서버의 `allowedActions`·`canCompleteReview`·`judgmentLocked`·`allowedJudgments`로만 연다. 모든 호출은 생성 SDK/Query options를 사용하고 `src/app/api/generated`를 고치지 않으며 URL·저장소에 원문·인용을 넣지 않는다. 업로드는 전송 전에 `getEpisodeValidationEligibility`로 다음 회차 차단을 먼저 보여 주되 권위는 업로드 409 `VALIDATION_NEXT_EPISODE_BLOCKED`다. 실제 연결 `e2e/episode-validation-live.spec.ts`는 live fixture 변수에 더해 같은 API에 붙은 추출·검수 Worker(`CATCHHOLE_E2E_VALIDATION_WORKER=1`)가 있어야 실행되며 실제 모델을 호출한다(`docs/local-image-live-tests.md`). 같은 조건의 `e2e/episode-validation-correction-live.spec.ts`는 검토 대기 리포트의 A10 설정 정정 → receipt → A11 재검수 → 새 리포트 왕복을 실제 서버로 확인한다.
- #314 F3: 목록 제목·필터·A5는 서버의 `subject`·`settingName`·`impact`/`subjectType` 필터만 쓰고 이름으로 대상을 연결하지 않는다. A10 정정은 상세 `basis[]`와 report 단건 조회 값을 그대로 옮겨 설정 관리의 저장을 `correctValidationBaselineSetting` 하나로 보내며(일반 저장 뒤 정정 금지), 409 `VALIDATION_CORRECTION_CONFLICT`는 미저장이므로 작가가 다시 저장할 때만 기준 연결 없이 일반 저장한다. #428부터 정정 창은 리포트 위에 띄우고 정정 문맥(`correctionChoices`)은 리포트의 화면 상태로만 들며 주소에는 결과 `correctionReceiptId`만 남긴다. 저장 로직은 `useCorrectionSave` 하나를 대시보드(주소의 `correction*`를 읽고 결과를 주소에 남김, 공유 링크 호환)와 리포트(`useInPlaceCorrection`, 창을 닫고 `저장됐어요. 재검수해 주세요.` 안내)가 같이 쓰고 복제하지 않는다. 리포트 위 창에서는 캐릭터의 변화 이력·이미지 변경·삭제, 세계관의 이미지 변경·대상 정보 수정을 열지 않는다. 재검수는 `allowedActions`의 `RECHECK`로만 열고 받은 `correctionReceiptId`를 보내며 상세 계약은 `docs/data-requirements/analysis.md` "F3 구현 상태"를 따른다. 오류 리포트·업로드 차단·캐릭터 정정 화면은 `design/catchhole.pen`의 `Active` 프레임(`design/PENCIL_MIGRATION.md` GH314 항목)으로 동기화되어 있으므로, 다른 화면과 같이 UI를 바꿀 때 해당 프레임도 함께 갱신한다.

- 오류 리포트 가독성(2026-11-02): 항목 상세 제목은 `대상 · 확인 항목`(서버 `topic`)과 그 아래 사유 한 문장, 비교는 `기준`(서버 `basisQuotes[].label`·문장)과 `N화`(`targetEpisodeNo`) 두 줄의 밝은 diff다. 근거·회차 표기는 서버가 만든 `label`·`episodeNo`만 쓰고 화면에서 `T1`·`R#`·`E#`·`B#`로 표기를 만들지 않으며, 판정 completion(조회 과정)은 표시하지 않는다. 근거 원문은 `usedByDecision` 조각만 보이고 나머지는 접는다. 상세 계약은 `docs/data-requirements/analysis.md` "오류 리포트 가독성 구현 상태"다.
- 오류 리포트 판정 작성 제목(2026-11-03): 설정 항목의 제목은 서버 `headline`(판정이 쓴 문장)을 그대로 쓰고 없을 때만 `findingTitle`의 기존 문장(대상·확인 항목)으로 만들며, 설명 한 줄은 판정 `reason`이고 인용 대비 문장은 사유가 없을 때만 쓴다. 문맥 블록은 서버 `quotes[]`의 구간을 모두 강조하고 합친 블록의 줄을 다시 나누지 않는다.
- 오류 리포트 문맥 블록(2026-11-03): 상세 비교는 서버 `blocks[]`만으로 `이번 원고`→`기준`→`근거` 블록을 쌓고(−/+·빨강/초록 diff, `근거로 쓴 원문` 목록, `전체 원문 보기` 링크를 되살리지 않는다), 더 보기는 생성 SDK `getValidationFindingSourceContext`를 창 경계(길이 0 anchor)에서 5줄씩 호출한다. 더 읽은 원문은 컴포넌트 메모리에만 두고 URL·브라우저 저장소·Query 캐시에 넣지 않는다. 판정이 근거로 옮기지 않은 검색 조각은 보이지 않는다(소유자 결정). 상세는 `docs/data-requirements/analysis.md` "오류 리포트 문맥 블록 구현 상태"다.

## 캐릭터 snapshot과 이력

- 캐릭터 상세의 현재값은 `WorkCharacter` snapshot을 기준으로 표시하고, `CharacterFact`는 이력과 snapshot 출처로 취급한다. 단일 `characterFactId` 존재 여부로 snapshot 설정의 저장 여부를 추측하지 않는다.
- 현재값 하나가 여러 Fact에서 합성될 수 있으므로 상세 응답의 `sourceFacts`를 사용한다. 출처가 하나면 곧바로 기존 단건 evidence query를 열고, 여러 개면 회차별 탭을 제공하되 선택한 Fact의 원문만 lazy 조회한다.
- 캐릭터 타임라인은 snapshot 기여 여부로 Fact를 숨기지 않는다. 검색은 `contributesToCurrentSnapshot`을 우선하고 구서버에서만 deprecated `isCurrent`를 fallback으로 사용한다. `CURRENT/HISTORICAL` API enum은 호환을 유지하되 화면에서는 `현재값 근거/그 외 이력`으로 표현한다.

## 세계관 설정 (NVM-268)

- `/setting-review`는 캐릭터·세계관 후보의 공통 검토 화면이지만 두 후보를 한 목록이나 한 DTO로 합치지 않는다. `candidateType=world`만 세계관 후보 생성 SDK를 사용하고, 값이 없거나 `character`면 기존 캐릭터 후보 계약을 그대로 사용한다.
- 상단·탭·하단 검토 집계: 같은 업로드 묶음의 캐릭터·세계관 목록에서 `confirmedCandidateCount`, `dismissedCandidateCount`, `directReviewCandidateCount`, `processingCandidateCount`를 합쳐 반영됨·제외됨·직접 확인·분석 중을 표시한다. 네 수의 합은 전체 후보 수이며 필터·페이지와 무관하다. 미확정 중 비교 `PENDING/PROCESSING` 또는 서버가 `automaticApplicationPending=true`로 표시한 회차의 자동 반영 대기 후보는 분석 중이고 나머지는 직접 확인이다. 정상 비교 뒤 자동 반영 보류, 연결 대기, 발견 후보, 수정안 저장 후 미확정도 직접 확인에 각각 한 번 포함한다. 새 집계가 없는 구응답은 숫자를 추측하지 않고 `—`로 표시한다. 두 종류 응답이 준비되고 남은 검토와 분석 중이 모두 0이어야 완료다.
- 후보 종류를 바꿀 때 캐릭터·세계관 탭 모두 선택 그룹을 `group`으로 보관하고 각 탭의 `reviewStatus`, `page`를 탭별 URL 보조 값에 저장해 돌아올 때 복원한다. 이전 `candidate` 딥링크는 후보가 속한 그룹을 찾은 뒤 canonical `group`으로 교체한다. 세계관 필터 `worldCategory`, `operation`과 캐릭터 `matchStatus`도 탭 전환 시 함께 보관·제거해 서로의 URL과 API 요청에 섞지 않는다.
- 세계관 후보는 EPISODE 또는 SETTING_BOOK 추출 Job의 실제 결과다. `worldrules` 원문을 클라이언트에서 후보로 추측·변환하거나 출처 없는 자동 병합을 하지 않는다.
- `SCOPE_MISMATCH`는 처리 실패가 아니라 범위 비교가 필요한 `COMPLETED + REVIEW_REQUIRED` 후보다. 원문 `scopeName/settingName`과 기존 `matchedScopeName/matchedPropertyName`을 값과 함께 나란히 표시하며, 원문 경로를 제안 경로로 덮지 않는다. 사람이 최종 반영안을 저장하기 전에는 그룹 확정을 허용하지 않고 기존 `SCOPE_UNRESOLVED`의 범위 미정 안내는 유지한다.
- 세계관 검토 사유는 `SUBJECT_UNRESOLVED` → 대상 연결 확인 필요, `SCOPE_UNRESOLVED` → 범위 확인 필요, `SCOPE_MISMATCH` → 범위 비교 필요, `BATCH_LIMIT_EXCEEDED` → 비교 분량 확인 필요, `GENERAL_UNCERTAINTY` → 대상·내용 확인 필요로 구분한다. 일반 불확실성은 정상 `COMPLETED+REVIEW_REQUIRED` 응답이며 실패로 표현하지 않는다. 사유가 없는 일반 보류와 그룹 집계는 검토 필요로 표시한다. 대상 연결 보류의 기존값은 없음이 아니라 비교 대상 미정이다. 서버 보류/실패 안내는 AI 비교 판단으로 소개하지 않는다.
- 미처리 후보의 비교가 `FAILED`여도 `manualReviewAvailable=true`이고 자동 반영 대기·사용량 중단이 아니면 주요 상태를 `검토 필요`, 보조 안내를 `자동 비교를 마치지 못해 대상과 내용을 확인해 주세요.`로 표시한다. 저장된 실패 상태·원문·진단·수동 저장 후 확정 조건은 보존하며 재분석을 요청하거나 완료로 변환하지 않는다. 수정 불가능한 값 형식은 잠긴 버튼을 누르라고 안내하지 않고 원문 확인·후보 제외를 안내한다. 실제 회차 중단, 수동 확인 불가 실패, 사용량 부족, 혼합 그룹의 실제 실패/중단은 숨기지 않는다.
- 세계관 그룹의 검토 수는 서버의 정상 검토 제안 수에 수동 확인 가능한 실패 후보를 중복 없이 더한다. 전체 반영됨·제외됨·직접 확인·분석 중 집계는 기존 서버 값을 유지한다. 반영 방식 필터의 `REVIEW_REQUIRED`는 `AI 판단 보류`로 이름 붙여 전체 직접 검토 대상과 구분하며 API 필터 값은 유지한다.
- 범위 미정 후보도 원문 설정명과 비교한 기존 설정명을 각각 유지한다. 범위 미정 원문 경로를 공통 설정이라고 단정하지 않고, 편집창에는 원문 값을 우선 채운다. 공개 `comparisonDiagnostics`는 마지막 비교에서 선택한 범위·설정명만 보여 주며 내부 규칙·후보 참조·대상 ID는 노출하지 않는다. 이 기록은 확정된 연결이 아니며 직접 저장 전 그룹 확정은 계속 차단한다.
- 직접 확인 안내는 검토 필요와 저장 완료를 의미 클래스와 밝은 Theme V2 토큰으로 구분한다. class 없는 legacy `C.bg` 인라인 배경을 추가하지 않으며, 실제 제목·본문의 명암비와 320px 화면을 함께 검증한다.
- 세계관 후보 목록·상세는 같은 `batchId`의 `분류 + 대상` 그룹으로 유지한다. 각 row는 대상 사진과 설정명을 주 제목으로, 범위는 별도 보조 정보로 표시한다. 후보 ID·비교 상태는 row별로 유지한다. 그룹 확정·제외는 전용 단일 요청을 사용하고 기존 단일 후보 mutation을 반복 호출하지 않는다.
- 세계관 검토 묶음은 분류·이름 기준이며 같은 주체로 확정됐다는 뜻이 아니다. 기본 설명에서 같은 대상으로 단정하지 않는다. 미수정·비교 완료·검토 대기 후보에 서로 다른 `targetWorldSettingId`가 명시된 경우에만 서로 다른 기존 연결 안내를 표시한다. null 대상, 비교 묶음 ID, 진단 선택 기록으로 신규 대상 동일성이나 자동 반영 보류 원인을 추론하지 않는다. `automaticReviewHoldReason`가 제공된 경우에만 같은 대상·관련 설정·현재 설정 변경·설정값·반영할 항목 확인을 자연어 배지로 구분한다. 과거 null은 보류 원인을 추측하지 않는다.
- `AI_TOKEN_QUOTA_EXHAUSTED`로 중단된 세계관 후보는 일반 `다시 비교` 대상에서 제외하고 상단에 정확한 중단 건수와 `남은 비교 재개` 배치 액션을 표시한다. 그룹 전체를 사용량 중단으로 표시하는 것은 실패 row가 모두 이 code일 때뿐이며, 다른 실패 code와 섞이면 혼합 상태와 배치 재개·일반 다시 비교를 함께 안내합니다. 재개는 생성 SDK의 배치 mutation을 한 번 호출하고 응답 뒤 목록·배치 집계를 무효화해 polling으로 진행 상태를 갱신한다. 새로고침 후에도 목록의 `activeComparisonJobCount > 0`인 동안은 재개된 `PENDING` 후보를 단건 재시도하거나 최종 중단 알림을 먼저 표시하지 않고, 값이 0인 고아 `PENDING` 후보만 자동 복구한다. 재개 완료는 `failedComparisonCount`와 `recomparisonRequiredCount`도 모두 0일 때만 성공으로 표시합니다.
- 분석 사용량 중단 알림의 배치별 확인 상태는 `AnalysisList`, `SEpisodeUpload`, `WorldSettingReview`가 공용 모듈로 공유한다. 비교가 진행 중일 때는 기준 건수를 기록하고 정산 뒤 증가한 새 중단 세대에만 알린다. 후보 집계가 아직 로드되지 않은 `undefined`를 0건 회복으로 해석하지 않으며, 실제 0건 응답에서만 다음 중단 세대를 위해 상태를 초기화한다.
- 세계관 검토의 검토 상태·세계관 분류·제안된 반영 방식 필터는 캐릭터 검토와 같이 데스크톱에서는 버튼 그룹, 768px 이하에서는 이름이 있는 native select로 표시하며, 활성값과 변경 처리는 같은 URL query 계약을 사용한다.
- 그룹 안 한 row라도 비교 대기·처리·실패·재비교 필요이면 그룹 확정을 잠근다. 재비교 중에도 이전 diff와 1차 추출 원문 근거를 유지하고, 2차 비교 응답으로 quote·회차·offset을 덮어쓰지 않는다.
- 세계관 그룹의 모든 후보가 `ORDERED_PROVISIONAL`이면 같은 설정 경로도 서로 다른 회차 사이에는 순차 갱신 대상으로 확정 요청을 허용한다. 같은 회차 중복과 분석 방식이 없거나 섞인 구응답은 기존 중복 검사를 유지한다. 실제 이전값 일치와 변경 순서는 Backend가 최종 검증한다.
- 같은 범위+설정명의 여러 1차 추출값은 AI가 후보 하나로 통합하고 `SINGLE/MERGED/CONFLICT` 상태를 반환한다. Front는 `MERGED`를 `여러 내용 정리됨`, `CONFLICT`를 `내용 확인 필요`로 표현하고 내부 enum을 노출하지 않는다. 세계관 row의 체크박스는 묶음의 `선택 항목 대상 연결`에만 쓰며 확정·제외에는 쓰지 않는다(같은 `comparisonDecisionId`의 원문은 함께 체크되고 필터로 숨을 수 있으면 잠근다). 각 row의 `제외`로 해당 후보 하나만 즉시 제외한다. 하단 고정 확정 영역은 남은 검토 대기 row 전체를 처리하는 주 버튼(`확정하고 다음`/`모두 확정`)만 두며 선택 항목 제외 버튼을 두지 않는다. 이 흐름에서 일부 row만 확정한 뒤 남은 row를 재비교하는 구형 체크박스 시나리오는 만들지 않는다. `CONFLICT` row는 최종값을 저장하기 전에는 모두 확정을 잠그되 row 제외은 허용한다. 모든 `evidenceSpans` quote는 생략 없이 표시한다.
- 미수정·검토 대기 `ADD`의 `existingRootPropertyNamesToMove`는 실제 확정 정책에 맞게 설명한다. 일반 `CONFIRMED_ONLY` 검토는 기존 `AI 비교 판단` 안에 `기존 설정명 → 제안 범위 › 설정명`과 함께 이동할 내용을 명시한다. 그룹의 검토 대기 후보가 모두 `ORDERED_PROVISIONAL + SUCCEEDED + SEALED`이면 과거 이동 제안과 이번 확정을 구분하고 기존 설정의 위치가 유지된다고 알린다. 같은 하단 안내에서 이번에 확정할 구체적인 설정 경로, 위치를 유지할 기존 설정명, 최신·직접 수정 설정 보존 시 이력 저장, 완료된 다른 회차의 결과 유지를 설명한 뒤 기존 `모두 확정` 한 번으로 처리한다. 추가 승인 단계나 과거 이동의 강제 재실행을 만들지 않는다. 작가가 연결된 제안을 수정했거나 반영 방식을 `ADD`가 아닌 것으로 바꾸면 이동 안내를 표시하지 않고, 이미 검토된 후보에도 앞으로 이동할 것처럼 안내하지 않는다. 반영 방식 필터 또는 여러 source를 정리한 비교 판단에 분류 필터가 적용돼 일부 후보가 숨겨질 수 있을 때는 이동 안내와 일괄 확정을 막는다.
- 작가가 세계관 후보의 분류·대상·범위·설정명·반영 방식·최종값을 저장하면 전용 후보 결정 mutation으로 즉시 Backend 후보의 `final*` 초안을 갱신하되 2차 LLM 재비교는 호출하지 않는다. 일반 수정은 해당 row 하나만, 상세 header의 `분류·대상 일괄 수정`은 모든 미확정 row를 한 요청에서 원자적으로 저장한다(결정이 없는 row가 있으면 비활성 이유와 `선택 항목 대상 연결`을 안내한다). 분류·대상이 바뀌면 조회 결과를 무효화해 row를 새 그룹으로 이동시키고 그 그룹을 자동 선택한다. 이후 `모두 확정`은 서버에 저장된 최종 결정을 반영하며 Backend가 반환한 `ADD` 경로 중복·`UPDATE/MERGE` 경로 부재·루트/범위 경로 충돌을 그대로 안내한다.
- `REVIEW_REQUIRED + SCOPE_UNRESOLVED` row는 기존 범위에 포함되는지 묻고 예(합치기)/아니오(별도 저장) 결과를 보여준다. 일반 범위·병합·교체 선택은 추가 수정 모달 없이 같은 `comparisonDecisionId`의 모든 미확정 source를 한 PATCH로 즉시 저장한다. 대상 연결·새 등록은 로컬 선택 후 기존 인라인 폼의 ‘이 내용으로 검토 완료’에서 연결 source를 한 PATCH로 저장한다. 서버가 저장한 초안을 확인한 뒤 완료 요약으로 접는다. 일부 source가 필터로 숨거나 연결 후보의 경로·제안값이 다르면 빠른 선택을 숨긴다. `CONFLICT`는 최종값 편집 후 명시적으로 확인한다. 세계관 MERGE 서버는 문장을 합성하지 않으므로 화면에 보이는 완성된 최종값과 전송값을 일치시킨다.
- `REVIEW_REQUIRED + BATCH_LIMIT_EXCEEDED` row는 범위 미확정과 구분해 `출력 한도 검토`로 표시한다. 자동 추가·재비교하지 않고 그룹 확정을 잠근 뒤, 인라인 최종값 편집 또는 고급 수정에 1차 원문의 범위·설정명·값과 안전한 기본 `ADD`를 미리 채운다. 작가가 반영 방식과 최종값을 확인해 수정안을 저장해야만 확정할 수 있고, `CONFLICT`는 서로 다른 추출값을 하나의 최종값으로 확인한 후 `conflictResolved=true`로 보낸다.
- 출력 한도 초과의 `CONFLICT` 후보를 반영할 때 미리 채운 추출값을 그대로 두거나 공백·줄바꿈만 바꾼 저장은 막는다. 오류와 입력을 유지하고 최종값을 정리하기 전에는 후보 결정 PATCH와 그룹 확정을 진행하지 않는다. `EXCLUDE`는 허용한다.
- 기존 속성과 의미가 같아 `반영하지 않음`이 제안된 row는 Backend의 `beforeValue`로 실제 기존 설정값을 표시한다. 이 값은 삭제되지 않으므로 danger 색상이나 `−` 기호를 쓰지 않고 중립색 `비교한 기존값`으로 표시한다. 특정 기존 속성과 비교하지 않은 일시적 사건 등의 제외만 `비교 대상 없음`으로 표시하며, 값이 없다는 뜻의 `없음`과 혼동하지 않는다.
- 확정 세계관 목록은 `분류 + 대상`을 한 항목으로 표시하고 API의 평면 `properties[]` 경로를 루트 `공통 설정`과 `scopeName` 섹션으로 묶어 펼친다. 선택적 1단계 범위와 같은 설정명의 다른 범위 중복은 세계관에만 허용하며 캐릭터 설정 UI·DTO에 `scopeName`을 추가하지 않는다. FE가 JSON 전체를 덮어쓰지 않는다.
- `/dashboard?nav=settingDB&tab=worldsettings`는 세계관 대상 목록·상세와 직접 추가·수정을 생성 SDK로 제공한다. 검색·분류·정렬·1-based 페이지·선택 대상·생성/수정 모달 상태는 `q`, `category`, `sort`, `page`, `settingId`, `modal` URL 계약을 따른다.
- GH194 세계관 DB는 이미지 분류 선택 → 이름·설정 개수 중심의 대상 카드 목록 → 상세 모달 순서다. 목록 안의 분류 전환 UI 대신 `분류 선택으로`를 제공하고 검색·정렬·페이지는 유지한다. 모든 크기에서 첫 대상을 자동 선택하지 않으며 상세 API는 선택한 대상에만 요청한다.
- 세계관 목록의 상단은 뒤로가기·분류명·조회 개수와 추가 버튼으로 압축한다. 실제 목록 여유 높이와 열 수에 따라 12·18·24개 중 페이지 크기를 선택하고 `worldSize`에 저장한다. 새로고침·공유·뒤로가기는 저장한 경계를 복원하며, 열 수/수용량 변경 시 기존 페이지 첫 항목이 포함된 페이지로 이동한다. 검색·정렬은 크기를 유지하고, 분류 선택 복귀·분류 선택·탭 전환은 초기화한다. 설정 검색의 `size=20`과 혼용하지 않는다.
- 세계관 상세 모달을 닫으면 `settingId`·`modal`만 제거하고 목록 검색·분류·정렬·페이지·스크롤·초점을 유지한다. 공유 링크의 상세는 목록 빈 상태·오류·페이지 보정과 독립적으로 표시한다. 미저장 설정 입력은 대상 ID에 묶고, 닫기 취소 확인과 중복 저장 방지를 유지한다. `/demo`는 같은 목록·모달을 fixture로 사용하되 안내문 접근과 읽는 위치를 유지한다.
- 세계관 DB 직접 변경은 JSON 전체가 아니라 설정 한 개용 mutation만 호출하고 상세 응답의 현재 `version`을 보낸다. 409 충돌에서는 입력을 닫거나 초기화하지 않고 상세를 다시 받아 최신 버전으로 재시도할 수 있게 한다.
- 세계관 DB의 직접 입력은 새 대상·설정 추가와 수정까지만 제공한다. 삭제·보관·복원은 구현하지 않는다.
- 회차 후보의 의미적 중복은 2차 LLM 제안을 따르고, 세계관 DB 직접 입력의 `분류 + 대상명`·설정명 중복은 Backend가 전체 데이터 기준으로 최종 검증한다. FE는 페이지네이션된 목록만으로 중복을 확정하지 않고 서버 오류를 표시한다.
- `e2e/world-setting.spec.ts`는 후보·직접 입력의 목 API 회귀를, `e2e/world-setting-live.spec.ts`는 인증 환경 변수가 있을 때 직접 입력의 Front→Backend→PostgreSQL 저장·재조회와 테스트 작품 정리를 검증한다. live 테스트가 회차 업로드의 1·2차 LLM 후보 생성을 검증한다고 해석하지 않는다.
- 화면·데이터 요구사항의 기준은 `docs/data-requirements/world-setting.md`이며, 실제 API 연동은 Backend OpenAPI와 생성 SDK를 따른다.

## 캐릭터 상세 설정 편집

- 모바일은 가로 넘침뿐 아니라 줄바꿈·터치 영역·정보 밀도와 조작 방식을 검토한다. 여러 설정 탭·필터는 선택 메뉴로 압축하되 저장·확정 같은 주 행동은 직접 노출한다. 표현을 바꿔도 URL·뒤로가기·새로고침·입력 보존 계약을 유지한다.
- 모바일 상세·편집 모달의 본문 높이는 고정 header 높이를 빼서 추측하지 않는다. 실제 header·footer가 차지한 뒤 남은 높이를 flex와 `min-height: 0`으로 배분하고, 320×568에서도 마지막 입력과 저장 버튼에 접근 가능한지 확인한다.

- 사용자가 새 설정을 추가하면 `manual_*` 임시 key를 만들지 않는다. 설정 유형의 고정 prefix와 화면 설정명을 조합한 의미 있는 pattern key를 사용하고, Backend가 exact → alias → pattern 순서로 최종 canonical key를 결정하게 한다.
- 새 설정 입력 행은 key와 별개의 화면 전용 ID를 React key로 사용한다. 설정명을 입력할 때 suffix가 계속 바뀌어도 input이 remount되어 포커스가 끊기지 않게 하기 위함이다.
- 서버에서 이미 내려온 레거시 `manual_*` 설정은 삭제하거나 임의 변환하지 않고 응답의 편집 메타데이터에 따라 계속 표시·수정한다.

## GitHub 협업

- PR 본문은 `.github/PULL_REQUEST_TEMPLATE.md`의 개요·작업 내용·Jira 이슈·PR 유형·확인 사항·참고 사항 구조를 유지하고 실제 변경과 검증 결과로 채웁니다.

<!-- omd:start v=1 hash=fcd83d14cd18 -->
## Design System (oh-my-design)

**Before any UI, styling, copy, or motion change, open and read `./DESIGN.md` in full.** It is the standalone design contract. If an exact valid adopted Core v2 manifest exists, its hash-bound System Graph is machine authority and DESIGN.md is the projection. A migration candidate remains non-authoritative.

If present, read `./.omd/preferences.md` — pending explicit corrections override the current contract until atomically folded into the graph/projection. Apply them and flag conflicts.
<!-- omd:end -->

- 사용자 안내·오류·판단 근거는 작가가 해야 할 행동과 원고의 의미로 설명한다. 원문·고유명사·설정값에 기술 용어 일괄 치환을 적용하지 않으며, 공개 비교 사유는 서버가 정제한 문장을 표시한다. 내부 비교 오류와 식별자·규칙 이름은 표시하지 않는다.

- 자동 반영 대기는 후보의 원본 회차 작업이 자동 모드로 대기·진행 중이며 자동 저장을 아직 완료하지 않았을 때 서버가 판단한다. 비교 완료·실패 여부만으로 직접 검토를 열지 않는다. 해당 후보의 수정·제외·연결·재비교와 이를 포함하는 묶음 확정·일괄 수정은 잠그고, 이미 완료된 다른 회차의 보류 후보는 개별 검토할 수 있다. 열린 모달에서 대기가 감지되면 입력을 보존하고 저장만 잠근다. 필터·다른 페이지로 후보가 숨겨져 있어도 전체 분석 중 수로 갱신을 유지하며, 자동 반영 완료 뒤 최종 결과를 받고 반복 조회를 멈춘다. 새 후보 필드가 없는 구응답은 자동 반영 대기로 추측하지 않는다.
- GH199에서는 완료된 앞 회차의 후보 변경이 후속 완료 분석을 취소하지 않으며 최신값 충돌 시 이력에만 저장하므로 자동 완료 후 캐릭터 검토와 ordered 세계관의 수정·연결 모달/그룹 확정 영역에 영향을 미리 안내한다. 이 안내는 기존 mutation을 바꾸거나 추가 확인 클릭을 요구하지 않는다. 분석 중 수정 예약·종료 후 자동 반영은 미구현이며, 예약된 것처럼 안내하지 않는다. 새 자동 보류 사유는 `SUBJECT_RESOLUTION_FAILED`를 `연결할 대상 확인`, `COMPARISON_INPUT_TOO_LARGE`를 `비교할 내용 확인`으로 표시한다.

- GH194 대표 이미지는 `image` 응답을 목록 썸네일/상세에 표시하고 `modal=world-setting-image`의 도감 검색/수동 선택/기본 이미지 복귀를 제공한다. 이미지 version은 설정 version과 독립적으로 보관한다. 409에서는 선택을 보존하고 명시적 최신 조회 뒤 재시도하며 자동 덮어쓰기는 하지 않는다.
- 공용 이미지 URL은 등록된 SHA의 `/api/v1/world-image-assets/*.webp`만 API base에 연결한다. 없거나 읽기 실패한 공용 이미지는 현재 테마 기본 그림을 거쳐 번들 중립 기본 이미지로 복귀한다. `/demo`는 도감 API를 호출하지 않으며 번들 이미지와 기존 읽기 전용 안내를 사용한다.
- 개인 이미지(`source: PRIVATE`)는 `docs/private-world-images.md`를 따른다. 새 업로드는 코드 없이 로그인·작품 소유권으로 접근한다. 인증 SDK로 PNG를 받고 세션별 Query와 Blob URL을 사용하며 로그아웃/계정 변경/언마운트에 이전 이미지를 제거한다. 이전 CHI1 행은 보존하고 원본 재업로드·교체를 안내한다. 새 흐름에 보관함 생성·복호화 코드를 추가하지 않는다. 원고 보호 방식 변경은 보류다.

- 캐릭터 카드도 `image` 응답을 사용하며 177px 높이에 좌측 이미지·이름·첫 등장 회차만 표시한다. 누적 기록 수는 카드에 노출하지 않는다. 종족 도감과 같은 작품의 개인 보관함을 재사용하고 외형 정보가 없으면 번들 공통 그림을 사용한다. `modal=char-detail&mode=image`에서 직접 선택·공통 기본 고정·자동 연결 복귀를 구분한다. 계약과 검증은 `docs/character-images.md`를 따른다.

- GH194 장르별 초기 8장·기본 7장은 작품 소유권을 검증한 `world-image-theme` API로 조회한다. 추천은 `workId`/`recommended`로 필터링하고 전체 도감에서는 타 장르도 선택할 수 있다. 로맨스·코미디·일상·기타는 modern-common을 공유한다. 작품 수정은 관련 Query를 무효화하되 수동/개인 선택을 재저장하지 않는다. 자세한 계약은 `docs/world-image-themes.md`를 따른다.

- GH194 V63부터 캐릭터·세계관 자동 이미지는 확정/수정 시 Backend에 저장된다. FE는 image 응답만 사용한다. 세계관 자동 복귀는 useAutomatic=true, 기본 고정은 기존 null 선택 요청이며 직접 선택과 자동 상태를 구분한다.

- GH194 개인 이미지·캐릭터 이미지·최초 안내 live E2E는 계정당 한 번인 상태를 검증하므로 `e2e/local-live-fixture.ts`와 `scripts/local-live-account.py`로 실행마다 별도 로컬 계정을 준비한다. 회원가입은 호출하지 않고 사전 인증된 전용 seed 계정의 해시를 복사한다. localhost API와 명시한 로컬 테스트 DB만 허용하고 생성한 작품·계정은 fixture 종료 시 정리한다. 환경 변수와 반복 실행 방법은 `docs/local-image-live-tests.md`를 따른다.

- GH414: 다회차 여러 파일 감지는 `allowManualEpisodeNumber=true`를 보내고 `episodeNo=null` 행을 빠뜨리지 않는다. 번호는 입력 그대로의 문자열로 보관해 빈칸과 소수를 0이나 잘린 숫자로 바꾸지 않으며 1~2,147,483,647 정수만 제출한다. 서버가 고르지 않은 번호를 화면에서 추측해 채우지 않는다. 단일 회차의 번호 미인식·충돌 안내는 오류 코드로 구분하고 현재 입력값에서 계산해 다른 요청 오류를 지우지 않는다. 파일 선택이 감지 없이 끝나는 경로도 진행 중인 감지 응답을 무효화한다. 여러 파일 감지 실패는 성공처럼 보이는 초록 파일 칸 대신 오류 상태와 파일 칸 아래 안내로 표시하고, 서버가 준 `sourceFileIndex`로 파일명을 밝힌다. 단일 회차도 읽기 실패·손상·암호·0화·여러 회차처럼 번호 입력으로 풀리지 않는 감지 오류는 상단 오류 대신 파일 칸 아래에 파일명과 함께 표시하고, 선택을 비워 다른 파일을 고르기 전에는 저장할 수 없게 한다. 분량 초과·권한·통신 오류는 기존 위치를 유지한다.
- GH219: 다회차 여러 파일은 감지 후 회차 번호순으로 표시하고 번호 수정 후 재정렬 버튼을 제공한다. detectionOrder/sourceFileIndex와 원본 파일 배열을 보존한다. 정상 번호에 반복 순서 경고는 추가하지 않는다.
- GH219: 후보 선택 저장은 서버의 groupKey를 유지한다. 최종 현재 반영 선택은 캐릭터 snapshot 변경만으로 막거나 이력으로 강등하지 않는다. 후보 동시 수정·원문 변경 검증은 유지하며 최종 결과 승인과 완료된 순차 분석 그룹에서는 같은 항목의 여러 현재 반영 중 하나를 고르도록 안내한다. 구형 다회차 직접 검토는 서버의 회차 간 비교 체인을 유지하므로 이 제한을 적용하지 않는다.

- GH224: 모든 원고/설정집/원고 교체 입력은 `fileValidation.ALLOWED_EXTENSIONS`의 TXT/DOCX/HWP/HWPX를 공유한다. 다회차 여러 파일과 동반 설정집에 TXT 전용 제한을 두지 않는다. 본문 추출·실제 형식 검증·암호/손상/읽기 한도는 서버가 수행한다. 상세 계약은 `docs/hangul-upload.md`를 따른다.

- GH223 분류 표시명은 공통 resolver와 CharacterSettingLabelProvider로 현재 작품 장르에 맞춘다. 스탯·소지품은 공통이며 SKILL만 판타지=스킬, 무협=무공·기예, 나머지/장르 미확인=기술·특기다. 실제 작품의 genre를 사용하고 공개 판타지 예시는 장르를 명시한다. 서버 분류명보다 이 표시 규칙을 우선하되 개별 설정명·원문·내부 키·수치형 계약·세계관 중요 아이템·AI 프롬프트는 유지한다.


## 일회성 작품 대화 (#241)

- `docs/chat-sessions-v1.md`를 Java/AI/Front에 동기화한다. 명시적 종료 또는 마지막 질문/답변 후 2시간 만료이며 읽기/탭 닫힘은 TTL을 바꾸지 않는다.
- 세션 종료는 본문·인용 삭제와 새 호출/게시 차단을 소유하고 기존 실행 원장의 늦은 정산은 유지한다. 원문 무효화와 작품/회원 파기에 같은 경계를 적용한다.
- 과거 대화는 지칭 해석용 비신뢰 문맥이다. 최대 6턴/답변 1,000/전체 8,000 UTF-16 단위와 생략 안내를 유지하고 이번 요청의 RDB·근거를 다시 조회한다. 사용자 입력의 세션/작품 ID를 권한으로 신뢰하지 않는다.
- Front는 생성 SDK를 사용하고 본문을 URL/localStorage/sessionStorage에 저장하지 않는다. 인증 세대·작품·세션 캐시 분리와 이탈 후 늦은 응답 폐기를 유지한다.
- 합성 모델 출력 기반 로컬 연결 테스트와 실제 모델 품질 측정을 구분한다. 기존 기능 플래그는 기본 OFF, 운영 활성화/백필은 별도다.

## GH260 가족 관계 검토

- 관계 화면은 기본 ON이다. `VITE_RELATIONSHIP_WORKSPACE_ENABLED`의 문자열 값이 정확히 `false`인 빌드에서만 끄며, 미설정·빈 문자열·그 외 값은 ON이다. OFF에서는 기존 main 화면처럼 사이드바의 `그래프 뷰 · 업데이트 예정`과 작품 설정의 `관계도 · 업데이트 예정` 안내만 유지하며 신규 가족 관계 탭·화면을 노출하지 않는다. `nav=graph` 및 이전 `nav=settingDB&tab=relations`/nav 없는 `tab=relations` 직접 주소는 캐릭터 설정으로 replace하고 관계 선택 파라미터를 정리하며 관계 API를 호출하지 않는다.
- ON에서만 사이드바 `관계도`가 `/dashboard?workId=<id>&nav=graph`의 현재 프로필 기반 가계도·가족 관계 목록과 별도의 확인 필요 후보를 제공한다. 작품 설정 하위 탭에는 가족 관계를 중복 노출하지 않는다. [가족 관계 계약](docs/family-relationships.md)을 따른다. 기존 설정 추출/검토 집계에 합치거나 프론트에서 이름으로 자동 연결하지 않는다.
- ON일 때 이전 `nav=settingDB&tab=relations` 또는 nav가 없는 `tab=relations` 링크는 `nav=graph`로 방문 기록을 replace하고 `tab`만 제거한다. 작품·보기·페이지·후보·관계·원문 선택은 보존한다. `relationView`, `relationPage`, `relationshipCandidate`, `relationshipId`, `relationshipFactId`, `familyFocus`, `familyHistory`는 새 진입점에서도 유지하며 다른 메뉴로 나갈 때 정리한다.
- `현재 설정에서 관계 찾기` 상시 버튼은 ON에서도 제공하지 않는다. 처리 상태가 `FAILED`일 때 안내 안의 `관계 정리 다시 시도`만 제공한다. UI 플래그는 Backend 자동 후처리·API·DB를 끄거나 권한 검증을 대신하지 않는다. 운영의 기존 데이터는 2026-10-21에 별도 일회성 백필을 완료했으며, 화면 진입·플래그 변경·머지가 백필을 실행하지 않는다.
- 수정은 고정 `expectedVersion`/근거 토큰으로 저장하고 실패 시 초안을 유지한다. 편집 진입·변경 감지·409 때 최신 후보/근거를 자동 조회하고 실패 때만 재시도를 제공한다. 조회만으로 기준 버전·초안·선택 토큰을 바꾸지 않는다. 외부 수정은 명시적 `변경 내용 확인` 후 기준을 채택하고 입력한 필드는 보존하며, 근거는 직접 선택한 뒤에만 교체한다. 일반 저장과 판단 저장은 각각 초안/기존 인물의 근거 소유권을 확인한다. 가계도에서도 기존 목록·후보 검토·근거 동작을 유지한다. 요약 조회로 도형을 구성하고 상세는 선택 시 기존 API로 조회한다.
- 기본 E2E는 ON의 가족 관계 목 테스트를 포함한다. `VITE_RELATIONSHIP_WORKSPACE_ENABLED=false`인 별도 CI 실행에서 `e2e/relationship-feature-off.spec.ts`로 비공개 동작을 확인한다. live E2E는 격리된 localhost API·DB·전용 계정 설정이 있는 경우에만 실행한다. 과거 날짜별 검증 기록은 당시 상태이며 현재 노출 정책보다 우선하지 않는다.

## GH261 가계도

- `relationView=tree|list|review`의 기본은 tree다. 관계 화면은 기본 공개하며 문자열 `false`로만 비공개 전환한다. 새 LLM 책임 없음, 인물/부모/혼인 추론 없음 원칙을 유지한다.
- 가족 배치의 순수 입력/출력과 화면·저장 관계는 분리한다. 부모 방향을 우선하고 배우자/형제 같은 높이는 가능한 경우만 적용한다. 전체 보기는 라벨을 포함한 배치 전체 영역을 사용하며 polling은 viewport를 초기화하지 않는다.
- 화면은 `connections`의 가족별 공유선과 짧은 표기를 사용한다. 원본 `edges` ID는 각 connection에 정확히 한 번 포함하고 복수 관계는 선택 목록을 거쳐 기존 근거로 연다. 인물 카드 크기의 관계 설명 상자를 다시 넣거나 묶음의 최상단 edge 하나만 클릭 가능하게 만들지 않는다.
- [가계도 계약](docs/family-relationships.md)과 [배치 비교·검증](docs/family-tree-layout.md)을 따르고 `test:layout`, ON/OFF E2E, 실제 localhost API 경로를 검증한다. 기존 사용자 데이터 백필과 공개 플래그 변경은 별도 실행이다.

- GH261 미등록 상대는 서버의 `displayableAsMention`과 가계도의 `nodeType=MENTION`/`sourceType=MENTION`을 따른다. `mention:<candidateId>`는 그래프 식별자이며 캐릭터 API·focusCharacterId에 전달하지 않는다. 선택은 근거·선택적 인물 연결로 열고, 실제 캐릭터는 기존 프로필로 연다. PENDING 전체와 선택적 연결 건수는 구분하고 프론트에서 이름을 해석하여 표시 자격이나 인물 동일성을 추측하지 않는다. 기존 후보 수정·확정의 버전·근거·권한·순환 검사를 유지한다.
- GH261 부모·자녀 끝점 호칭은 서버의 `subjectRole`/`objectRole`만 표시한다. PARENT_OF의 subject는 부모, object는 자녀이며 누락·미상·상충 시 `부모·자녀`를 유지한다. 이름·좌우 위치·반대 끝점의 호칭으로 성별을 추측하거나 원문을 클라이언트에서 재해석하지 않는다. 공유선의 호칭은 인물별 관련 관계만 포함하며 원본 관계 ID를 누락시키거나 같은 ID를 새 관계로 중복 집계하지 않는다.
- GH261 가계도 사진은 요약 응답의 `node.image`와 기존 인증 이미지 컴포넌트를 재사용한다. 사진을 위해 캐릭터별 상세 조회를 추가하지 않으며 언급 인물·무이미지·실패는 기본 아이콘을 유지한다. 사진 메타데이터는 순수 배치 입력에서 분리하고 이미지 저장 후 작품의 가계도 Query도 무효화한다.

## GH323 회차별 인물 관계도

- 관계 종류는 `인물 관계도 / 가계도` 순서다. 가족 상세 상태가 없는 `nav=graph` 진입은 인물 관계도가 기본이며, `relationMode=people|family`의 명시적 선택과 기존 가족 상세/legacy 링크는 `getRelationshipMode`로 복원한다. 인물 관계도는 별도 일반 관계 API를 사용하고 가족 후보·현재 캐릭터·이미지 API로 내용을 보완하지 않는다. `relationEpisode`가 없으면 최신 반영 회차이며, 회차별 이름·설명·근거는 서버의 cutoff 응답만 표시한다. 늦은 다른 회차 응답이나 현재 프로필로 미래 정보를 노출하지 않는다.
- 필수 검토·판단 큐를 만들지 않는다. 선택한 연결의 근거와 설명 정정·잘못된 연결 삭제만 제공하며 정정은 작품 속 관계 변화와 구분한다. `expectedVersion` 충돌에서 초안을 보존하고 최신 기준 채택은 명시적 행동으로 한다. [화면 계약](docs/episode-relationships-ui.md)을 따른다.
- GH359 기술 미완료는 Graph의 `updateIncomplete`·`incompleteEpisodeNos`, Edge의 `updateIncomplete`·`lastVerifiedEpisodeNo`만 사용한다. 새 응답의 `updateIncomplete=false`에서는 의미 판단 보류를 포함한 `partial`·`PARTIAL`을 실패 안내로 바꾸지 않는다. GH416 사용자 요청으로 상단 `일부 관계 업데이트 미완료` 문구와 회차 나열은 표시하지 않는다. 회차 전체 실패 안내, 빈 결과 구분, 상세의 마지막 확인 회차는 유지하고 검토 큐·배지를 추가하지 않는다. 빈 결과를 관계 없음으로, 이전 연결을 선택 회차까지 모두 검증된 결과로 단정하지 않는다. 마지막 확인 회차는 미완료 edge에서만 표시하며 변경 회차·근거 회차에서 추측하지 않는다. 필드가 없는 구응답은 기존 부분 안내로 호환한다.

- GH367 일반 관계는 각 회차에서 확정한 독립 이력을 표시한다. 앞 회차 후발 반영만으로 후행 분석을 무효화하거나 프론트에서 재분석을 요구하지 않는다. 원문 파기·실제 출처 무효와 전용 백필 상태는 서버 응답을 따른다. 공개 DTO·화면 동작은 바꾸지 않으며 공통 `docs/episode-relationships.md`를 Java/AI와 동기화한다.

## GH349 오류 리포트 접수 플래그

- 오류 리포트(신규 회차 검수)의 접수·중단 검사 재시도·재검수 진입점은 기본 OFF다. 빌드 시 `VITE_EPISODE_VALIDATION_INTAKE_ENABLED`가 정확히 문자열 `true`일 때만 켜며 미설정·그 외 값은 OFF다. 2026-10-31 운영 30회차 작품 검수가 질문 65개·판정 130회 규모로 끝까지 돌지 못해(Java #349·#354) 로컬에서 운영 규모 검증을 마칠 때까지 막아 둔다. OFF에서는 업로드의 `신규 회차 검수` 선택과 리포트의 `중단된 검사 다시 시도`·`수정 내용으로 재검수`를 숨기고 점검 안내만 보여 주며, 기존 리포트 보기·분석 목록 카드·설정 정정 화면은 그대로다. UI 플래그는 Backend `VALIDATION_EXECUTION_ENABLED`·내부 API·권한 검증을 대신하지 않는다.

## GH410 캐릭터 목록 검색과 누적 기록순

- `recordCount`는 서버가 집계한 현재·과거 Fact 수다. FE는 전체 인물·상세 설정·이력을 가져와 개수를 계산하거나 정렬하지 않는다. 서버가 누적 수 DESC, ID DESC로 페이지를 반환한다.
- 이름·확정 별칭 검색은 기존 `getCharacters.query`를 사용한다. 입력 300ms 디바운스와 한글 조합 종료를 적용하고 검색 변경 시 페이지를 초기화한다. URL의 `characterQuery`, `characterOffset`으로 새로고침·뒤로가기·상세 닫기 상태를 복원하며 요청 크기는 24 이하를 유지한다.
- 누적 기록순은 기본 정렬로 유지하되 정렬 안내와 카드별 기록 수는 표시하지 않는다. 데스크톱에서는 제목·검색·보관함을 한 줄에 배치하고 제목 아래 설명을 생략한다. 760px 이하에서 검색만 다음 줄 전체 너비로 배치하며 기존 실제 가용 높이 기반 페이지 계산과 177px 카드 높이를 유지한다.
- 별칭은 서버의 확정 연결 출처에 한한다. Backend GH410/V121을 먼저 배포해야 전체 검색·정렬이 적용된다.

- GH416 큰 관계도의 시작은 전체 관계 인물 24명 페이지와 관계 수 내림차순 목록이다. 중심 관계 200개 이상에서는 연결 상대를 최대 20명·200개로 복수 선택하고 `관계 보기`로 적용한다. 한 상대만 200개를 넘으면 단독 선택+200개 페이지를 허용한다. `/explore/selection`과 `/people?focusNodeId=`의 생성 SDK를 사용하며 서버 집계/권한을 프런트가 재구성하지 않는다. 새 URL 키는 `RELATIONSHIP_QUERY_KEYS`의 비공개 처리에도 포함한다. Pencil 동기화는 사용자 승인으로 보류했으며 실제 브라우저 캡처를 검증 근거로 남긴다.

- GH416 가계도는 `/family-tree/explore` 생성 SDK를 사용한다. 200개 이하 전체/201개 이상 인물 선택은 서버 판정을 따르며 전체 유효 가족 기준 목록과 검색을 사용한다. `familySearch`·`familyPage`는 비공개 URL 키이며 같은 세션·작품·과거 포함 조건의 선택 목록에만 placeholder를 허용한다. 선택 전 배치·이미지·주기 조회를 하지 않고 중심 범위의 상한 안내를 유지한다.

## 작품 표지 (GH436)

- `docs/work-cover-images.md`를 따른다. 편집 초안은 저장 전 서버에 보내지 않고, 취소·저장 실패에 기존 표지를 보존한다. 변경 시 생성 SDK의 multipart 원자 저장 API와 coverVersion을 사용한다.
- 표지는 인증 SDK 바이너리 → 세션별 Query/Blob URL로 표시하고 URL을 해제한다. 공개 URL, 이미지 localStorage 캐시, AI 분석 요청을 추가하지 않는다. 최종 파일 검증은 서버 책임이다.
