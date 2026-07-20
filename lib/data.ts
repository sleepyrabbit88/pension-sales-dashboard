// 데이터 페칭 통합 레이어
// Google Sheets가 설정되면 실제 데이터, 아니면 mock 데이터를 반환합니다
import { unstable_cache } from "next/cache";
import type {
  DashboardData,
  KpiData,
  MonthlyRevenue,
  CategoryDistribution,
  RecentOrder,
  RawTransaction,
  RawProduct,
  RawCustomer,
  PeriodRange,
  SalesDashboardData,
} from "@/types/dashboard";
import { fetchSheetData, isGoogleSheetsConfigured } from "./sheets";
import {
  mockDashboardData,
  mockProducts,
  mockCustomers,
  getMockTransactions,
} from "./mock-data";
import {
  joinTransactions,
  aggregateSalesKpi,
  aggregateRevenueTrend,
  aggregateSalesPattern,
} from "./aggregate";
import { getPriorPeriod } from "./period";

// --- Google Sheets 데이터 파서 ---

/** KPI 시트 데이터를 파싱 (A열: 지표명, B열: 값) */
function parseKpiFromSheet(rows: string[][]): KpiData {
  // 첫 행은 헤더, 나머지 행에서 값 추출
  const dataRows = rows.slice(1);
  const getValue = (index: number) => Number(dataRows[index]?.[1] ?? 0);

  return {
    totalRevenue: getValue(0),
    orderCount: getValue(1),
    averageOrderValue: getValue(2),
    growthRate: getValue(3),
  };
}

/** 월별 매출 시트 데이터를 파싱 (A열: 월, B열: 매출) */
function parseMonthlyRevenueFromSheet(rows: string[][]): MonthlyRevenue[] {
  return rows.slice(1).map((row) => ({
    month: row[0] ?? "",
    revenue: Number(row[1] ?? 0),
  }));
}

/** 카테고리 시트 데이터를 파싱 (A열: 카테고리명, B열: 비율, C열: 색상코드) */
function parseCategoryFromSheet(rows: string[][]): CategoryDistribution[] {
  return rows.slice(1).map((row) => ({
    name: row[0] ?? "",
    value: Number(row[1] ?? 0),
    fill: row[2] ?? "var(--chart-1)",
  }));
}

/** 주문 시트 데이터를 파싱 (A~F열: 주문번호, 고객명, 상품, 금액, 상태, 날짜) */
function parseOrdersFromSheet(rows: string[][]): RecentOrder[] {
  return rows.slice(1).map((row) => ({
    id: row[0] ?? "",
    customerName: row[1] ?? "",
    product: row[2] ?? "",
    amount: Number(row[3] ?? 0),
    status: (row[4] as RecentOrder["status"]) ?? "처리중",
    date: row[5] ?? "",
  }));
}

// --- 통합 데이터 페칭 함수 ---

/**
 * 대시보드 전체 데이터를 가져옵니다.
 * Google Sheets 환경변수가 설정되면 실제 시트에서 데이터를 가져오고,
 * 설정되지 않았으면 mock 데이터를 반환합니다.
 *
 * 각 데이터 영역은 독립적으로 폴백 처리되어,
 * 하나의 시트가 실패해도 나머지는 정상 표시됩니다.
 */
export async function getDashboardData(): Promise<DashboardData> {
  // 환경변수 미설정 시 mock 데이터 즉시 반환
  if (!isGoogleSheetsConfigured()) {
    return mockDashboardData;
  }

  try {
    // 각 시트에서 데이터를 병렬로 가져오기 (성능 최적화)
    const [kpiRows, revenueRows, categoryRows, orderRows] = await Promise.all([
      fetchSheetData("KPI!A1:B5"),
      fetchSheetData("매출!A1:B13"),
      fetchSheetData("카테고리!A1:C6"),
      fetchSheetData("주문!A1:F11"),
    ]);

    return {
      kpi: kpiRows
        ? parseKpiFromSheet(kpiRows)
        : mockDashboardData.kpi,
      monthlyRevenue: revenueRows
        ? parseMonthlyRevenueFromSheet(revenueRows)
        : mockDashboardData.monthlyRevenue,
      categoryDistribution: categoryRows
        ? parseCategoryFromSheet(categoryRows)
        : mockDashboardData.categoryDistribution,
      recentOrders: orderRows
        ? parseOrdersFromSheet(orderRows)
        : mockDashboardData.recentOrders,
    };
  } catch (error) {
    console.error("Google Sheets 데이터 가져오기 실패, mock 데이터로 대체:", error);
    return mockDashboardData;
  }
}

// --- 매출 현황 (Phase 1): 원본 3시트 조인·집계 파이프라인 ---

// 시트 범위 기본값 (env 로 override 가능). 원본 3시트: 거래내역·상품·고객.
const RANGE_TRANSACTIONS = process.env.SHEET_RANGE_TRANSACTIONS ?? "거래내역!A:F";
const RANGE_PRODUCTS = process.env.SHEET_RANGE_PRODUCTS ?? "상품!A:D";
const RANGE_CUSTOMERS = process.env.SHEET_RANGE_CUSTOMERS ?? "고객!A:D";

const CACHE_REVALIDATE_SECONDS = 300; // 집계 원천 데이터 캐시 주기 (DATA-05)

interface RawSheets {
  transactions: string[][] | null;
  products: string[][] | null;
  customers: string[][] | null;
}

/** 원본 3시트를 병렬 페칭 (DATA-01) */
async function fetchRawSheets(): Promise<RawSheets> {
  const [transactions, products, customers] = await Promise.all([
    fetchSheetData(RANGE_TRANSACTIONS),
    fetchSheetData(RANGE_PRODUCTS),
    fetchSheetData(RANGE_CUSTOMERS),
  ]);
  return { transactions, products, customers };
}

// --- 원본 시트 파서 (헤더 1행 스킵) ---

/** 거래내역: A~F = 주문번호, 날짜, 상품명, 고객키, 금액, 수량 */
function parseTransactions(rows: string[][]): RawTransaction[] {
  return rows.slice(1).map((r) => ({
    id: r[0] ?? "",
    date: (r[1] ?? "").slice(0, 10), // YYYY-MM-DD (시각 있어도 날짜만)
    productName: r[2] ?? "",
    customerKey: r[3] ?? "",
    amount: Number(r[4] ?? 0),
    quantity: Number(r[5] ?? 1),
  }));
}

/** 상품: A~D = 상품명, 카테고리, 단가, 마진율 */
function parseProducts(rows: string[][]): RawProduct[] {
  return rows.slice(1).map((r) => ({
    name: r[0] ?? "",
    category: r[1] ?? "미분류",
    price: Number(r[2] ?? 0),
    margin: Number(r[3] ?? 0),
  }));
}

/** 고객: A~D = 고객키, 고객명, 등급, 가입일 */
function parseCustomers(rows: string[][]): RawCustomer[] {
  return rows.slice(1).map((r) => ({
    key: r[0] ?? "",
    name: r[1] ?? "",
    grade: r[2] ?? "일반",
    joinDate: (r[3] ?? "").slice(0, 10),
  }));
}

interface LoadedRawData {
  transactions: RawTransaction[];
  products: RawProduct[];
  customers: RawCustomer[];
  usedMockFallback: boolean;
}

/**
 * 원본 데이터 로드 — per-sheet mock 폴백 (DATA-04).
 * 개별 시트 실패가 전체 실패로 번지지 않고 해당 영역만 mock 으로 대체됩니다.
 */
async function loadRawData(): Promise<LoadedRawData> {
  if (!isGoogleSheetsConfigured()) {
    return {
      transactions: getMockTransactions(),
      products: mockProducts,
      customers: mockCustomers,
      usedMockFallback: true,
    };
  }

  try {
    const raw = await fetchRawSheets();
    let usedMockFallback = false;

    let transactions: RawTransaction[];
    if (raw.transactions) {
      transactions = parseTransactions(raw.transactions);
    } else {
      transactions = getMockTransactions();
      usedMockFallback = true;
    }

    let products: RawProduct[];
    if (raw.products) {
      products = parseProducts(raw.products);
    } else {
      products = mockProducts;
      usedMockFallback = true;
    }

    let customers: RawCustomer[];
    if (raw.customers) {
      customers = parseCustomers(raw.customers);
    } else {
      customers = mockCustomers;
      usedMockFallback = true;
    }

    return { transactions, products, customers, usedMockFallback };
  } catch (error) {
    console.error("원본 시트 페칭 실패, mock 데이터로 대체:", error);
    return {
      transactions: getMockTransactions(),
      products: mockProducts,
      customers: mockCustomers,
      usedMockFallback: true,
    };
  }
}

/**
 * 집계 원천(조인 전 원본) 데이터를 주기 캐시 (DATA-05).
 * 무거운 시트 페칭/파싱을 캐시하고, 기간별 재집계는 메모리에서 빠르게 수행합니다.
 */
const getCachedRawData = unstable_cache(loadRawData, ["sales-raw-data"], {
  revalidate: CACHE_REVALIDATE_SECONDS,
  tags: ["sales"],
});

/**
 * 매출 페이지 집계 결과를 반환합니다 (DATA-01~05, SALES-01~03).
 * period 를 KPI·추이·요일패턴에 일관 적용 (FILTER-02).
 */
export async function getSalesDashboardData(
  period: PeriodRange
): Promise<SalesDashboardData> {
  const { transactions, products, customers, usedMockFallback } =
    await getCachedRawData();

  const joined = joinTransactions(transactions, products, customers);
  const priorPeriod = getPriorPeriod(period);

  return {
    kpi: aggregateSalesKpi(joined, period, priorPeriod),
    trend: aggregateRevenueTrend(joined, period),
    dayOfWeekPattern: aggregateSalesPattern(joined, period),
    meta: {
      usedMockFallback,
      hasTimeData: false, // 거래내역 시트에 시각 컬럼 없음 (D-06 resolved)
    },
  };
}
