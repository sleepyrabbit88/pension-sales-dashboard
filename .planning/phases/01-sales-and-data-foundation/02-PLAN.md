---
plan_id: "02"
phase: 1
title: "기간 필터 + 매출 시계열 추이 + 요일·시간대 패턴"
wave: 2
depends_on: ["01"]
autonomous: true
requirements: [FILTER-01, FILTER-02, SALES-02, SALES-03]
files_modified:
  - lib/period.ts
  - lib/aggregate.ts
  - types/dashboard.ts
  - components/sales/period-filter.tsx
  - components/sales/revenue-trend-chart.tsx
  - components/sales/day-of-week-chart.tsx
  - app/(dashboard)/sales/page.tsx
---

# Plan 02 — 기간 필터 + 시계열 추이 + 요일·시간대 패턴

## Objective

Plan 01 의 뼈대 위에, 사용자가 기간을 선택하면 매출 지표가 재집계되는 **상호작용 필터**와
**시계열 추이 차트**·**요일×시간대 패턴 시각화**를 붙여 매출 현황 페이지를 완성한다.

## Design decisions (from CONTEXT.md)

- 필터 기본값 = 이번 달 (D-01), 컨트롤 = 프리셋 버튼(월/분기) + 날짜범위 피커 **둘 다** (D-02).
- 필터 상태는 **URL searchParams**(예: `?from=&to=&preset=`)로 관리 → 서버 컴포넌트가 읽어 재집계, 새로고침/공유 안전, Phase 2/3 전역 재사용 용이(D-03 "전역 확장 여지").
- **요일별 막대 차트**로 매출 패턴 시각화(SALES-03). 사용자 확인 결과 거래내역 시트에 **시각(시간) 컬럼이 없어**, 요일×시간대 히트맵은 채택하지 않고 요일 단일 축으로 확정한다 (D-05 히트맵 → 요일 막대로 대체, D-06 **resolved: 시각 데이터 없음**).

## Tasks

<task id="02-1" title="기간 프리셋·추이·패턴 집계 함수">
<action>
lib/period.ts 에 `resolvePreset(preset, ref)`(월/분기 → PeriodRange), 그리고 URL searchParams ↔ PeriodRange 직렬화 헬퍼(`parsePeriodParams`, `toPeriodParams`)를 추가. lib/aggregate.ts 에 `aggregateRevenueTrend(joined, period)`(기간 길이에 따라 일별/월별 자동 선택 → RevenueTrendPoint[])와 `aggregateSalesPattern(joined, period)` 추가. 후자는 거래를 요일(0~6 = 일~토)별로 합산해 `DayOfWeekBar[]`(dayOfWeek, revenue, orderCount)를 반환한다 — 거래내역 시트에 시각 컬럼이 없음이 확인되어 요일 단일 축으로 확정(시간대 매트릭스 미구현). types/dashboard.ts 에 `PeriodRange`, `RevenueTrendPoint`, `DayOfWeekBar` 타입 추가하고 `SalesDashboardData` 에 trend·dayOfWeekPattern 필드 확장.
</action>
<read_first>
- lib/period.ts
- lib/aggregate.ts
- types/dashboard.ts
- .planning/phases/01-sales-and-data-foundation/01-CONTEXT.md (D-01,D-02,D-05,D-06)
</read_first>
<acceptance_criteria>
- `resolvePreset("월")` / `resolvePreset("분기")` 가 올바른 시작·종료 날짜 PeriodRange 를 반환한다
- `aggregateSalesPattern` 이 요일별 매출 합계 `DayOfWeekBar[]`(일~토 7개 버킷)를 반환한다
- `aggregateRevenueTrend` 가 기간 길이에 따라 일별/월별 포인트 배열을 반환한다
- `npx tsc --noEmit` 통과
</acceptance_criteria>
</task>

<task id="02-2" title="기간 필터 컴포넌트 (FILTER-01)">
<action>
components/sales/period-filter.tsx (client) 구현: shadcn toggle-group(월/분기 프리셋) + popover+calendar(날짜범위). 선택 변경 시 URL searchParams 를 갱신(next/navigation `useRouter`/`usePathname`/`useSearchParams`)해 서버 재집계를 트리거. 초기값 없으면 이번 달. 필요한 shadcn 컴포넌트(popover, calendar, toggle-group)를 `npx shadcn@latest add` 로 설치. UI-SPEC 의 accent(활성 토글=--primary)·spacing·copy 규칙 준수. 상태 로직은 페이지 로컬이 아니라 URL 기반이라 Phase 2/3 에서 재사용 가능(D-03).
</action>
<read_first>
- .planning/phases/01-sales-and-data-foundation/01-UI-SPEC.md (필터 라벨/토글 accent/spacing)
- components/layout/sidebar.tsx (기존 client 컴포넌트 패턴)
- app/(dashboard)/sales/page.tsx
</read_first>
<acceptance_criteria>
- 매출 페이지 상단에 월/분기 프리셋 토글 + 날짜범위 피커가 렌더된다
- 프리셋/날짜 변경 시 URL 이 `?...` 로 갱신되고 페이지 지표가 재집계된다
- 활성 프리셋이 --primary accent 로 강조된다
- popover/calendar/toggle-group shadcn 컴포넌트가 components/ui 에 추가된다
</acceptance_criteria>
</task>

<task id="02-3" title="필터 → 전 지표 재집계 배선 (FILTER-02)">
<action>
app/(dashboard)/sales/page.tsx 를 searchParams 를 받아 `parsePeriodParams(searchParams)` → period 를 만들고 `getSalesDashboardData(period)` 호출하도록 수정. period 가 KPI(전기간 delta 포함)·추이·패턴 모두에 일관 적용되게 한다. 기간 미지정 시 이번 달. (동일 필터 상태 계약을 Phase 2/3 상품·고객 페이지가 그대로 재사용할 수 있도록 parse/serialize 를 lib/period.ts 에 공용 유지.)
</action>
<read_first>
- app/(dashboard)/sales/page.tsx
- lib/data.ts
- lib/period.ts
</read_first>
<acceptance_criteria>
- searchParams 의 기간이 KPI·추이·패턴 집계에 동일하게 반영된다(한 곳만 바뀌는 불일치 없음)
- searchParams 없이 접속하면 이번 달 기준으로 집계된다
- 잘못된/부분 파라미터에도 기본값으로 안전하게 폴백한다
</acceptance_criteria>
</task>

<task id="02-4" title="매출 시계열 추이 차트 (SALES-02)">
<action>
components/sales/revenue-trend-chart.tsx (client, Recharts LineChart) 구현: RevenueTrendPoint[] 을 받아 일별/월별 추이를 선(2px)으로 표시. Recharts SVG 는 CSS 변수 대신 직접 색상값(HSL) 매핑(CLAUDE.md 규칙). 빈 데이터면 UI-SPEC 의 empty 상태 카피 표시. app/(dashboard)/sales/page.tsx 에서 KPI 카드 아래에 배치.
</action>
<read_first>
- components/dashboard/revenue-chart.tsx (기존 Recharts 패턴)
- .planning/phases/01-sales-and-data-foundation/01-UI-SPEC.md (line weight/empty 상태)
- ./CLAUDE.md (Recharts 직접 색상 매핑)
</read_first>
<acceptance_criteria>
- 매출 페이지에 기간 내 매출 시계열 추이 라인 차트가 렌더된다
- 데이터가 없으면 "선택한 기간에 매출 데이터가 없습니다" 계열 empty 상태가 표시된다
- Recharts SVG 색상이 직접 값으로 매핑된다(정의되지 않은 CSS var 미사용)
</acceptance_criteria>
</task>

<task id="02-5" title="요일별 매출 패턴 막대 차트 (SALES-03)">
<action>
components/sales/day-of-week-chart.tsx (client, Recharts BarChart) 구현: `DayOfWeekBar[]`(일~토)를 받아 요일별 매출 막대를 렌더. 시각 컬럼이 없어 시간대 축은 두지 않는다. 막대 색상은 단일 hue(--chart-1 계열)를 직접 값으로 매핑(Recharts SVG 규칙, CLAUDE.md). x축 라벨은 한국어 요일(일·월·화·수·목·금·토), 툴팁에 매출 만원 포맷. 빈 데이터면 UI-SPEC empty 상태 카피. app/(dashboard)/sales/page.tsx 에 배치.
</action>
<read_first>
- .planning/phases/01-sales-and-data-foundation/01-UI-SPEC.md (막대/색상 램프/empty 상태)
- components/dashboard/revenue-chart.tsx (기존 Recharts 패턴)
- lib/aggregate.ts (aggregateSalesPattern 반환 형태)
- ./CLAUDE.md (Recharts 색상 규칙)
</read_first>
<acceptance_criteria>
- 요일(일~토)별 매출 막대 차트가 렌더된다
- 막대 색상이 직접 값으로 매핑된다(정의되지 않은 CSS var 미사용)
- 데이터가 없으면 empty 상태 카피가 표시된다
- `npm run build` 와 `npm run lint` 가 통과한다
</acceptance_criteria>
</task>

## Verification (goal-backward)

- [ ] 기간(월/분기/날짜범위) 선택이 KPI·추이·패턴 전부에 일관 적용된다
- [ ] 기본 진입은 이번 달
- [ ] 시계열 추이 차트 렌더 (SALES-02)
- [ ] 요일별 매출 막대 차트 렌더 (SALES-03; 시각 컬럼 없음 확인 → 요일 단일 축)
- [ ] `npm run build` / `npm run lint` 통과

## must_haves

truths:
  - "사용자가 날짜범위/월/분기로 기간을 선택할 수 있다 (FILTER-01)"
  - "기본 조회 기간은 이번 달이다 (D-01)"
  - "프리셋(월/분기)과 날짜범위 피커를 둘 다 제공한다 (D-02)"
  - "선택한 기간이 매출 페이지의 KPI·추이·패턴 모든 지표에 일관되게 적용된다 (FILTER-02)"
  - "필터 상태가 페이지 로컬이 아니라 재사용 가능한 형태(URL searchParams)로 설계되어 Phase 2/3에서 전역 확장 가능하다 (D-03)"
  - "일별/월별 매출 시계열 추이가 차트로 표시된다 (SALES-02)"
  - "요일별 매출 패턴이 막대 차트로 시각화된다 (SALES-03; 거래내역 시트에 시각 컬럼이 없음이 확인되어 히트맵 대신 요일 단일 축으로 확정)"
prohibitions:
  - statement: "필터 상태를 매출 페이지에만 종속된 로컬 state로 가두지 않는다(전역 재사용 불가 설계 금지)"
    status: resolved
    verification: 기간 parse/serialize 가 lib/period.ts 공용 함수로 존재
  - statement: "Recharts SVG에서 정의되지 않은 CSS 변수를 색상으로 직접 사용하지 않는다"
    status: resolved
    verification: 차트 색상이 직접 HSL/값으로 매핑됨

## Resolved assumptions

- "거래내역 시트에 주문 시각(시간) 컬럼이 존재하는지" → **resolved: 없음(날짜만 존재)**. 사용자 확인(2026-07-20). 따라서 요일×시간대 히트맵은 미구현, SALES-03 은 요일별 막대 차트로 확정(D-05 대체, D-06 종결). UI-SPEC 의 히트맵 셀 스펙은 이번 페이즈에서 미사용.

## Artifacts this phase produces

- 타입: `PeriodRange`, `RevenueTrendPoint`, `DayOfWeekBar` (types/dashboard.ts)
- 함수: `resolvePreset`, `parsePeriodParams`, `toPeriodParams` (lib/period.ts); `aggregateRevenueTrend`, `aggregateSalesPattern` (lib/aggregate.ts)
- 컴포넌트: `PeriodFilter`, `RevenueTrendChart`, `DayOfWeekChart` (components/sales/*)
- shadcn 컴포넌트 설치: popover, calendar, toggle-group (+ Plan 01 범위의 skeleton/alert/badge 미설치 시 함께)

## <threat_model> (ASVS L1 — proportionate)

- **URL 파라미터 신뢰**: searchParams(from/to/preset)는 사용자 조작 가능 → `parsePeriodParams` 에서 형식 검증·기본값 폴백(주입/파싱 예외 방어). 날짜만 다루므로 쿼리/코드 인젝션 표면 없음.
- **클라이언트 노출**: 필터/차트는 집계된 결과만 받음. 원본 자격증명·서버 전용 값 클라이언트 전달 금지.
- 블로킹 대상(high) 위협 없음.
