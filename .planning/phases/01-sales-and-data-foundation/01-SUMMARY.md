---
plan_id: "01"
phase: 1
title: "데이터 레이어 재구성 + 매출 페이지 Walking Skeleton"
status: complete
requirements: [DATA-01, DATA-02, DATA-03, DATA-04, DATA-05, NAV-01, SALES-01]
commit: 09a3c31
---

# Plan 01 SUMMARY — 데이터 레이어 재구성 + 매출 KPI

## 무엇을 만들었나

기존 "사전집계 시트 직독" 데이터 레이어를 **원본 3시트(거래·상품·고객) 조인·집계** 방식으로 재구성하고, 매출 페이지의 KPI를 실데이터(또는 폴백)로 렌더하는 end-to-end 경로를 출하했다.

## 구현 내역

- **types/dashboard.ts** — `RawTransaction/RawProduct/RawCustomer/JoinedTransaction/SalesKpi/PeriodRange/SalesDashboardData` 등 집계 타입 추가 (기존 타입 유지).
- **lib/period.ts** — `getCurrentMonthRange`(이번 달 기본, D-01), `getPriorPeriod`(직전 동일 길이, D-04).
- **lib/aggregate.ts** — `joinTransactions`(미매칭 '미분류', D-07), `aggregateSalesKpi`(총매출·주문수·평균객단가·증감, 0분모 방어).
- **lib/data.ts** — `fetchRawSheets`(3시트 `Promise.all` 병렬, DATA-01), 파서, `loadRawData`(per-sheet mock 폴백, DATA-04), `unstable_cache` 300초 캐시(DATA-05), `getSalesDashboardData(period)`.
- **lib/mock-data.ts** — 원본형 mock(상품 8·고객 8) + `getMockTransactions()`(현재 날짜 기준 지난 달~오늘 상대 생성, 일부 미등록상품으로 미분류 재현).
- **components/layout/sidebar.tsx** — 매출/상품/고객 분리, 매출 활성(--primary), 상품/고객 '준비중' (NAV-01).
- **app/page.tsx** — 루트 → `/sales` 리다이렉트.
- **components/sales/sales-kpi-cards.tsx** — 총매출·주문수·평균객단가·전기간 대비 카드(만원 포맷, 증감 색상).

## 검증

- `npx eslint app lib components types` → 0 errors
- `npm run build` → 성공 (`/sales` 동적 라우트 생성)
- 환경변수 미설정 시 mock 폴백으로 페이지 정상 렌더

## 요구사항 커버리지

DATA-01·02·03·04·05, NAV-01, SALES-01 — 충족.

## 참고

- Google Sheets 실연결 시 시트 탭/범위는 `SHEET_RANGE_TRANSACTIONS/PRODUCTS/CUSTOMERS` env 로 조정 가능. 현재 기본값은 `거래내역!A:F` / `상품!A:D` / `고객!A:D` (실제 시트 헤더 순서와 다르면 파서 컬럼 인덱스 조정 필요).
