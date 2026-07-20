// 매출 KPI 카드 4개: 총매출·주문수·평균 객단가·전기간 대비 증감
// Server Component (인터랙션 없음)
import { TrendingUp, TrendingDown, ShoppingCart, Wallet, DollarSign } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { SalesKpi } from "@/types/dashboard";

interface SalesKpiCardsProps {
  data: SalesKpi;
}

/** 만원 단위 금액 포맷 */
function formatMan(amount: number): string {
  return `₩${Math.round(amount / 10000).toLocaleString()}만`;
}

export function SalesKpiCards({ data }: SalesKpiCardsProps) {
  const up = data.growthRate >= 0;

  const cards = [
    {
      title: "총 매출",
      value: formatMan(data.totalRevenue),
      icon: DollarSign,
      description: "선택 기간 합계",
    },
    {
      title: "주문 수",
      value: `${data.orderCount.toLocaleString()}건`,
      icon: ShoppingCart,
      description: "선택 기간 거래 건수",
    },
    {
      title: "평균 객단가",
      value: `₩${data.averageOrderValue.toLocaleString()}`,
      icon: Wallet,
      description: "주문당 평균 금액",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {card.title}
            </CardTitle>
            <card.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{card.value}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {card.description}
            </p>
          </CardContent>
        </Card>
      ))}

      {/* 전기간 대비 증감 (D-04: 직전 동일 길이 구간 대비) */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            전기간 대비
          </CardTitle>
          {up ? (
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          ) : (
            <TrendingDown className="h-4 w-4 text-rose-600" />
          )}
        </CardHeader>
        <CardContent>
          <p
            className={cn(
              "text-2xl font-bold",
              up ? "text-emerald-600" : "text-rose-600"
            )}
          >
            {up ? "+" : ""}
            {data.growthRate}%
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            직전 동일 기간 매출 대비
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
