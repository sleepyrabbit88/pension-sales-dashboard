"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Calendar as CalendarIcon, X } from "lucide-react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import type { DateRange } from "react-day-picker";
import type { PeriodParam } from "@/types/dashboard";

interface PeriodFilterProps {
  current?: PeriodParam;
}

// Date → "YYYY-MM-DD" (로컬 기준, 타임존 밀림 방지)
function toISO(d: Date): string {
  return format(d, "yyyy-MM-dd");
}

export function PeriodFilter({ current }: PeriodFilterProps) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);

  // 현재 URL 파라미터를 달력 초기 선택값으로 반영
  const [range, setRange] = useState<DateRange | undefined>(
    current?.startDate
      ? {
          from: new Date(`${current.startDate}T00:00:00`),
          to: current.endDate ? new Date(`${current.endDate}T00:00:00`) : undefined,
        }
      : undefined
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  // Hydration mismatch 방지: 마운트 전에는 기본 버튼만
  if (!mounted) {
    return (
      <Button variant="outline" className="gap-2">
        <CalendarIcon className="h-4 w-4" />
        <span>기간 선택...</span>
      </Button>
    );
  }

  const applyRange = (r: DateRange | undefined) => {
    setRange(r);
    // 시작·종료 모두 선택됐을 때만 URL 갱신
    if (r?.from && r?.to) {
      router.push(`/sales?type=custom&startDate=${toISO(r.from)}&endDate=${toISO(r.to)}`);
      setOpen(false);
    }
  };

  const reset = () => {
    setRange(undefined);
    router.push("/sales");
  };

  const hasRange = current?.startDate && current?.endDate;

  return (
    <div className="flex items-center gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" className="gap-2">
            <CalendarIcon className="h-4 w-4" />
            <span>
              {hasRange
                ? `${current!.startDate} ~ ${current!.endDate}`
                : "전체 기간"}
            </span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="end">
          <Calendar
            mode="range"
            locale={ko}
            selected={range}
            onSelect={applyRange}
            numberOfMonths={2}
            defaultMonth={range?.from ?? new Date("2026-06-01T00:00:00")}
            autoFocus
          />
        </PopoverContent>
      </Popover>
      {hasRange && (
        <Button variant="ghost" size="icon" onClick={reset} aria-label="기간 초기화">
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
