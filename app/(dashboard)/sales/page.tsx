import { getSalesDashboardData } from "@/lib/data";
import { SalesKpiCards } from "@/components/sales/sales-kpi-cards";
import { RevenueTrendChart } from "@/components/sales/revenue-trend-chart";
import { RoomOccupancyChart } from "@/components/sales/room-occupancy-chart";
import { RoomRevenueChart } from "@/components/sales/room-revenue-chart";
import { WeekdayOccupancyChart } from "@/components/sales/weekday-occupancy-chart";
import { PeriodFilter } from "@/components/sales/period-filter";

interface SalesPageProps {
  searchParams: Promise<{
    startDate?: string;
    endDate?: string;
    type?: string;
  }>;
}

export default async function SalesPage({ searchParams }: SalesPageProps) {
  const params = await searchParams;
  const period = {
    type: (params.type as any) || "month",
    startDate: params.startDate,
    endDate: params.endDate,
  };

  const data = await getSalesDashboardData(period);

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">발로바쉬 펜션 매출 대시보드</h2>
          <p className="text-xs text-muted-foreground mt-1">
            * 본 대시보드는 결제일이 아닌 <b>실제 숙박일(투숙일) 기준</b>으로 정제된 데이터입니다.
          </p>
        </div>
        <PeriodFilter current={data.period} />
      </div>

      {/* KPI Cards */}
      <SalesKpiCards data={data.kpi} />

      {/* Charts Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        <RevenueTrendChart data={data.monthlyRevenue} />
        <RoomOccupancyChart data={data.roomOccupancy} />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <RoomRevenueChart data={data.roomRevenue} />
        <WeekdayOccupancyChart data={data.weekdayOccupancy} />
      </div>
    </div>
  );
}