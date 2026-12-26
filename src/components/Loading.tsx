import { useEffect, useState, type ReactNode } from "react";
import { formatSavedAt } from "../savedResponses";
import { ink, usePrefersDark } from "../theme";

// The API's free hosting sleeps when idle and needs about a minute to start.
const SLOW_AFTER_MS = 5000;

function Spinner({ text }: { text: string }) {
  const dark = usePrefersDark();
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div role="status" className="flex flex-col items-center gap-3 text-center text-sm">
      <span
        className="h-8 w-8 animate-spin rounded-full border-3 border-slate-300 border-t-blue-600 dark:border-slate-700 dark:border-t-blue-400"
        aria-hidden
      />
      <span style={{ color: ink("secondary", dark) }}>{text}</span>
      {slow && (
        <span className="text-xs" style={{ color: ink("secondary", dark) }}>
          The server may be waking up. This can take about a minute.
        </span>
      )}
    </div>
  );
}

/** Placeholder card for a section that has nothing to show yet. */
export function LoadingCard({ text, minHeight }: { text: string; minHeight: number }) {
  return (
    <div
      className="flex items-center justify-center rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
      style={{ minHeight }}
    >
      <Spinner text={text} />
    </div>
  );
}

/** Dims existing content and puts a spinner on top while it is being replaced. */
export function LoadingOverlay({
  loading,
  text,
  children,
}: {
  loading: boolean;
  text: string;
  children: ReactNode;
}) {
  return (
    <div className="relative" aria-busy={loading}>
      <div className="transition-opacity" style={{ opacity: loading ? 0.25 : 1 }}>
        {children}
      </div>
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Spinner text={text} />
        </div>
      )}
    </div>
  );
}

/** Floating note while results from an earlier visit are shown; doesn't shift the page. */
export function SavedNotice({ savedAt }: { savedAt: number }) {
  return (
    <div
      role="status"
      className="fixed bottom-4 left-1/2 z-10 flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-3 rounded-lg bg-slate-900 px-4 py-2.5 text-sm text-white shadow-lg dark:bg-slate-100 dark:text-slate-900"
    >
      <span
        className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent"
        aria-hidden
      />
      Showing saved data from {formatSavedAt(savedAt)}. Updating…
    </div>
  );
}
