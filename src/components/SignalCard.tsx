import type { SignalResponse } from "../api";
import { ink, seriesColor, statusColor, usePrefersDark } from "../theme";

interface Props {
  data: SignalResponse;
}

function formatDate(iso: string): string {
  return new Date(iso + "T00:00:00").toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function SignalCard({ data }: Props) {
  const dark = usePrefersDark();
  const { signal, scores } = data;
  const holdColor = seriesColor(signal.hold_ticker, dark);

  const rows = Object.values(scores).sort((a, b) => b.momentum_pct - a.momentum_pct);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div
            className="text-xs font-medium uppercase tracking-wide"
            style={{ color: ink("muted", dark) }}
          >
            Hold
          </div>
          <div className="mt-1 flex items-baseline gap-3">
            <span
              className="text-5xl font-semibold"
              style={{ color: ink("primary", dark) }}
            >
              {signal.hold_ticker}
            </span>
            <span
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: holdColor }}
              aria-hidden
            />
          </div>
          <div className="mt-1 text-sm" style={{ color: ink("secondary", dark) }}>
            {signal.hold_name}
          </div>
        </div>

        <div className="flex flex-col items-end gap-1 text-right">
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
              data.cached
                ? "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                : "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
            }`}
          >
            {data.cached ? "cached" : "freshly computed"}
          </span>
          <span className="text-xs" style={{ color: ink("muted", dark) }}>
            as of {formatDate(signal.as_of_date)}
          </span>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/60">
          <div className="text-xs font-medium" style={{ color: ink("muted", dark) }}>
            Step 1 · Relative momentum
          </div>
          <div className="mt-1 text-sm" style={{ color: ink("primary", dark) }}>
            <strong>{signal.equity_winner}</strong> leads the equity race
          </div>
        </div>
        <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/60">
          <div className="text-xs font-medium" style={{ color: ink("muted", dark) }}>
            Step 2 · Absolute momentum
          </div>
          <div
            className="mt-1 text-sm font-medium"
            style={{
              color: statusColor(signal.beat_risk_free ? "good" : "critical", dark),
            }}
          >
            {signal.beat_risk_free
              ? "Equity beats risk-free → stay invested"
              : "Equity below risk-free → rotate to safe haven"}
          </div>
        </div>
      </div>

      <table className="mt-6 w-full border-collapse text-sm">
        <thead>
          <tr
            className="border-b text-left text-xs uppercase tracking-wide"
            style={{ borderColor: ink("gridline", dark), color: ink("muted", dark) }}
          >
            <th className="py-2 font-medium">Ticker</th>
            <th className="py-2 font-medium">Then</th>
            <th className="py-2 font-medium">Now</th>
            <th className="py-2 text-right font-medium">12M momentum</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((s) => (
            <tr
              key={s.ticker}
              className="border-b last:border-0"
              style={{ borderColor: ink("gridline", dark) }}
            >
              <td className="py-2">
                <span className="inline-flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: seriesColor(s.ticker, dark) }}
                    aria-hidden
                  />
                  <span style={{ color: ink("primary", dark) }} className="font-medium">
                    {s.ticker}
                  </span>
                  <span style={{ color: ink("muted", dark) }} className="hidden sm:inline">
                    {s.name}
                  </span>
                </span>
              </td>
              <td className="py-2 tabular-nums" style={{ color: ink("secondary", dark) }}>
                ${s.price_then.toFixed(2)}
              </td>
              <td className="py-2 tabular-nums" style={{ color: ink("secondary", dark) }}>
                ${s.price_now.toFixed(2)}
              </td>
              <td
                className="py-2 text-right font-medium tabular-nums"
                style={{ color: statusColor(s.momentum_pct >= 0 ? "good" : "critical", dark) }}
              >
                {s.momentum_pct >= 0 ? "+" : ""}
                {s.momentum_pct.toFixed(2)}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
