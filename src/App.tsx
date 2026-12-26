import { useMemo, useState } from "react";
import {
  fetchFullPerformance,
  fetchSeries,
  fetchSignal,
  fetchYearPerformance,
  type PerformancePeriod,
  type StrategyKey,
} from "./api";
import { LoadingCard, LoadingOverlay } from "./components/Loading";
import { MomentumChart } from "./components/MomentumChart";
import { PerformanceChart } from "./components/PerformanceChart";
import { PeriodSelector } from "./components/PeriodSelector";
import { SignalCard } from "./components/SignalCard";
import { StrategySwitcher } from "./components/StrategySwitcher";
import { needsFullHistory, slicePeriod } from "./periods";
import { ink, usePrefersDark } from "./theme";
import { useLoad } from "./useLoad";

function App() {
  const dark = usePrefersDark();
  const [strategy, setStrategy] = useState<StrategyKey>("classic");
  const [period, setPeriod] = useState<PerformancePeriod>("1y");

  const signal = useLoad(fetchSignal, strategy);
  const series = useLoad(fetchSeries, strategy);
  const year = useLoad(fetchYearPerformance, strategy);
  // Full history is large, so it waits until everything visible has loaded.
  const visibleLoaded = !signal.loading && !series.loading && !year.loading;
  const full = useLoad(fetchFullPerformance, strategy, visibleLoaded);

  const perf = needsFullHistory(period) ? full : year;
  // Until the selected period is available, keep the 1Y chart as a backdrop.
  const perfReady = !perf.loading && perf.data !== null;
  const perfSource = perfReady ? perf.data : year.data;
  const shownPeriod = perfReady ? period : "1y";
  const performance = useMemo(
    () => perfSource && slicePeriod(perfSource, shownPeriod),
    [perfSource, shownPeriod],
  );

  return (
    <div className="min-h-screen" style={{ backgroundColor: dark ? "#0d0d0d" : "#f9f9f7" }}>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold" style={{ color: ink("primary", dark) }}>
              GEM Strategy
            </h1>
            <p className="mt-0.5 text-sm" style={{ color: ink("secondary", dark) }}>
              Global Equity Momentum · Antonacci (2014)
            </p>
          </div>
          <StrategySwitcher value={strategy} onChange={setStrategy} />
        </header>

        <div className="flex flex-col gap-6">
          {signal.error ? (
            <ErrorAlert text={`Unable to load the current signal: ${signal.error}`} onRetry={signal.retry} />
          ) : signal.data ? (
            <LoadingOverlay loading={signal.loading} text="Loading current signal…">
              <SignalCard data={signal.data} />
            </LoadingOverlay>
          ) : (
            <LoadingCard text="Loading current signal…" minHeight={420} />
          )}

          {series.error ? (
            <ErrorAlert text={`Unable to load momentum history: ${series.error}`} onRetry={series.retry} />
          ) : series.data ? (
            <LoadingOverlay loading={series.loading} text="Loading momentum history…">
              <MomentumChart data={series.data} />
            </LoadingOverlay>
          ) : (
            <LoadingCard text="Loading momentum history…" minHeight={406} />
          )}
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-medium" style={{ color: ink("secondary", dark) }}>
              Cumulative return
            </h2>
            <PeriodSelector value={period} onChange={setPeriod} />
          </div>

          {perf.error ? (
            <ErrorAlert text={`Unable to load performance data: ${perf.error}`} onRetry={perf.retry} />
          ) : performance ? (
            <LoadingOverlay loading={perf.loading} text="Loading price history…">
              <PerformanceChart data={performance} />
            </LoadingOverlay>
          ) : (
            <LoadingCard text="Loading price history…" minHeight={406} />
          )}
        </div>
      </div>
    </div>
  );
}

function ErrorAlert({ text, onRetry }: { text: string; onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="flex items-center justify-between gap-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
    >
      <span>{text}</span>
      <button type="button" onClick={onRetry} className="shrink-0 font-medium underline">
        Try again
      </button>
    </div>
  );
}

export default App;
