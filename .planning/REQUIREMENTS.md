# Requirements: 구씨컴퍼니 매출 대시보드

**Defined:** 2026-07-20
**Core Value:** 원본 거래 데이터를 사람이 시트를 열어 계산하지 않아도, 매출·상품·고객 세 관점의 핵심 지표를 정확하게 집계해 한 화면 흐름으로 보여준다.

## v1 Requirements

초기 릴리스 대상 요구사항. 각 항목은 로드맵 페이즈로 매핑된다.

### 데이터 레이어 (Data)

- [ ] **DATA-01**: 거래내역·상품·고객 3개 시트를 Google Sheets API로 병렬 페칭한다
- [ ] **DATA-02**: 거래내역을 상품명 키로 상품 시트, 고객 키로 고객 시트와 조인한다
- [ ] **DATA-03**: 조인된 원본 데이터를 앱 내부에서 매출·상품·고객 지표로 집계한다
- [ ] **DATA-04**: 시트 페칭 실패 시 mock 데이터로 폴백해 대시보드가 깨지지 않는다
- [ ] **DATA-05**: 집계 결과를 주기적으로 캐시하고 갱신한다 (매 요청 재계산 방지)

### 기간 필터 (Filter)

- [ ] **FILTER-01**: 사용자가 날짜 범위/월/분기로 조회 기간을 선택할 수 있다
- [ ] **FILTER-02**: 선택한 기간이 매출·상품·고객 모든 뷰에 일관되게 적용된다

### 화면 구조 (Nav)

- [ ] **NAV-01**: 매출/상품/고객을 사이드바 메뉴로 분리해 각각 별도 페이지로 이동할 수 있다

### 매출 현황 (Sales)

- [ ] **SALES-01**: 총매출·주문수·평균 객단가·전기간 대비 증감을 KPI 카드로 표시한다
- [ ] **SALES-02**: 일별/월별 매출 시계열 추이를 차트로 표시한다
- [ ] **SALES-03**: 요일·시간대별 매출 패턴을 시각화한다 (히트맵 등)

### 상품별 분석 (Product)

- [ ] **PROD-01**: 판매량·매출 기준 베스트셀러 상품 순위를 표로 표시한다
- [ ] **PROD-02**: 금액×마진율 기반 상품별 수익 기여도(마진·수익 분석)를 표시한다

### 고객별 분석 (Customer)

- [ ] **CUST-01**: 고객 등급별 매출 기여도·분포를 표시한다
- [ ] **CUST-02**: 가입일 기반으로 신규 vs 재구매 고객 비율을 분석해 표시한다

## v2 Requirements

향후 릴리스로 이연. 추적하되 현재 로드맵에는 미포함.

### 매출 (Sales)

- **SALES-04**: 이번 기간 vs 지난 기간 나란히 비교 뷰

### 상품 (Product)

- **PROD-03**: 카테고리별 매출 비중 차트 (파이/도넛)
- **PROD-04**: 주요 상품의 기간별 판매 추이

### 고객 (Customer)

- **CUST-03**: 지역별 매출/고객 수 분포
- **CUST-04**: 구매액 기준 VIP 고객 순위

## Out of Scope

명시적 제외. 스코프 크립 방지를 위해 문서화.

| Feature | Reason |
|---------|--------|
| 인증 방식 개편 | 기존 Google OAuth + 화이트리스트가 이미 동작, 이번 범위 밖 |
| 데이터 쓰기/편집 | 시트는 읽기 전용 소스, 대시보드는 조회 전용 |
| 실시간(매 요청) 갱신 | 집계 비용 때문에 주기적 캐시 채택 (DATA-05) |

## Traceability

어떤 페이즈가 어떤 요구사항을 커버하는지. 로드맵 생성 시 갱신됨.

| Requirement | Phase | Status |
|-------------|-------|--------|
| DATA-01 | Phase 1 | Pending |
| DATA-02 | Phase 1 | Pending |
| DATA-03 | Phase 1 | Pending |
| DATA-04 | Phase 1 | Pending |
| DATA-05 | Phase 1 | Pending |
| FILTER-01 | Phase 1 | Pending |
| FILTER-02 | Phase 1 | Pending |
| NAV-01 | Phase 1 | Pending |
| SALES-01 | Phase 1 | Pending |
| SALES-02 | Phase 1 | Pending |
| SALES-03 | Phase 1 | Pending |
| PROD-01 | Phase 2 | Pending |
| PROD-02 | Phase 2 | Pending |
| CUST-01 | Phase 3 | Pending |
| CUST-02 | Phase 3 | Pending |

**Coverage:**
- v1 requirements: 15 total
- Mapped to phases: 15 ✓
- Unmapped: 0

---
*Requirements defined: 2026-07-20*
*Last updated: 2026-07-20 after roadmap creation*
