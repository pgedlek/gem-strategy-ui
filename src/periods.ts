import type { PerformancePeriod, PerformanceResponse } from "./api";

const MONTHS_BACK: Partial<Record<PerformancePeriod, number>> = {
  "1mo": 1,
  "3mo": 3,
  "6mo": 6,
  "1y": 12,
  "3y": 36,
  "5y": 60,
  "10y": 120,
};

/** Periods that reach further back than the 1Y data loaded first. */
export function needsFullHistory(period: PerformancePeriod): boolean {
  return period === "max" || (MONTHS_BACK[period] ?? 0) > 12;
}

function isoDate(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** First date (YYYY-MM-DD) in the period; mirrors the backend's fetch_price_history. */
export function periodStart(period: PerformancePeriod, today: Date): string {
  if (period === "max") return "";
  if (period === "ytd") return isoDate(today.getFullYear(), 0, 1);
  const first = new Date(today.getFullYear(), today.getMonth() - MONTHS_BACK[period]!, 1);
  const lastDay = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  // Clamp to the month's length, e.g. one month before 31 March is 28 February.
  return isoDate(first.getFullYear(), first.getMonth(), Math.min(today.getDate(), lastDay));
}

/**
 * Cut a longer price history down to one period, without another request.
 * Periods count back from when the data was generated, so a saved response
 * from an earlier visit still gives full-length periods.
 */
export function slicePeriod(
  data: PerformanceResponse,
  period: PerformancePeriod,
): PerformanceResponse {
  // The API sends UTC timestamps without a timezone suffix.
  const start = periodStart(period, new Date(data.generated_at.replace(/Z?$/, "Z")));
  const series = Object.fromEntries(
    Object.entries(data.series).map(([ticker, points]) => [
      ticker,
      points.filter((p) => p.date >= start),
    ]),
  );
  return { ...data, period, series };
}
