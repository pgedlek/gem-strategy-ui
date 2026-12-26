import { useCallback, useEffect, useState } from "react";

interface Settled<A, T> {
  arg: A;
  data: T | null;
  error: string | null;
}

export interface Loaded<T> {
  /** Latest result. While `loading`, this may still belong to the previous arg. */
  data: T | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
}

/**
 * Runs `load(arg)` whenever `arg` changes, ignoring responses that arrive
 * after a newer request has started. `load` must be a stable reference.
 * With `enabled: false` the request is held back (and reported as loading).
 */
export function useLoad<A, T>(load: (arg: A) => Promise<T>, arg: A, enabled = true): Loaded<T> {
  const [settled, setSettled] = useState<Settled<A, T> | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    load(arg).then(
      (data) => {
        if (!cancelled) setSettled({ arg, data, error: null });
      },
      (err: Error) => {
        if (!cancelled) setSettled({ arg, data: null, error: err.message });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [load, arg, enabled, attempt]);

  const retry = useCallback(() => {
    setSettled(null);
    setAttempt((n) => n + 1);
  }, []);

  const loading = settled?.arg !== arg;
  return {
    data: settled?.data ?? null,
    loading,
    error: loading ? null : settled.error,
    retry,
  };
}
