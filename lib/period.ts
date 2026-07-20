// 조회 기간 유틸리티
// 기본값(이번 달), 전기간(직전 동일 길이 구간), 프리셋(월/분기), URL 직렬화를 담당합니다.
import type { PeriodRange } from "@/types/dashboard";

/** Date → "YYYY-MM-DD" */
function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** "YYYY-MM-DD" → 해당 일 00:00 로컬 Date */
export function parseISODate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

/** 기간의 길이(일) */
function rangeDays(range: PeriodRange): number {
  const from = parseISODate(range.from);
  const to = parseISODate(range.to);
  return Math.round((to.getTime() - from.getTime()) / 86_400_000) + 1;
}

/** 이번 달 전체 범위 (D-01: 기본 조회 기간) */
export function getCurrentMonthRange(ref: Date = new Date()): PeriodRange {
  const from = new Date(ref.getFullYear(), ref.getMonth(), 1);
  const to = new Date(ref.getFullYear(), ref.getMonth() + 1, 0); // 다음 달 0일 = 이번 달 말일
  return {
    from: toISODate(from),
    to: toISODate(to),
    preset: "월",
    label: `${ref.getFullYear()}년 ${ref.getMonth() + 1}월`,
  };
}

/**
 * 전기간 = 선택 기간 바로 앞의 동일 길이 구간 (D-04).
 * 예: 7월(31일) 선택 → 그 직전 31일 구간.
 */
export function getPriorPeriod(range: PeriodRange): PeriodRange {
  const days = rangeDays(range);
  const from = parseISODate(range.from);
  const priorTo = new Date(from);
  priorTo.setDate(priorTo.getDate() - 1);
  const priorFrom = new Date(priorTo);
  priorFrom.setDate(priorFrom.getDate() - (days - 1));
  return { from: toISODate(priorFrom), to: toISODate(priorTo), preset: "custom" };
}

/** 프리셋(월/분기) → 기간 (FILTER-01, D-02) */
export function resolvePreset(
  preset: "월" | "분기",
  ref: Date = new Date()
): PeriodRange {
  if (preset === "월") return getCurrentMonthRange(ref);
  // 분기: ref가 속한 분기의 시작~끝
  const q = Math.floor(ref.getMonth() / 3); // 0~3
  const from = new Date(ref.getFullYear(), q * 3, 1);
  const to = new Date(ref.getFullYear(), q * 3 + 3, 0);
  return {
    from: toISODate(from),
    to: toISODate(to),
    preset: "분기",
    label: `${ref.getFullYear()}년 ${q + 1}분기`,
  };
}

/**
 * URL searchParams → PeriodRange (FILTER-02, D-03: 재사용 가능한 상태).
 * 잘못된/부분 파라미터는 이번 달로 안전 폴백.
 */
export function parsePeriodParams(
  params: Record<string, string | string[] | undefined>,
  ref: Date = new Date()
): PeriodRange {
  const get = (k: string) => {
    const v = params[k];
    return Array.isArray(v) ? v[0] : v;
  };
  const preset = get("preset");
  if (preset === "월") return resolvePreset("월", ref);
  if (preset === "분기") return resolvePreset("분기", ref);

  const from = get("from");
  const to = get("to");
  const isValid = (s?: string) => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s);
  if (isValid(from) && isValid(to) && from! <= to!) {
    return { from: from!, to: to!, preset: "custom" };
  }
  return getCurrentMonthRange(ref);
}

/** PeriodRange → URL searchParams 객체 */
export function toPeriodParams(range: PeriodRange): Record<string, string> {
  if (range.preset === "월" || range.preset === "분기") {
    return { preset: range.preset };
  }
  return { from: range.from, to: range.to };
}
