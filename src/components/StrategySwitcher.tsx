import type { StrategyKey } from "../api";

const OPTIONS: { key: StrategyKey; label: string; hint: string }[] = [
  { key: "classic", label: "Classic", hint: "SPY / ACWX" },
  { key: "aggressive", label: "Aggressive", hint: "QQQ / EEM" },
];

interface Props {
  value: StrategyKey;
  onChange: (strategy: StrategyKey) => void;
}

export function StrategySwitcher({ value, onChange }: Props) {
  return (
    <div
      role="radiogroup"
      aria-label="Strategy profile"
      className="inline-flex rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900"
    >
      {OPTIONS.map((opt) => {
        const active = opt.key === value;
        return (
          <button
            key={opt.key}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.key)}
            className={`flex flex-col items-start rounded-md px-4 py-1.5 text-left transition-colors ${
              active
                ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            <span className="text-sm font-medium leading-tight">{opt.label}</span>
            <span
              className={`text-xs leading-tight ${
                active ? "opacity-80" : "text-slate-400 dark:text-slate-500"
              }`}
            >
              {opt.hint}
            </span>
          </button>
        );
      })}
    </div>
  );
}
