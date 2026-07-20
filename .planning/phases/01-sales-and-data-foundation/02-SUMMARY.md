---
plan_id: "02"
phase: 1
title: "기간 필터 + 매출 시계열 추이 + 요일별 패턴"
status: complete
requirements: [FILTER-01, FILTER-02, SALES-02, SALES-03]
commit: 1c41dc1
---

# Plan 02 SUMMARY — 기간 필터 + 추이·요일 차트

## 무엇을 만들었나

Plan 01 뼈대 위에 기간 필터(상호작용)와 시계열 추이·요일별 패턴 시각화를 붙여 매출 현황 페이지를 완성했다.

## 구현 내역

- **lib/period.ts** — `resolvePreset`(월/분기), `parsePeriodParams`/`toPeriodParams`(URL searchParams ↔ PeriodRange, 잘못된 파라미터는 이번 달 폴백).
- **lib/aggregate.ts** — `aggregateRevenueTrend`(≤92일 일별·초과 월별 자동), `aggregateSalesPattern`(요일 0~6 버킷).
- **components/sales/period-filter.tsx** — toggle-group(월/분기) + popover+calendar(날짜범위), 변경 시 `router.push`로 URL 갱신 → 서버 재집계 (FILTER-01, D-02·D-03).
- **components/sales/revenue-trend-chart.tsx** — Recharts 라인 차트, empty 상태 카피 (SALES-02).
- **components/sales/day-of-week-chart.tsx** — Recharts 막대 차트(일~토), empty 상태 (SALES-03).
- **app/(dashboard)/sales/page.tsx** — `parsePeriodParams(searchParams)`로 기간 해석 → KPI·추이·요일패턴 일관 적용 (FILTER-02), mock 폴백 배너.
- shadcn: popover/calendar/toggle-group/toggle/alert/badge/skeleton 추가.

## 결정 반영

- **SALES-03**: 거래내역 시트에 시각 컬럼이 없음이 사용자 확인으로 종결(D-06 resolved) → 요일×시간대 히트맵 대신 **요일별 막대 차트**로 확정.

## 검증

- `npx eslint app lib components types` → 0 errors
- `npm run build` → 성공 (`/sales` 동적 라우트)

## 요구사항 커버리지

FILTER-01·02, SALES-02·03 — 충족.
