import { useEffect, useState } from "react";
import { fetchSeries, fetchSignal, type SeriesResponse, type SignalResponse, type StrategyKey } from "./api";
import { MomentumChart } from "./components/MomentumChart";
import { SignalCard } from "./components/SignalCard";
import { StrategySwitcher } from "./components/StrategySwitcher";
import { ink, usePrefersDark } from "./theme";

function App() {
  const dark = usePrefersDark();
  const [strategy, setStrategy] = useState<StrategyKey>("classic");
  const [signal, setSignal] = useState<SignalResponse | null>(null);
  const [series, setSeries] = useState<SeriesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    Promise.all([fetchSignal(strategy), fetchSeries(strategy)])
      .then(([signalRes, seriesRes]) => {
        if (cancelled) return;
        setSignal(signalRes);
        setSeries(seriesRes);
      })
      .catch((err: Error) => {
        if (cancelled) return;
        setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [strategy]);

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

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
          >
            Unable to reach the GEM API: {error}
          </div>
        )}

        <div
          className="flex flex-col gap-6 transition-opacity"
          style={{ opacity: loading && signal ? 0.6 : 1 }}
        >
          {signal ? <SignalCard data={signal} /> : !error && <LoadingCard dark={dark} />}
          {series && <MomentumChart data={series} />}
        </div>
      </div>
    </div>
  );
}

function LoadingCard({ dark }: { dark: boolean }) {
  return (
    <div
      className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
      style={{ color: ink("muted", dark) }}
    >
      Fetching current signal…
    </div>
  );
}

export default App;
