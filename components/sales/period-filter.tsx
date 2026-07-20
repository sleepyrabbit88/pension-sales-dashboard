"use client";

// 기간 필터: 프리셋(월/분기) 토글 + 날짜범위 피커 (FILTER-01, D-02)
// 상태는 URL searchParams 로 관리 → 서버 재집계 트리거, 새로고침/공유 안전 (D-03)
import { useRouter, usePathname } from "next/navigation";
import { useState } from "react";
import { CalendarDays } from "lucide-react";
import type { DateRange } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { PeriodRange } from "@/types/dashboard";
import { parseISODate } from "@/lib/period";

interface PeriodFilterProps {
  current: PeriodRange;
}

function fmt(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

export function PeriodFilter({ current }: PeriodFilterProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [range, setRange] = useState<DateRange | undefined>(
    current.preset === "custom"
      ? { from: parseISODate(current.from), to: parseISODate(current.to) }
      : undefined
  );

  const applyPreset = (preset: string) => {
    if (!preset) return;
    router.push(`${pathname}?preset=${encodeURIComponent(preset)}`);
  };

  const applyRange = (r: DateRange | undefined) => {
    setRange(r);
    if (r?.from && r?.to) {
      router.push(`${pathname}?from=${fmt(r.from)}&to=${fmt(r.to)}`);
      setOpen(false);
    }
  };

  const presetValue =
    current.preset === "월" || current.preset === "분기" ? current.preset : "";

  return (
    <div className="flex flex-wrap items-center gap-3">
      <ToggleGroup
        type="single"
        value={presetValue}
        onValueChange={applyPreset}
        variant="outline"
      >
        <ToggleGroupItem value="월" aria-label="이번 달">
          월
        </ToggleGroupItem>
        <ToggleGroupItem value="분기" aria-label="이번 분기">
          분기
        </ToggleGroupItem>
      </ToggleGroup>

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" className="gap-2">
            <CalendarDays className="h-4 w-4" />
            {current.preset === "custom"
              ? `${current.from} ~ ${current.to}`
              : "날짜 범위 선택"}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="range"
            selected={range}
            onSelect={applyRange}
            numberOfMonths={2}
            autoFocus
          />
        </PopoverContent>
      </Popover>

      {current.label && (
        <span className="text-sm text-muted-foreground">{current.label}</span>
      )}
    </div>
  );
}
