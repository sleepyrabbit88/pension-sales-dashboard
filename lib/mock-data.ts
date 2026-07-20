// 목(mock) 데이터: 환경변수 미설정 시 기본으로 사용
import type {
  DashboardData,
  RawProduct,
  RawCustomer,
  RawTransaction,
} from "@/types/dashboard";

export const mockDashboardData: DashboardData = {
  // KPI 요약 데이터
  kpi: {
    totalRevenue: 124500000,     // 1억 2,450만원
    orderCount: 1847,
    averageOrderValue: 67400,
    growthRate: 12.5,
  },

  // 월별 매출 추이 (12개월)
  monthlyRevenue: [
    { month: "1월", revenue: 8500000 },
    { month: "2월", revenue: 9200000 },
    { month: "3월", revenue: 10100000 },
    { month: "4월", revenue: 9800000 },
    { month: "5월", revenue: 11200000 },
    { month: "6월", revenue: 10500000 },
    { month: "7월", revenue: 11800000 },
    { month: "8월", revenue: 10300000 },
    { month: "9월", revenue: 9900000 },
    { month: "10월", revenue: 10800000 },
    { month: "11월", revenue: 11600000 },
    { month: "12월", revenue: 12800000 },
  ],

  // 카테고리별 분포 (5개 카테고리)
  categoryDistribution: [
    { name: "전자제품", value: 35, fill: "var(--chart-1)" },
    { name: "의류", value: 25, fill: "var(--chart-2)" },
    { name: "식품", value: 20, fill: "var(--chart-3)" },
    { name: "도서", value: 12, fill: "var(--chart-4)" },
    { name: "기타", value: 8, fill: "var(--chart-5)" },
  ],

  // 최근 주문 목록 (10건)
  recentOrders: [
    {
      id: "ORD-001",
      customerName: "김철수",
      product: "무선 이어폰 Pro",
      amount: 189000,
      status: "완료",
      date: "2025-01-15",
    },
    {
      id: "ORD-002",
      customerName: "이영희",
      product: "캐시미어 코트",
      amount: 350000,
      status: "완료",
      date: "2025-01-14",
    },
    {
      id: "ORD-003",
      customerName: "박민수",
      product: "유기농 견과류 세트",
      amount: 45000,
      status: "처리중",
      date: "2025-01-14",
    },
    {
      id: "ORD-004",
      customerName: "정수진",
      product: "프로그래밍 입문서",
      amount: 32000,
      status: "완료",
      date: "2025-01-13",
    },
    {
      id: "ORD-005",
      customerName: "최동훈",
      product: "블루투스 스피커",
      amount: 89000,
      status: "취소",
      date: "2025-01-13",
    },
    {
      id: "ORD-006",
      customerName: "한지은",
      product: "요가 매트 세트",
      amount: 56000,
      status: "완료",
      date: "2025-01-12",
    },
    {
      id: "ORD-007",
      customerName: "강호진",
      product: "스마트 워치",
      amount: 299000,
      status: "처리중",
      date: "2025-01-12",
    },
    {
      id: "ORD-008",
      customerName: "윤서아",
      product: "실크 스카프",
      amount: 128000,
      status: "완료",
      date: "2025-01-11",
    },
    {
      id: "ORD-009",
      customerName: "임재현",
      product: "프리미엄 커피 원두",
      amount: 38000,
      status: "완료",
      date: "2025-01-11",
    },
    {
      id: "ORD-010",
      customerName: "송미래",
      product: "노이즈 캔슬링 헤드폰",
      amount: 420000,
      status: "처리중",
      date: "2025-01-10",
    },
  ],
};

// --- 매출 현황 (Phase 1): 원본형 mock (거래내역·상품·고객) ---
// Google Sheets 미설정/실패 시 폴백. 데모가 항상 데이터를 보여주도록,
// 거래는 현재 날짜 기준 "이번 달 + 지난 달"로 상대 생성합니다.

/** 상품 시트 mock */
export const mockProducts: RawProduct[] = [
  { name: "무선 이어폰 Pro", category: "전자제품", price: 189000, margin: 0.32 },
  { name: "블루투스 스피커", category: "전자제품", price: 89000, margin: 0.28 },
  { name: "스마트 워치", category: "전자제품", price: 299000, margin: 0.35 },
  { name: "캐시미어 코트", category: "의류", price: 350000, margin: 0.45 },
  { name: "실크 스카프", category: "의류", price: 128000, margin: 0.5 },
  { name: "유기농 견과류 세트", category: "식품", price: 45000, margin: 0.22 },
  { name: "프리미엄 커피 원두", category: "식품", price: 38000, margin: 0.4 },
  { name: "프로그래밍 입문서", category: "도서", price: 32000, margin: 0.18 },
];

/** 고객 시트 mock */
export const mockCustomers: RawCustomer[] = [
  { key: "C001", name: "김철수", grade: "VIP", joinDate: "2023-03-11" },
  { key: "C002", name: "이영희", grade: "일반", joinDate: "2024-06-02" },
  { key: "C003", name: "박민수", grade: "VIP", joinDate: "2022-11-20" },
  { key: "C004", name: "정수진", grade: "일반", joinDate: "2025-01-15" },
  { key: "C005", name: "최동훈", grade: "실버", joinDate: "2024-09-08" },
  { key: "C006", name: "한지은", grade: "실버", joinDate: "2023-07-30" },
  { key: "C007", name: "강호진", grade: "일반", joinDate: "2025-04-19" },
  { key: "C008", name: "윤서아", grade: "VIP", joinDate: "2022-05-05" },
];

/** "YYYY-MM-DD" 포맷 */
function fmt(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

/**
 * 거래내역 mock 생성 — 현재 날짜 기준 지난 달 1일 ~ 오늘.
 * 결정적(pseudo-random 아님) 생성이라 매 요청 동일 결과.
 * 일부 거래는 존재하지 않는 상품명을 써서 '미분류' 경로(D-07)를 재현합니다.
 */
export function getMockTransactions(ref: Date = new Date()): RawTransaction[] {
  const txns: RawTransaction[] = [];
  const start = new Date(ref.getFullYear(), ref.getMonth() - 1, 1); // 지난 달 1일
  const end = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate()); // 오늘
  let seq = 1;

  for (
    let d = new Date(start);
    d.getTime() <= end.getTime();
    d.setDate(d.getDate() + 1)
  ) {
    const dayIndex = Math.floor(
      (d.getTime() - start.getTime()) / 86_400_000
    );
    const count = 1 + (dayIndex % 4); // 하루 1~4건
    for (let i = 0; i < count; i++) {
      const seed = dayIndex * 7 + i * 13;
      const productIdx = seed % mockProducts.length;
      const customerIdx = (seed * 3 + i * 5) % mockCustomers.length;
      const quantity = 1 + ((seed + i) % 3);
      const product = mockProducts[productIdx];
      // 약 8%는 미등록 상품 → 조인 실패 → '미분류' (D-07 재현)
      const isUnmatched = seed % 13 === 0;
      const productName = isUnmatched ? "미등록상품" : product.name;
      const amount = isUnmatched ? 59000 * quantity : product.price * quantity;
      txns.push({
        id: `TX-${String(seq++).padStart(4, "0")}`,
        date: fmt(d),
        productName,
        customerKey: mockCustomers[customerIdx].key,
        amount,
        quantity,
      });
    }
  }
  return txns;
}
