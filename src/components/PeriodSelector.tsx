import type { PerformancePeriod } from "../api";
import { ink, usePrefersDark } from "../theme";

const OPTIONS: { key: PerformancePeriod; label: string }[] = [
  { key: "ytd", label: "YTD" },
  { key: "1mo", label: "1M" },
  { key: "3mo", label: "3M" },
  { key: "6mo", label: "6M" },
  { key: "1y", label: "1Y" },
  { key: "3y", label: "3Y" },
  { key: "5y", label: "5Y" },
  { key: "10y", label: "10Y" },
  { key: "max", label: "Max" },
];

interface Props {
  value: PerformancePeriod;
  onChange: (period: PerformancePeriod) => void;
}

export function PeriodSelector({ value, onChange }: Props) {
  const dark = usePrefersDark();
  return (
    <div role="radiogroup" aria-label="Performance period" className="flex flex-wrap gap-1">
      {OPTIONS.map((opt) => {
        const active = opt.key === value;
        return (
          <button
            key={opt.key}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.key)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              active
                ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                : "hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
            style={active ? undefined : { color: ink("secondary", dark) }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
