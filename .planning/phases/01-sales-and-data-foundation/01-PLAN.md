---
plan_id: "01"
phase: 1
title: "데이터 레이어 재구성 + 매출 페이지 Walking Skeleton"
wave: 1
depends_on: []
autonomous: true
requirements: [DATA-01, DATA-02, DATA-03, DATA-04, DATA-05, NAV-01, SALES-01]
files_modified:
  - lib/sheets.ts
  - lib/data.ts
  - lib/mock-data.ts
  - lib/period.ts
  - lib/aggregate.ts
  - types/dashboard.ts
  - components/layout/sidebar.tsx
  - components/sales/sales-kpi-cards.tsx
  - app/(dashboard)/sales/page.tsx
  - app/page.tsx
  - .env.example
---

# Plan 01 — 데이터 레이어 재구성 + 매출 페이지 Walking Skeleton

## Objective

기존 "사전집계 시트를 그대로 읽던" 데이터 레이어를 **원본 3시트(거래내역·상품·고객) 조인·집계** 방식으로 재구성하고,
그 결과를 매출 페이지 서버 컴포넌트에서 KPI 카드로 렌더하는 얇은 end-to-end 경로를 출하한다.
이 플랜이 통과하면 이후 필터·차트·히트맵(Plan 02)이 붙을 뼈대가 검증된다.

> Walking Skeleton: 기간은 **이번 달 고정**(하드코딩)으로 두고, 상호작용 필터는 Plan 02에서 붙인다.

## Tasks

<task id="01-1" title="집계 타입 정의">
<action>
types/dashboard.ts 에 원본·조인·집계 타입을 추가한다. 기존 KpiData/MonthlyRevenue/CategoryDistribution/RecentOrder 는 Plan 02 정리 전까지 유지(삭제 금지).
새 타입: `RawTransaction`(id, date: string(ISO, 시각 포함 가능), productName, customerKey, amount: number, quantity?: number),
`RawProduct`(name, category?, price?: number, margin?: number),
`RawCustomer`(key, name?, grade?, joinDate?),
`JoinedTransaction`(= RawTransaction + product: RawProduct | null + customer: RawCustomer | null + categoryLabel: string /* 미매칭 시 "미분류" */),
`SalesKpi`(totalRevenue, orderCount, averageOrderValue, growthRate /* 전기간 대비 %, 소수 */),
`SalesDashboardData`(kpi: SalesKpi, meta: { usedMockFallback: boolean; hasTimeData: boolean }).
모든 타입은 English 식별자 + 한국어 주석.
</action>
<read_first>
- types/dashboard.ts
- .planning/phases/01-sales-and-data-foundation/01-CONTEXT.md (D-07 미분류 규칙)
- .planning/PROJECT.md (원본 3시트 구성·조인 키)
</read_first>
<acceptance_criteria>
- types/dashboard.ts 에 `RawTransaction`, `RawProduct`, `RawCustomer`, `JoinedTransaction`, `SalesKpi`, `SalesDashboardData` interface 가 export 된다
- `JoinedTransaction` 의 product/customer 필드가 `| null` 을 허용한다
- `npx tsc --noEmit` 통과
</acceptance_criteria>
</task>

<task id="01-2" title="원본 3시트 병렬 페칭">
<action>
lib/sheets.ts 의 `fetchSheetData(range)` JWT/병렬 패턴은 그대로 재사용한다(변경 최소화). lib/data.ts(또는 신규 lib/aggregate.ts)에 `fetchRawSheets()` 를 추가해 거래내역·상품·고객 3시트를 `Promise.all` 로 병렬 페칭한다. 시트 탭명/범위는 .env 로 주입 가능하게 하되 기본값(예: `거래내역!A:F`, `상품!A:D`, `고객!A:D`)을 상수로 둔다. 각 시트는 개별적으로 `null` 폴백(per-sheet fallback) 가능해야 한다.
</action>
<read_first>
- lib/sheets.ts
- lib/data.ts
- .planning/codebase/INTEGRATIONS.md
</read_first>
<acceptance_criteria>
- `fetchRawSheets()` 가 `{ transactions, products, customers }` (각각 string[][] | null) 를 반환한다
- 3개 시트를 `Promise.all` 로 병렬 호출한다 (순차 호출 아님)
- 시트 범위 기본 상수가 코드에 존재하고 env override 가 가능하다
- `.env.example` 에 시트 탭/범위 관련 변수(있다면)가 문서화된다
</acceptance_criteria>
</task>

<task id="01-3" title="조인 + 이번 달 KPI 집계">
<action>
lib/aggregate.ts 에 순수 함수를 구현한다.
`joinTransactions(txns, products, customers)`: 거래를 상품명 키로 상품, 고객 키로 고객에 조인. 미매칭이어도 거래는 유지하고 categoryLabel="미분류" 로 표기(D-07 — 매출 총액 누락 금지).
`aggregateSalesKpi(joined, period, priorPeriod)`: period 내 거래로 totalRevenue(amount 합), orderCount(거래 수), averageOrderValue(총매출/주문수, 0분모 방어), growthRate(priorPeriod 총매출 대비 증감률) 계산.
lib/period.ts 에 `getCurrentMonthRange()`, `getPriorPeriod(range)`(선택 기간 직전 동일 길이 구간, D-04) 를 구현. 날짜 파싱은 시각 포함 문자열도 허용.
</action>
<read_first>
- types/dashboard.ts
- .planning/phases/01-sales-and-data-foundation/01-CONTEXT.md (D-04 전기간 정의, D-07 미분류)
</read_first>
<acceptance_criteria>
- `joinTransactions` 결과에서 상품/고객 미매칭 거래도 배열에 포함되고 categoryLabel === "미분류" 다
- `aggregateSalesKpi` 의 averageOrderValue 는 orderCount 0 일 때 0 을 반환한다(NaN 금지)
- `getPriorPeriod(이번 달)` 이 지난달과 동일 길이 구간을 반환한다
- 함수들은 부수효과 없는 순수 함수이며 `npx tsc --noEmit` 통과
</acceptance_criteria>
</task>

<task id="01-4" title="통합 데이터 함수 + mock 폴백 + 캐시">
<action>
lib/data.ts 에 `getSalesDashboardData(period)` 를 추가한다: `fetchRawSheets()` → per-sheet 실패 시 lib/mock-data.ts 의 원본형 mock 으로 폴백 → `joinTransactions` → `aggregateSalesKpi` → `SalesDashboardData` 반환. 하나라도 mock 을 쓰면 meta.usedMockFallback=true. `isGoogleSheetsConfigured()` false 면 전체 mock 경로. 집계 재계산 방지를 위해 Next.js `unstable_cache`(또는 route segment `revalidate`)로 주기 캐시(기본 예: 300초, 상수로). lib/mock-data.ts 에 원본형(거래내역·상품·고객) mock 배열을 추가(기존 mockDashboardData 는 유지).
</action>
<read_first>
- lib/data.ts
- lib/mock-data.ts
- lib/aggregate.ts
- ./CLAUDE.md (데이터 3-레이어 패턴, GOOGLE_PRIVATE_KEY 처리, 캐시 전제)
</read_first>
<acceptance_criteria>
- `getSalesDashboardData(getCurrentMonthRange())` 가 환경변수 미설정 시에도 예외 없이 `SalesDashboardData` 를 반환한다
- 개별 시트 페칭 실패가 전체 실패로 번지지 않고 해당 영역만 mock 으로 대체된다(meta.usedMockFallback 반영)
- 집계 결과에 캐시 래퍼(`unstable_cache` 또는 `revalidate`)가 적용되어 있다
- lib/mock-data.ts 에 원본형 mock(거래/상품/고객)이 존재한다
</acceptance_criteria>
</task>

<task id="01-5" title="사이드바 매출/상품/고객 재구성 + 매출 기본 진입 (NAV-01)">
<action>
components/layout/sidebar.tsx 의 메뉴를 매출(/sales)·상품(/products)·고객(/customers) 로 구성하고, 매출을 최상단·기본 활성으로 둔다(상품/고객 링크는 자리만, 대상 페이지는 Phase 2/3). app/page.tsx 의 루트 리다이렉트를 `/sales` 로 변경. 활성 메뉴 강조는 UI-SPEC 의 accent(--primary) 규칙을 따른다.
</action>
<read_first>
- components/layout/sidebar.tsx
- app/page.tsx
- .planning/phases/01-sales-and-data-foundation/01-UI-SPEC.md (nav 라벨/활성 accent 규칙)
</read_first>
<acceptance_criteria>
- 사이드바에 "매출", "상품", "고객" 라벨 링크가 렌더된다
- 루트(`/`) 접속 시 `/sales` 로 리다이렉트된다
- 매출 경로에서 매출 메뉴가 활성 스타일(--primary)로 표시된다
</acceptance_criteria>
</task>

<task id="01-6" title="매출 페이지 서버 컴포넌트 + KPI 카드 (SALES-01 기본)">
<action>
app/(dashboard)/sales/page.tsx (서버 컴포넌트)를 만들어 `getSalesDashboardData(getCurrentMonthRange())` 결과를 렌더한다. components/sales/sales-kpi-cards.tsx 를 기존 components/dashboard/kpi-cards.tsx 패턴을 재사용해 만들고 총매출·주문수·평균 객단가·전기간 대비 증감(growthRate) 4개 카드를 표시. 금액은 `₩${(amount/10000).toLocaleString()}만` 포맷. usedMockFallback 이면 UI-SPEC 의 mock-fallback 배너(alert)를 노출. 페이지 제목/헤더는 기존 header 패턴 사용.
</action>
<read_first>
- components/dashboard/kpi-cards.tsx
- app/(dashboard)/dashboard/page.tsx
- lib/data.ts
- lib/period.ts
- .planning/phases/01-sales-and-data-foundation/01-UI-SPEC.md (KPI 카드 시각/카피, mock 배너)
</read_first>
<acceptance_criteria>
- `/sales` 접속 시 총매출·주문수·평균 객단가·전기간 대비 증감 4개 KPI 카드가 렌더된다
- 금액이 만원 단위 포맷(`₩...만`)으로 표시된다
- usedMockFallback=true 일 때 mock 안내 배너가 표시된다
- `npm run build` 와 `npm run lint` 가 통과한다
</acceptance_criteria>
</task>

## Verification (goal-backward)

- [ ] `/sales` 가 실데이터(또는 폴백)로 KPI를 렌더하며 500 없이 뜬다
- [ ] 원본 거래내역이 조인·집계되어 KPI에 반영된다(사전집계 시트 직독 아님)
- [ ] 사이드바 매출/상품/고객 분리 + 매출 기본 진입
- [ ] 시트 실패 시 mock 폴백으로 페이지 유지, 집계는 캐시됨
- [ ] `npm run build` / `npm run lint` 통과

## must_haves

truths:
  - "사용자가 사이드바에서 매출 메뉴로 이동할 수 있고 매출 페이지가 기본으로 열린다 (NAV-01)"
  - "매출 페이지 KPI(총매출·주문수·평균 객단가·전기간 대비 증감)가 원본 거래내역을 조인·집계한 실제 값으로 표시된다 (SALES-01, DATA-03)"
  - "거래내역·상품·고객 3시트를 Google Sheets API로 병렬 페칭한다 (DATA-01)"
  - "거래를 상품명 키로 상품 시트, 고객 키로 고객 시트와 조인한다 (DATA-02)"
  - "상품/고객 조인 미매칭 거래도 매출 총액에는 포함되고 차원 분류에서만 '미분류'로 표기된다 (D-07)"
  - "전기간 = 선택 기간 바로 앞의 동일 길이 구간으로 증감을 계산한다 (D-04)"
  - "시트 페칭 실패 시 per-sheet mock 폴백으로 페이지가 깨지지 않는다 (DATA-04)"
  - "집계 결과가 주기적으로 캐시되어 매 요청마다 재계산되지 않는다 (DATA-05)"
prohibitions:
  - statement: "시트에 데이터를 쓰거나 편집하지 않는다 (읽기 전용 소스)"
    status: resolved
    verification: 코드에 sheets append/update/write 호출이 없음
  - statement: "기존 인증(Google OAuth + 화이트리스트)을 개편하지 않는다"
    status: resolved
    verification: auth.ts / proxy.ts 미변경

## Artifacts this phase produces

- 타입: `RawTransaction`, `RawProduct`, `RawCustomer`, `JoinedTransaction`, `SalesKpi`, `SalesDashboardData` (types/dashboard.ts)
- 함수: `fetchRawSheets`, `joinTransactions`, `aggregateSalesKpi`, `getSalesDashboardData` (lib/data.ts, lib/aggregate.ts); `getCurrentMonthRange`, `getPriorPeriod` (lib/period.ts)
- 컴포넌트: `SalesKpiCards` (components/sales/sales-kpi-cards.tsx)
- 라우트: `app/(dashboard)/sales/page.tsx`; `app/page.tsx` → `/sales` 리다이렉트
- 원본형 mock 데이터 (lib/mock-data.ts)
- 파일: 01-SKELETON.md

## <threat_model> (ASVS L1 — proportionate)

- **서비스 계정 자격증명 노출**: `GOOGLE_PRIVATE_KEY`/서비스 계정 이메일은 서버 전용 env 로만 사용, 클라이언트 번들/응답에 노출 금지. `.env.local` 은 커밋 금지(`.env.example` 만). → 완화: 서버 컴포넌트/서버 모듈에서만 sheets.ts 임포트.
- **인가 우회**: `/sales` 는 기존 proxy.ts 보호 라우트 그룹 `(dashboard)` 하위에 두어 세션 없는 접근을 차단. → 변경 없음(기존 게이트 재사용).
- **데이터 무결성**: 읽기 전용 — 쓰기 경로 없음(위 prohibition). 시트 값은 숫자 파싱 시 방어적 기본값(0) 처리.
- 블로킹 대상(high) 위협 없음.
