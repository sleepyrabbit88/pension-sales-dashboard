// 원본 거래 데이터 조인·집계 로직 (순수 함수)
// 시트를 사람이 열어 계산하지 않도록, 앱 내부에서 매출 지표를 집계합니다.
import type {
  RawTransaction,
  RawProduct,
  RawCustomer,
  JoinedTransaction,
  SalesKpi,
  PeriodRange,
  RevenueTrendPoint,
  DayOfWeekBar,
} from "@/types/dashboard";
import { parseISODate } from "./period";

const DOW_LABELS = ["일", "월", "화", "수", "목", "금", "토"];

/**
 * 거래를 상품명 키로 상품, 고객 키로 고객에 조인 (DATA-02).
 * 미매칭이어도 거래는 유지하고 categoryLabel="미분류" 로 표기 (D-07 — 매출 누락 방지).
 */
export function joinTransactions(
  txns: RawTransaction[],
  products: RawProduct[],
  customers: RawCustomer[]
): JoinedTransaction[] {
  const productMap = new Map(products.map((p) => [p.name, p]));
  const customerMap = new Map(customers.map((c) => [c.key, c]));

  return txns.map((t) => {
    const product = productMap.get(t.productName) ?? null;
    const customer = customerMap.get(t.customerKey) ?? null;
    return {
      ...t,
      product,
      customer,
      categoryLabel: product?.category ?? "미분류",
    };
  });
}

/** 기간 내 거래만 필터 (양끝 포함) */
function inPeriod(t: JoinedTransaction, period: PeriodRange): boolean {
  return t.date >= period.from && t.date <= period.to;
}

/**
 * 총매출·주문수·평균 객단가·전기간 대비 증감 집계 (SALES-01, DATA-03).
 */
export function aggregateSalesKpi(
  joined: JoinedTransaction[],
  period: PeriodRange,
  priorPeriod: PeriodRange
): SalesKpi {
  const current = joined.filter((t) => inPeriod(t, period));
  const prior = joined.filter((t) => inPeriod(t, priorPeriod));

  const totalRevenue = current.reduce((sum, t) => sum + t.amount, 0);
  const orderCount = current.length;
  const averageOrderValue = orderCount > 0 ? Math.round(totalRevenue / orderCount) : 0;

  const priorRevenue = prior.reduce((sum, t) => sum + t.amount, 0);
  const growthRate =
    priorRevenue > 0
      ? Math.round(((totalRevenue - priorRevenue) / priorRevenue) * 1000) / 10
      : 0;

  return { totalRevenue, orderCount, averageOrderValue, growthRate };
}

/**
 * 매출 시계열 추이 (SALES-02).
 * 기간이 92일 이하면 일별, 초과하면 월별로 자동 집계.
 */
export function aggregateRevenueTrend(
  joined: JoinedTransaction[],
  period: PeriodRange
): RevenueTrendPoint[] {
  const current = joined.filter((t) => inPeriod(t, period));
  const from = parseISODate(period.from);
  const to = parseISODate(period.to);
  const spanDays = Math.round((to.getTime() - from.getTime()) / 86_400_000) + 1;
  const daily = spanDays <= 92;

  const buckets = new Map<string, number>();
  for (const t of current) {
    const d = parseISODate(t.date);
    const key = daily
      ? t.date // YYYY-MM-DD
      : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    buckets.set(key, (buckets.get(key) ?? 0) + t.amount);
  }

  return Array.from(buckets.entries())
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([key, revenue]) => {
      const d = parseISODate(daily ? key : `${key}-01`);
      const label = daily
        ? `${d.getMonth() + 1}/${d.getDate()}`
        : `${d.getMonth() + 1}월`;
      return { key, label, revenue };
    });
}

/**
 * 요일별 매출 패턴 (SALES-03).
 * 거래내역 시트에 시각 컬럼이 없어 요일 단일 축으로 집계 (D-06 resolved).
 */
export function aggregateSalesPattern(
  joined: JoinedTransaction[],
  period: PeriodRange
): DayOfWeekBar[] {
  const current = joined.filter((t) => inPeriod(t, period));
  const bars: DayOfWeekBar[] = DOW_LABELS.map((label, dayOfWeek) => ({
    dayOfWeek,
    label,
    revenue: 0,
    orderCount: 0,
  }));

  for (const t of current) {
    const dow = parseISODate(t.date).getDay(); // 0=일 ~ 6=토
    bars[dow].revenue += t.amount;
    bars[dow].orderCount += 1;
  }
  return bars;
}
