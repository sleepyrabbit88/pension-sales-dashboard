"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from "recharts";
import type { CategoryDistribution } from "@/types/dashboard";

interface RoomRevenueChartProps {
  data?: CategoryDistribution[];
}

export function RoomRevenueChart({ data = [] }: RoomRevenueChartProps) {
  const chartData = (data || []).filter((d) => d.value > 0);
  const total = chartData.reduce((sum, d) => sum + d.value, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-medium">객실별 매출 비중</CardTitle>
        <CardDescription className="text-xs text-muted-foreground">
          선택 기간 내 객실별 예약 매출 합계
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          {total === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              선택한 기간에 매출 데이터가 없습니다
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={4}
                  dataKey="value"
                  nameKey="name"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill || "oklch(0.55 0.16 264)"} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [
                    `₩${Number(value).toLocaleString()} (${Math.round((Number(value) / total) * 100)}%)`,
                    "매출",
                  ]}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
