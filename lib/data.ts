import { mockTransactions } from "@/lib/mock-data";
import type {
  DashboardData,
  PeriodParam,
  RoomOccupancy,
  MonthlyRevenue,
  CategoryDistribution,
  WeekdayOccupancy,
  Transaction,
} from "@/types/dashboard";

// 객실별 고정 색상 (Recharts SVG는 CSS 변수 미지원 → oklch 리터럴 직접 사용)
const ROOM_COLORS: Record<string, string> = {
  "301호": "oklch(0.55 0.16 264)", // 인디고
  "302호": "oklch(0.62 0.13 200)", // 틸
  "303호": "oklch(0.70 0.15 85)",  // 골드
  "305호": "oklch(0.62 0.20 25)",  // 코럴
};

// YYYY-MM-DD 문자열을 로컬 자정 Date로 변환 (타임존 밀림 방지)
function toDate(s: string): Date {
  return new Date(`${s}T00:00:00`);
}

// 두 날짜 사이 박수(night) 계산 — 음수면 0
function nightsBetween(start: string, end: string): number {
  const ms = toDate(end).getTime() - toDate(start).getTime();
  return Math.max(0, Math.round(ms / 86_400_000));
}

/**
 * yaho_clean 실제 예약 데이터(123건)를 체크인(숙박일) 기준으로 집계해
 * 매출 대시보드 데이터를 생성한다.
 * - period.startDate ~ endDate 가 있으면 해당 기간의 체크인 예약만 집계
 * - 없으면 전체 기간
 */
export async function getSalesDashboardData(period?: PeriodParam): Promise<DashboardData> {
  const all = mockTransactions;

  const startDate = period?.startDate;
  const endDate = period?.endDate;

  // 1. 기간 필터 (체크인 날짜 기준). 기간 미지정 시 전체.
  const inRange = (t: Transaction) => {
    if (startDate && t.date < startDate) return false;
    if (endDate && t.date > endDate) return false;
    return true;
  };
  const transactions = all.filter(inRange);

  // 2. KPI 실시간 집계
  const totalRevenue = transactions.reduce((sum, t) => sum + t.amount, 0);
  const orderCount = transactions.length;
  const averageOrderValue = orderCount > 0 ? Math.round(totalRevenue / orderCount) : 0;

  // 3. 월별 매출 (체크인 월 기준) — 데이터에 존재하는 월만 동적 생성
  //    6~7월 성수기가 분석 대상. 5/31 체크인 1건은 경계 예약이라 월별 추이에서는 제외.
  const monthlyMap: Record<number, number> = {};
  transactions.forEach((t) => {
    const monthNum = toDate(t.date).getMonth() + 1;
    if (monthNum < 6) return; // 6월 이전(경계 예약) 제외
    monthlyMap[monthNum] = (monthlyMap[monthNum] || 0) + t.amount;
  });
  const monthlyRevenue: MonthlyRevenue[] = Object.keys(monthlyMap)
    .map(Number)
    .sort((a, b) => a - b)
    .map((m) => ({ month: `${m}월`, revenue: monthlyMap[m] }));

  // 4. 전월 대비 성장률 (월별 데이터가 2개 이상일 때 최근 2개월 비교)
  let growthRate = 0;
  if (monthlyRevenue.length >= 2) {
    const prev = monthlyRevenue[monthlyRevenue.length - 2].revenue;
    const curr = monthlyRevenue[monthlyRevenue.length - 1].revenue;
    if (prev > 0) growthRate = Math.round(((curr - prev) / prev) * 1000) / 10;
  }

  // 5. 객실별 가동률
  //   가동률 = (기간 내 실제 예약된 박수) / (기간의 총 운영 가능 박수) × 100
  //   기간 미지정 시 창(window)은 전체 데이터의 최소 체크인 ~ 최대 체크아웃
  const windowStart = startDate ?? all.reduce((min, t) => (t.date < min ? t.date : min), all[0].date);
  const windowEnd = endDate ?? all.reduce((max, t) => (t.checkOut > max ? t.checkOut : max), all[0].checkOut);
  const availableNights = Math.max(1, nightsBetween(windowStart, windowEnd));

  const rooms = ["301호", "302호", "303호", "305호"];
  const bookedMap: Record<string, number> = Object.fromEntries(rooms.map((r) => [r, 0]));

  // 창과 겹치는 박수만 계산 (경계를 걸친 숙박도 겹친 만큼만 반영)
  all.forEach((t) => {
    if (bookedMap[t.room] === undefined) return;
    const overlapStart = t.date > windowStart ? t.date : windowStart;
    const overlapEnd = t.checkOut < windowEnd ? t.checkOut : windowEnd;
    bookedMap[t.room] += nightsBetween(overlapStart, overlapEnd);
  });

  const roomOccupancy: RoomOccupancy[] = rooms.map((roomName) => {
    const bookedNights = bookedMap[roomName];
    const rate = Math.min(Math.round((bookedNights / availableNights) * 100), 100);
    return { roomName, occupancyRate: rate, bookedNights };
  });

  // 6. 객실별 매출 비중 (기간 내 체크인 예약 기준)
  const revenueMap: Record<string, number> = Object.fromEntries(rooms.map((r) => [r, 0]));
  transactions.forEach((t) => {
    if (revenueMap[t.room] !== undefined) revenueMap[t.room] += t.amount;
  });
  const roomRevenue: CategoryDistribution[] = rooms.map((roomName) => ({
    name: roomName,
    value: revenueMap[roomName],
    fill: ROOM_COLORS[roomName],
  }));

  // 7. 요일별 평균 점유율
  //    점유율 = (해당 요일에 실제 투숙한 객실-박수) / (해당 요일의 총 운영 객실-박수)
  const WEEKDAY = ["일", "월", "화", "수", "목", "금", "토"];
  const bookedByDow = [0, 0, 0, 0, 0, 0, 0];
  const availByDow = [0, 0, 0, 0, 0, 0, 0];
  const wStart = toDate(windowStart);
  const wEnd = toDate(windowEnd);

  // 창(window)의 각 밤마다 객실 수만큼 운영 가능 박수 누적
  for (let d = new Date(wStart); d < wEnd; d.setDate(d.getDate() + 1)) {
    availByDow[d.getDay()] += rooms.length;
  }
  // 예약별로 투숙한 밤을 요일에 누적 (창과 겹치는 밤만)
  all.forEach((t) => {
    if (bookedMap[t.room] === undefined) return;
    const cin = toDate(t.date);
    const cout = toDate(t.checkOut);
    for (let d = new Date(cin); d < cout; d.setDate(d.getDate() + 1)) {
      if (d < wStart || d >= wEnd) continue;
      bookedByDow[d.getDay()] += 1;
    }
  });

  const weekdayOccupancy: WeekdayOccupancy[] = [1, 2, 3, 4, 5, 6, 0].map((dow) => ({
    day: WEEKDAY[dow],
    occupancyRate: availByDow[dow]
      ? Math.min(Math.round((bookedByDow[dow] / availByDow[dow]) * 100), 100)
      : 0,
    isWeekend: dow === 0 || dow === 6,
  }));

  return {
    kpi: { totalRevenue, orderCount, averageOrderValue, growthRate },
    monthlyRevenue,
    roomOccupancy,
    roomRevenue,
    weekdayOccupancy,
    period: period || { type: "custom" },
  };
}

export async function getTransactions() {
  return mockTransactions;
}
