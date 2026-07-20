# Phase 1 Walking Skeleton — 매출 현황 + 데이터 기반

**목적:** 가장 얇은 end-to-end 경로를 실제로 동작시켜, 이후 모든 기능이 붙을 뼈대를 검증한다.
원본 거래내역 시트 → 실제 조인·집계 1건 → 매출 페이지에 렌더 → `npm run dev`에서 확인.

## 이 스켈레톤이 증명하는 것 (Thinnest Vertical Slice)

```
Google Sheets(거래내역·상품·고객 원본 3시트)
        │  fetchRawSheets()  ── 병렬 페칭 (DATA-01)
        ▼
   joinTransactions()  ── 상품명/고객 키로 조인, 미매칭 '미분류' (DATA-02)
        ▼
   aggregateSalesKpi()  ── 이번 달 총매출·주문수 실제 집계값 1세트 (DATA-03, SALES-01)
        ▼
 getSalesDashboardData(period)  ── per-sheet mock 폴백 + 캐시 (DATA-04, DATA-05)
        ▼
 app/(dashboard)/sales/page.tsx (서버 컴포넌트) ── 사이드바 매출 기본 진입 (NAV-01)
        ▼
   SalesKpiCards ── 총매출/주문수 KPI 카드 렌더 (실데이터)
```

## 완료 기준 (스켈레톤이 "걷는다"는 증거)

1. `npm run dev` 실행 후 `/sales` 접속 시 500 없이 페이지가 렌더된다.
2. 사이드바에 **매출 / 상품 / 고객** 3개 메뉴가 있고, 진입 기본값이 **매출**이다 (NAV-01).
3. KPI 카드의 총매출·주문수가 **원본 거래내역을 조인·집계한 실제 값**으로 표시된다 (mock이 아닌 실데이터 경로가 최소 1회 통과).
4. Google Sheets 환경변수 미설정/페칭 실패 시 mock 폴백으로 페이지가 깨지지 않는다.
5. `npm run build` 와 `npm run lint` 가 통과한다.

## 스켈레톤 이후 (Plan 02에서 살 붙이기)

- 기간 필터(프리셋 월/분기 + 날짜범위, 이번 달 기본) 상호작용 → 전 지표 재집계
- 전기간 대비 증감(D-04), 시계열 추이 차트(SALES-02)
- 요일별 매출 막대 차트(SALES-03; 시트에 시각 컬럼 없음 확인 → 요일 단일 축, D-06 종결)

## 배포

로컬 `npm run dev` (localhost:3000) 를 이 페이즈의 "dev deployment"로 간주한다. 별도 호스팅 배포는 범위 밖.
