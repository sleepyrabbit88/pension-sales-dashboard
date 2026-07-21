"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ResponsiveContainer, BarChart, Bar, Cell, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import type { WeekdayOccupancy } from "@/types/dashboard";

interface WeekdayOccupancyChartProps {
  data?: WeekdayOccupancy[];
}

const WEEKDAY_COLOR = "oklch(0.62 0.13 200)"; // 평일 - 틸
const WEEKEND_COLOR = "oklch(0.62 0.20 25)"; // 주말 - 코럴

export function WeekdayOccupancyChart({ data = [] }: WeekdayOccupancyChartProps) {
  const chartData = data || [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-medium">요일별 평균 점유율</CardTitle>
        <CardDescription className="text-xs text-muted-foreground">
          주말(토·일)은 코럴색으로 표시
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          {chartData.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              점유율 데이터가 없습니다
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis
                  domain={[0, 100]}
                  unit="%"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  formatter={(value) => [`${Number(value)}%`, "평균 점유율"]}
                  labelFormatter={(label) => `${label}요일`}
                />
                <Bar dataKey="occupancyRate" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.isWeekend ? WEEKEND_COLOR : WEEKDAY_COLOR}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
