"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import type { MonthlyRevenue } from "@/types/dashboard";

interface RevenueTrendChartProps {
  data?: MonthlyRevenue[];
}

export function RevenueTrendChart({ data = [] }: RevenueTrendChartProps) {
  // data가 undefined나 null이어도 안전하게 빈 배열 처리
  const chartData = data || [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-medium">월별 매출 추이</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          {chartData.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              선택한 기간에 매출 데이터가 없습니다
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `₩${(value / 10000).toLocaleString()}만`}
                />
                <Tooltip
                  formatter={(value) => [`₩${Number(value).toLocaleString()}`, "매출액"]}
                  labelFormatter={(label) => `월: ${label}`}
                />
                <Bar dataKey="revenue" fill="oklch(0.55 0.16 264)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  );
}