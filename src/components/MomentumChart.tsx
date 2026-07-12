import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { SeriesResponse } from "../api";
import { ink, seriesColor, usePrefersDark } from "../theme";

interface Props {
  data: SeriesResponse;
}

type Row = { date: string } & Record<string, number | string>;

function toRows(series: SeriesResponse["series"]): Row[] {
  const byDate = new Map<string, Row>();
  for (const [ticker, points] of Object.entries(series)) {
    for (const point of points) {
      const row = byDate.get(point.date) ?? { date: point.date };
      row[ticker] = point.momentum_pct;
      byDate.set(point.date, row);
    }
  }
  return Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
}

function EndLabel(props: {
  x?: number | string;
  y?: number | string;
  index?: number;
  total: number;
  ticker: string;
  textColor: string;
}) {
  const { x, y, index, total, ticker, textColor } = props;
  if (x === undefined || y === undefined || index !== total - 1) return null;
  return (
    <text x={Number(x) + 6} y={Number(y)} dy={4} fontSize={11} fontWeight={600} fill={textColor}>
      {ticker}
    </text>
  );
}

function CustomTooltip({
  active,
  payload,
  label,
  dark,
}: {
  active?: boolean;
  payload?: { dataKey?: string; value?: number; color?: string }[];
  label?: string;
  dark: boolean;
}) {
  if (!active || !payload?.length) return null;
  const sorted = [...payload].sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
  return (
    <div
      className="rounded-lg border p-3 text-sm shadow-lg"
      style={{
        backgroundColor: dark ? "#1a1a19" : "#fcfcfb",
        borderColor: ink("gridline", dark),
      }}
    >
      <div className="mb-1.5 font-medium" style={{ color: ink("secondary", dark) }}>
        {label}
      </div>
      {sorted.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4 py-0.5">
          <span className="flex items-center gap-1.5" style={{ color: ink("secondary", dark) }}>
            <span
              className="inline-block h-0.5 w-3 rounded"
              style={{ backgroundColor: entry.color }}
              aria-hidden
            />
            {entry.dataKey}
          </span>
          <span className="font-semibold tabular-nums" style={{ color: ink("primary", dark) }}>
            {(entry.value ?? 0) >= 0 ? "+" : ""}
            {(entry.value ?? 0).toFixed(2)}%
          </span>
        </div>
      ))}
    </div>
  );
}

export function MomentumChart({ data }: Props) {
  const dark = usePrefersDark();
  const rows = toRows(data.series);
  const tickers = Object.keys(data.series);
  const gridColor = ink("gridline", dark);
  const mutedColor = ink("muted", dark);

  // When two series end close together, their direct end-labels collide.
  // Rather than stack overlapping text, drop labels for the colliding
  // group and rely on the legend + tooltip instead (dataviz guidance).
  const collidingTickers = (() => {
    const lastRow = rows[rows.length - 1];
    if (!lastRow) return new Set<string>();
    const lastValues = tickers
      .map((t) => ({ t, v: Number(lastRow[t]) }))
      .filter((e) => !Number.isNaN(e.v));
    const allValues = rows.flatMap((r) =>
      tickers.map((t) => Number(r[t])).filter((v) => !Number.isNaN(v)),
    );
    const yRange = Math.max(...allValues) - Math.min(...allValues) || 1;
    const threshold = yRange * 0.06;
    const colliding = new Set<string>();
    for (let i = 0; i < lastValues.length; i++) {
      for (let j = i + 1; j < lastValues.length; j++) {
        if (Math.abs(lastValues[i].v - lastValues[j].v) < threshold) {
          colliding.add(lastValues[i].t);
          colliding.add(lastValues[j].t);
        }
      }
    }
    return colliding;
  })();

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="text-sm font-medium" style={{ color: ink("primary", dark) }}>
          12-month momentum, last {data.months} months
        </h2>
      </div>
      <ResponsiveContainer width="100%" height={320}>
        <LineChart data={rows} margin={{ top: 8, right: 44, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={gridColor} vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fill: mutedColor, fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: gridColor }}
            minTickGap={24}
          />
          <YAxis
            tick={{ fill: mutedColor, fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            unit="%"
            width={48}
          />
          <ReferenceLine y={0} stroke={ink("gridline", dark)} strokeWidth={1} />
          <Tooltip content={<CustomTooltip dark={dark} />} />
          <Legend
            formatter={(value) => (
              <span style={{ color: ink("secondary", dark), fontSize: 12 }}>{value}</span>
            )}
            iconType="plainline"
          />
          {tickers.map((ticker) => {
            const color = seriesColor(ticker, dark);
            return (
              <Line
                key={ticker}
                type="monotone"
                dataKey={ticker}
                name={ticker}
                stroke={color}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, strokeWidth: 2, stroke: dark ? "#1a1a19" : "#fcfcfb" }}
                isAnimationActive={false}
                label={
                  collidingTickers.has(ticker)
                    ? undefined
                    : (props: { x?: number | string; y?: number | string; index?: number }) => (
                        <EndLabel
                          {...props}
                          total={rows.length}
                          ticker={ticker}
                          textColor={ink("secondary", dark)}
                        />
                      )
                }
              />
            );
          })}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
