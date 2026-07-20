# Roadmap: 구씨컴퍼니 매출 대시보드

## Overview

기존 Next.js 16 스타터킷은 이미 집계된 시트를 그대로 읽어 렌더링한다. 이 로드맵은 그 데이터 모델을 원본 3시트(거래내역·상품·고객) 조인·집계 방식으로 재구성하고, 매출·상품·고객 세 관점의 분석 화면을 하나씩 완성한다. 첫 페이즈에서 데이터 기반(조인·집계·기간 필터·캐시·mock 폴백)을 세우며 매출 현황 슬라이스를 end-to-end로 출하하고, 이후 페이즈는 그 기반을 재사용해 상품·고객 분석 슬라이스를 얹는다.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [ ] **Phase 1: 매출 현황 + 데이터 기반** - 원본 3시트 조인·집계 파이프라인과 기간 필터를 세우고 매출 현황 페이지를 출하
- [ ] **Phase 2: 상품별 분석** - 베스트셀러 순위와 마진·수익 기여도 분석 페이지
- [ ] **Phase 3: 고객별 분석** - 등급별 기여도와 신규 vs 재구매 고객 분석 페이지

## Phase Details

### Phase 1: 매출 현황 + 데이터 기반
**Goal**: 사용자가 매출 페이지에서 원본 거래내역을 조인·집계한 실제 지표를 기간 필터로 조회할 수 있다
**Mode:** mvp
**Depends on**: Nothing (first phase)
**Requirements**: DATA-01, DATA-02, DATA-03, DATA-04, DATA-05, FILTER-01, FILTER-02, NAV-01, SALES-01, SALES-02, SALES-03
**Success Criteria** (what must be TRUE):
  1. 사용자가 사이드바에서 매출/상품/고객 메뉴로 이동할 수 있고, 매출 페이지가 기본으로 열린다
  2. 매출 페이지의 총매출·주문수·평균 객단가·전기간 대비 증감 KPI 카드가 거래내역·상품·고객을 조인·집계한 실제 값으로 표시된다
  3. 일별/월별 매출 시계열 추이 차트와 요일·시간대별 매출 패턴 시각화가 표시된다
  4. 사용자가 날짜 범위/월/분기로 기간을 선택하면 매출 페이지의 모든 지표가 해당 기간으로 다시 집계된다
  5. 시트 페칭이 실패해도 mock 데이터로 폴백해 페이지가 깨지지 않으며, 집계 결과는 주기적으로 캐시되어 매 요청마다 재계산되지 않는다
**Plans**: TBD
**UI hint**: yes

### Phase 2: 상품별 분석
**Goal**: 사용자가 상품 페이지에서 어떤 상품이 잘 팔리고 어떤 상품이 실제 수익에 기여하는지 파악할 수 있다
**Mode:** mvp
**Depends on**: Phase 1
**Requirements**: PROD-01, PROD-02
**Success Criteria** (what must be TRUE):
  1. 사용자가 상품 페이지에서 판매량·매출 기준 베스트셀러 상품 순위표를 볼 수 있다
  2. 금액×마진율 기반 상품별 수익 기여도(마진·수익 분석)가 표시된다
  3. 기간 필터를 변경하면 상품 순위와 수익 분석이 선택한 기간 기준으로 갱신된다
**Plans**: TBD
**UI hint**: yes

### Phase 3: 고객별 분석
**Goal**: 사용자가 고객 페이지에서 등급별 매출 기여도와 신규·재구매 구성을 파악할 수 있다
**Mode:** mvp
**Depends on**: Phase 1
**Requirements**: CUST-01, CUST-02
**Success Criteria** (what must be TRUE):
  1. 사용자가 고객 페이지에서 고객 등급별 매출 기여도·분포를 볼 수 있다
  2. 가입일 기반으로 신규 vs 재구매 고객 비율 분석이 표시된다
  3. 기간 필터를 변경하면 고객 분석이 선택한 기간 기준으로 갱신된다
**Plans**: TBD
**UI hint**: yes

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. 매출 현황 + 데이터 기반 | 0/TBD | Not started | - |
| 2. 상품별 분석 | 0/TBD | Not started | - |
| 3. 고객별 분석 | 0/TBD | Not started | - |
