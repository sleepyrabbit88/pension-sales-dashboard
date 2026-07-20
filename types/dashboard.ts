// 대시보드 데이터 타입 정의

/** KPI 카드 데이터 */
export interface KpiData {
  totalRevenue: number;       // 총 매출 (원)
  orderCount: number;         // 주문 수
  averageOrderValue: number;  // 평균 주문 금액 (원)
  growthRate: number;         // 성장률 (%)
}

/** 월별 매출 데이터 (라인 차트용) */
export interface MonthlyRevenue {
  month: string;     // "1월", "2월" 등
  revenue: number;   // 매출 금액 (원)
}

/** 카테고리 분포 데이터 (파이 차트용) */
export interface CategoryDistribution {
  name: string;   // 카테고리 이름
  value: number;  // 비율 (%)
  fill: string;   // 차트 색상 (CSS 변수 참조)
}

/** 최근 주문 데이터 (테이블용) */
export interface RecentOrder {
  id: string;           // 주문 번호
  customerName: string; // 고객명
  product: string;      // 상품명
  amount: number;       // 금액 (원)
  status: "완료" | "처리중" | "취소"; // 주문 상태
  date: string;         // 주문 날짜 (YYYY-MM-DD)
}

/** 대시보드 전체 데이터 */
export interface DashboardData {
  kpi: KpiData;
  monthlyRevenue: MonthlyRevenue[];
  categoryDistribution: CategoryDistribution[];
  recentOrders: RecentOrder[];
}

// --- 매출 현황 (Phase 1): 원본 거래 조인·집계 모델 ---

/** 조회 기간 범위 (from~to, 양끝 포함) */
export interface PeriodRange {
  from: string; // ISO 날짜 (YYYY-MM-DD, 시작일 00:00 기준)
  to: string;   // ISO 날짜 (YYYY-MM-DD, 종료일 23:59 기준)
  preset?: "월" | "분기" | "custom"; // 선택에 사용된 프리셋 (표시/재선택용)
  label?: string; // 표시용 라벨 (예: "2026년 7월")
}

/** 원본 거래내역 시트 행 (시각 컬럼 없음 — 날짜만 존재) */
export interface RawTransaction {
  id: string;
  date: string;        // YYYY-MM-DD
  productName: string; // 상품 시트 조인 키
  customerKey: string; // 고객 시트 조인 키
  amount: number;      // 거래 금액 (원)
  quantity: number;    // 수량
}

/** 원본 상품 시트 행 */
export interface RawProduct {
  name: string;
  category: string;
  price: number;  // 단가 (원)
  margin: number; // 마진율 (0~1)
}

/** 원본 고객 시트 행 */
export interface RawCustomer {
  key: string;      // 고객 키 (= 거래의 customerKey)
  name: string;
  grade: string;    // 등급
  joinDate: string; // 가입일 YYYY-MM-DD
}

/** 조인된 거래 (상품/고객 미매칭 시 null + categoryLabel "미분류") */
export interface JoinedTransaction extends RawTransaction {
  product: RawProduct | null;
  customer: RawCustomer | null;
  categoryLabel: string; // 상품 카테고리, 미매칭 시 "미분류"
}

/** 매출 KPI (전기간 대비 증감 포함) */
export interface SalesKpi {
  totalRevenue: number;      // 총매출 (원)
  orderCount: number;        // 주문 수
  averageOrderValue: number; // 평균 객단가 (원)
  growthRate: number;        // 전기간 대비 증감률 (%, 소수 첫째자리)
}

/** 매출 시계열 추이 포인트 */
export interface RevenueTrendPoint {
  key: string;   // 정렬용 키 (YYYY-MM-DD 또는 YYYY-MM)
  label: string; // 축 라벨 (예: "7/15", "7월")
  revenue: number;
}

/** 요일별 매출 패턴 (0=일 ~ 6=토) */
export interface DayOfWeekBar {
  dayOfWeek: number; // 0~6
  label: string;     // "일"~"토"
  revenue: number;
  orderCount: number;
}

/** 매출 페이지 전체 집계 결과 */
export interface SalesDashboardData {
  kpi: SalesKpi;
  trend: RevenueTrendPoint[];
  dayOfWeekPattern: DayOfWeekBar[];
  meta: {
    usedMockFallback: boolean; // 하나라도 mock 폴백을 썼는지
    hasTimeData: boolean;      // 거래에 시각 데이터가 있는지 (현재 시트는 false)
  };
}
