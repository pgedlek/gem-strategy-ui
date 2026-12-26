import { useMemo, useState } from "react";
import {
  fullPerformanceSource,
  seriesSource,
  signalSource,
  yearPerformanceSource,
  type PerformancePeriod,
  type StrategyKey,
} from "./api";
import { LoadingCard, LoadingOverlay, SavedNotice } from "./components/Loading";
import { MomentumChart } from "./components/MomentumChart";
import { PerformanceChart } from "./components/PerformanceChart";
import { PeriodSelector } from "./components/PeriodSelector";
import { SignalCard } from "./components/SignalCard";
import { StrategySwitcher } from "./components/StrategySwitcher";
import { needsFullHistory, slicePeriod } from "./periods";
import { formatSavedAt } from "./savedResponses";
import { ink, usePrefersDark } from "./theme";
import { useLoad } from "./useLoad";

function App() {
  const dark = usePrefersDark();
  const [strategy, setStrategy] = useState<StrategyKey>("classic");
  const [period, setPeriod] = useState<PerformancePeriod>("1y");

  const signal = useLoad(signalSource, strategy);
  const series = useLoad(seriesSource, strategy);
  const year = useLoad(yearPerformanceSource, strategy);
  // Full history is large, so it waits until everything visible has loaded.
  const visibleLoaded = !signal.loading && !series.loading && !year.loading;
  const full = useLoad(fullPerformanceSource, strategy, visibleLoaded);

  const perf = needsFullHistory(period) ? full : year;
  // Until the selected period is available, keep the 1Y chart as a backdrop.
  const perfReady = perf.data !== null && (!perf.loading || perf.savedAt !== null);
  const perfSource = perfReady ? perf.data : year.data;
  const shownPeriod = perfReady ? period : "1y";
  const performance = useMemo(
    () => perfSource && slicePeriod(perfSource, shownPeriod),
    [perfSource, shownPeriod],
  );

  const updatingSaved = [signal, series, year].flatMap((r) =>
    r.loading && r.savedAt !== null ? [r.savedAt] : [],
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
          {signal.error && (
            <ErrorAlert text={`Unable to load the current signal: ${signal.error}`} savedAt={signal.savedAt} onRetry={signal.retry} />
          )}
          {signal.data && (!signal.error || signal.savedAt !== null) ? (
            <LoadingOverlay loading={signal.loading && signal.savedAt === null} text="Loading current signal…">
              <SignalCard data={signal.savedAt === null ? signal.data : { ...signal.data, cached: true }} />
            </LoadingOverlay>
          ) : (
            !signal.error && <LoadingCard text="Loading current signal…" minHeight={420} />
          )}

          {series.error && (
            <ErrorAlert text={`Unable to load momentum history: ${series.error}`} savedAt={series.savedAt} onRetry={series.retry} />
          )}
          {series.data && (!series.error || series.savedAt !== null) ? (
            <LoadingOverlay loading={series.loading && series.savedAt === null} text="Loading momentum history…">
              <MomentumChart data={series.data} />
            </LoadingOverlay>
          ) : (
            !series.error && <LoadingCard text="Loading momentum history…" minHeight={406} />
          )}
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-medium" style={{ color: ink("secondary", dark) }}>
              Cumulative return
            </h2>
            <PeriodSelector value={period} onChange={setPeriod} />
          </div>

          {perf.error && (
            <ErrorAlert text={`Unable to load performance data: ${perf.error}`} savedAt={perf.savedAt} onRetry={perf.retry} />
          )}
          {performance && (!perf.error || perfReady) ? (
            <LoadingOverlay loading={!perfReady} text="Loading price history…">
              <PerformanceChart data={performance} />
            </LoadingOverlay>
          ) : (
            !perf.error && <LoadingCard text="Loading price history…" minHeight={406} />
          )}
        </div>
      </div>
      {updatingSaved.length > 0 && <SavedNotice savedAt={Math.min(...updatingSaved)} />}
    </div>
  );
}

function ErrorAlert({
  text,
  savedAt,
  onRetry,
}: {
  text: string;
  savedAt: number | null;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex items-center justify-between gap-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
    >
      <span>
        {text}
        {savedAt !== null && ` (showing saved data from ${formatSavedAt(savedAt)})`}
      </span>
      <button type="button" onClick={onRetry} className="shrink-0 font-medium underline">
        Try again
      </button>
    </div>
  );
}

export default App;
