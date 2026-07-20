"use client";

// 요일별 매출 패턴 막대 차트 (SALES-03)
// 거래내역 시트에 시각 컬럼이 없어 요일 단일 축으로 확정 (D-06 resolved)
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DayOfWeekBar } from "@/types/dashboard";

interface DayOfWeekChartProps {
  data: DayOfWeekBar[];
}

export function DayOfWeekChart({ data }: DayOfWeekChartProps) {
  const empty = data.every((d) => d.orderCount === 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>요일별 매출 패턴</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          {empty ? (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              선택한 기간에 매출 데이터가 없습니다
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis
                  dataKey="label"
                  className="text-xs"
                  tick={{ fill: "var(--color-muted-foreground)" }}
                />
                <YAxis
                  className="text-xs"
                  tick={{ fill: "var(--color-muted-foreground)" }}
                  tickFormatter={(value) => `${Math.round(value / 10000)}만`}
                />
                <Tooltip
                  formatter={(value) => [
                    `₩${Number(value).toLocaleString()}`,
                    "매출",
                  ]}
                  contentStyle={{
                    backgroundColor: "var(--color-card)",
                    border: "1px solid var(--color-border)",
                    borderRadius: "8px",
                  }}
                />
                <Bar
                  dataKey="revenue"
                  fill="var(--color-chart-1)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
