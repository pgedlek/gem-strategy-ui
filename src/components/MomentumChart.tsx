import type { SeriesResponse } from "../api";
import { MultiLineChart, type ChartRow } from "./MultiLineChart";

interface Props {
  data: SeriesResponse;
}

function toRows(series: SeriesResponse["series"]): ChartRow[] {
  const byDate = new Map<string, ChartRow>();
  for (const [ticker, points] of Object.entries(series)) {
    for (const point of points) {
      const row = byDate.get(point.date) ?? { date: point.date };
      row[ticker] = point.momentum_pct;
      byDate.set(point.date, row);
    }
  }
  return Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
}

export function MomentumChart({ data }: Props) {
  const rows = toRows(data.series);
  const tickers = Object.keys(data.series);
  return (
    <MultiLineChart
      rows={rows}
      tickers={tickers}
      title={`12-month momentum, last ${data.months} months`}
    />
  );
}
