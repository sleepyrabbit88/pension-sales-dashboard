// 매출 현황 페이지 (Server Component)
// 원본 거래를 조인·집계한 실제 지표를 기간 필터로 조회합니다.
import { Info } from "lucide-react";
import { getSalesDashboardData } from "@/lib/data";
import { parsePeriodParams } from "@/lib/period";
import { SalesKpiCards } from "@/components/sales/sales-kpi-cards";
import { PeriodFilter } from "@/components/sales/period-filter";
import { RevenueTrendChart } from "@/components/sales/revenue-trend-chart";
import { DayOfWeekChart } from "@/components/sales/day-of-week-chart";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default async function SalesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const period = parsePeriodParams(sp);
  const data = await getSalesDashboardData(period);

  return (
    <div className="space-y-6">
      {/* 기간 필터 (FILTER-01, FILTER-02) */}
      <div className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">매출 현황</h2>
        <PeriodFilter current={period} />
      </div>

      {/* mock 폴백 안내 배너 (DATA-04) */}
      {data.meta.usedMockFallback && (
        <Alert>
          <Info className="h-4 w-4" />
          <AlertTitle>예시 데이터 표시 중</AlertTitle>
          <AlertDescription>
            일부 데이터는 예시(mock) 데이터입니다. Google Sheets 연결을 설정하면
            실제 거래 데이터로 표시됩니다.
          </AlertDescription>
        </Alert>
      )}

      {/* KPI 카드 (SALES-01) */}
      <SalesKpiCards data={data.kpi} />

      {/* 차트 영역: 시계열 추이 + 요일별 패턴 */}
      <div className="grid gap-6 lg:grid-cols-2">
        <RevenueTrendChart data={data.trend} />
        <DayOfWeekChart data={data.dayOfWeekPattern} />
      </div>
    </div>
  );
}
