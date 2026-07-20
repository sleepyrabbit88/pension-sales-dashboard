# Phase 1: 매출 현황 + 데이터 기반 - Context

**Gathered:** 2026-07-20
**Status:** Ready for planning

> 참고: 시험용 세션으로 간단히 진행. 4개 회색지대를 오케스트레이터가 합리적 기본값으로 결정함 (사용자 미대면). 플래너/리서처가 재검토 가능.

<domain>
## Phase Boundary

원본 3시트(거래내역·상품·고객)를 앱 내부에서 조인·집계하는 데이터 파이프라인을 세우고, 기간 필터가 적용되는 매출 현황 페이지를 end-to-end로 출하한다. 기존 스타터킷의 "사전집계 시트를 그대로 읽던" 데이터 레이어(`lib/data.ts`, `lib/sheets.ts`, `types/dashboard.ts`)를 원본 거래 조인·집계 방식으로 재구성하는 것이 핵심.

**포함:** DATA-01~05(3시트 병렬 페칭·조인·집계·mock 폴백·캐시), FILTER-01~02(기간 필터), NAV-01(사이드바 매출/상품/고객 분리, 매출 기본), SALES-01~03(KPI 카드·시계열 추이·요일/시간대 패턴).
**미포함:** 상품별 분석(Phase 2), 고객별 분석(Phase 3), 인증 개편, 데이터 쓰기.

</domain>

<decisions>
## Implementation Decisions

### 기간 필터 동작 (FILTER-01, FILTER-02)
- **D-01:** 기본 조회 기간 = **이번 달**(페이지 진입 시).
- **D-02:** 컨트롤 = 프리셋 버튼(월/분기) + 날짜범위 피커 **둘 다** 제공.
- **D-03:** 배치 = **매출 페이지 상단**. 단, Phase 2/3에서 전역 재사용할 수 있도록 필터 상태를 페이지 로컬이 아닌 재사용 가능한 형태로 설계(전역 확장 여지 남김).

### 전기간 대비 증감 기준 (SALES-01)
- **D-04:** "전기간" = **선택 기간 바로 앞의 동일 길이 구간**. (예: 7월 선택 시 6월과 비교, 최근 30일 선택 시 그 직전 30일과 비교.) 전년 동기·고정 직전월 방식은 채택 안 함.

### 요일·시간대 매출 패턴 (SALES-03)
- **D-05:** ~~히트맵(요일 × 시간대)~~ → **요일별 막대 차트로 변경**. (아래 D-06 확인 결과 반영.)
- **D-06:** **resolved (2026-07-20, 사용자 확인):** 거래내역 시트에 주문 **시각(시간) 컬럼이 없고 날짜만 존재**. 따라서 시간대 축은 불가 → 요일 단일 축(막대)으로 확정. 히트맵 미구현.

### 조인 미매칭 데이터 처리 (DATA-02, DATA-03)
- **D-07:** 거래의 상품명/고객이 상품·고객 시트에 없어 조인 실패해도 **매출 집계에는 포함**(매출 총액 누락 방지). 상품/고객 차원 분류에서는 **'미분류'** 로 표기.

### Claude's Discretion
- 캐시 메커니즘/주기, 조인·집계 코드 구조, 서버/클라이언트 컴포넌트 분리, 차트 라이브러리 매핑 등 기술 구현은 리서처/플래너 재량.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### 프로젝트 컨텍스트
- `.planning/PROJECT.md` — 데이터 모델 전환 배경, 소스 3시트 구성(거래내역/상품/고객)과 조인 키, 기존 강점 재사용 방침, Key Decisions.
- `.planning/REQUIREMENTS.md` — DATA/FILTER/NAV/SALES 요구사항 정의, v2·Out of Scope 경계.
- `.planning/ROADMAP.md` §"Phase 1" — Goal·Success Criteria(5개).

### 기존 코드베이스 맵
- `.planning/codebase/ARCHITECTURE.md` — 3-레이어 데이터 패턴, 서버/클라이언트 경계.
- `.planning/codebase/INTEGRATIONS.md` — Google Sheets API 연동 방식.
- `.planning/codebase/STRUCTURE.md` — 파일 구조.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `lib/sheets.ts` `fetchSheetData(range)`: 서비스 계정 JWT 페칭, `Promise.all` 병렬 페칭 패턴 그대로 재사용(범위만 원본 3시트로 교체).
- `lib/data.ts` `getDashboardData()`: mock 폴백·per-sheet 폴백 구조 재사용. 단, 파서가 아닌 조인·집계 로직으로 확장 필요.
- `lib/mock-data.ts`: mock 폴백 데이터 — 새 집계 스키마에 맞게 갱신 필요.
- `components/dashboard/kpi-cards.tsx`, `revenue-chart.tsx`: KPI 카드·시계열 차트 컴포넌트 패턴 재사용.
- `components/layout/sidebar.tsx`: 매출/상품/고객 메뉴 추가 지점.

### Established Patterns
- 타입 중앙화(`types/dashboard.ts`) — 새 집계 타입도 여기 정의.
- 만원 단위 금액 포맷 `₩${(amount/10000).toLocaleString()}만`.
- Recharts SVG는 CSS 변수 대신 직접 색상값 매핑.

### Integration Points
- `lib/data.ts` → 매출 페이지 서버 컴포넌트(`app/(dashboard)/dashboard/page.tsx` 또는 신규 매출 라우트)로 집계 결과 전달.
- 기간 필터 상태 → 재집계 트리거(서버 재페칭 또는 클라이언트 파생 집계 — 플래너 결정).

</code_context>

<specifics>
## Specific Ideas

- 요일×시간대 히트맵은 사용자가 명시적으로 선호한 시각화 방향(SALES-03 "히트맵 등").

</specifics>

<deferred>
## Deferred Ideas

- 카테고리별 매출 비중, 이번-지난 나란히 비교 뷰 등은 REQUIREMENTS.md v2/Out of Scope에 이미 기록됨 — 이번 페이즈 범위 밖.

None additional — discussion stayed within phase scope.

</deferred>

---

*Phase: 1-매출 현황 + 데이터 기반*
*Context gathered: 2026-07-20*
