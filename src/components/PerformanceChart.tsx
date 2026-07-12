import type { PerformanceResponse } from "../api";
import { MultiLineChart, type ChartRow } from "./MultiLineChart";

interface Props {
  data: PerformanceResponse;
}

const PERIOD_LABELS: Record<PerformanceResponse["period"], string> = {
  ytd: "year to date",
  "1mo": "past month",
  "3mo": "past 3 months",
  "6mo": "past 6 months",
  "1y": "past year",
  "3y": "past 3 years",
  "5y": "past 5 years",
  "10y": "past 10 years",
  max: "full history",
};

// Normalize each ticker's raw prices to a cumulative % return from its own
// first point in the window, so every line starts at 0% regardless of period.
function toReturnRows(series: PerformanceResponse["series"]): ChartRow[] {
  const byDate = new Map<string, ChartRow>();
  for (const [ticker, points] of Object.entries(series)) {
    if (!points.length) continue;
    const base = points[0].price;
    for (const point of points) {
      const row = byDate.get(point.date) ?? { date: point.date };
      row[ticker] = (point.price / base - 1) * 100;
      byDate.set(point.date, row);
    }
  }
  return Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
}

export function PerformanceChart({ data }: Props) {
  const rows = toReturnRows(data.series);
  const tickers = Object.keys(data.series);
  return (
    <MultiLineChart
      rows={rows}
      tickers={tickers}
      title={`Cumulative return, ${PERIOD_LABELS[data.period]}`}
    />
  );
}
