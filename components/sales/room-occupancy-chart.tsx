"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import type { RoomOccupancy } from "@/types/dashboard";

interface RoomOccupancyChartProps {
  data?: RoomOccupancy[];
}

export function RoomOccupancyChart({ data = [] }: RoomOccupancyChartProps) {
  const chartData = data || [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-medium">객실별 평균 가동률 (Occupancy Rate)</CardTitle>
        <CardDescription className="text-xs text-muted-foreground">
          실제 숙박일 기준 객실 점유 비율
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          {chartData.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              가동률 데이터가 없습니다
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={chartData}
                margin={{ top: 10, right: 30, left: 40, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} unit="%" fontSize={12} />
                <YAxis dataKey="roomName" type="category" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  formatter={(value) => [`${Number(value)}%`, "평균 가동률"]}
                  labelFormatter={(label) => `객실: ${label}`}
                />
                <Bar dataKey="occupancyRate" fill="oklch(0.62 0.13 200)" radius={[0, 4, 4, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  );
}