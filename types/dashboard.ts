export type PeriodType = "month" | "quarter" | "custom";

export interface PeriodParam {
  type: PeriodType;
  startDate?: string; // YYYY-MM-DD
  endDate?: string;   // YYYY-MM-DD
}

export interface SalesKpi {
  totalRevenue: number;
  orderCount: number;
  averageOrderValue: number;
  growthRate: number;
}

export interface MonthlyRevenue {
  month: string;
  revenue: number;
}

export interface CategoryDistribution {
  name: string;
  value: number;
  fill?: string;
}

// 🏨 새롭게 추가된 객실별 가동률 타입
export interface RoomOccupancy {
  roomName: string;   // 객실명 (예: 독채A, 독채B 등)
  occupancyRate: number; // 가동률 (%)
  bookedNights: number;  // 실제 예약된 박수
}

export interface Transaction {
  id: string;
  date: string;       // 체크인 날짜 (숙박일 기준) YYYY-MM-DD
  checkOut: string;   // 체크아웃 날짜 YYYY-MM-DD
  room: string;       // 객실명 (301호 등)
  amount: number;     // 예약금액
  channel: string;    // 예약채널 (에어비앤비/전화예약)
}

export interface WeekdayOccupancy {
  day: string;           // 요일 (월~일)
  occupancyRate: number; // 해당 요일 평균 점유율 (%)
  isWeekend: boolean;    // 주말(토·일) 여부
}

export interface DashboardData {
  kpi: SalesKpi;
  monthlyRevenue: MonthlyRevenue[];
  roomOccupancy: RoomOccupancy[];
  roomRevenue: CategoryDistribution[]; // 객실별 매출 비중 (name=객실, value=매출)
  weekdayOccupancy: WeekdayOccupancy[]; // 요일별 평균 점유율
  categoryDistribution?: CategoryDistribution[]; // 옛 대시보드 호환용(선택)
  period: PeriodParam;
}