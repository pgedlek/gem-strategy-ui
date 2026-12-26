import { useCallback, useEffect, useMemo, useState } from "react";
import type { Saved } from "./savedResponses";

/** A request that can be run for an arg, optionally with a result saved on an earlier visit. */
export interface Source<A, T> {
  load: (arg: A) => Promise<T>;
  saved?: (arg: A) => Saved<T> | null;
}

interface Settled<A, T> {
  arg: A;
  data: T | null;
  error: string | null;
}

export interface Loaded<T> {
  /**
   * Fresh result for the current arg, else its saved result (`savedAt` set),
   * else, while `loading`, whatever the previous arg had.
   */
  data: T | null;
  /** When `data` was saved, if it comes from an earlier visit. */
  savedAt: number | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
}

/**
 * Runs `source.load(arg)` whenever `arg` changes, ignoring responses that
 * arrive after a newer request has started. `source` must be a stable reference.
 * With `enabled: false` the request is held back (and reported as loading).
 */
export function useLoad<A, T>(source: Source<A, T>, arg: A, enabled = true): Loaded<T> {
  const [settled, setSettled] = useState<Settled<A, T> | null>(null);
  const [attempt, setAttempt] = useState(0);
  const saved = useMemo(() => source.saved?.(arg) ?? null, [source, arg]);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    source.load(arg).then(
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
  }, [source, arg, enabled, attempt]);

  const retry = useCallback(() => {
    setSettled(null);
    setAttempt((n) => n + 1);
  }, []);

  const loading = settled?.arg !== arg;
  const fresh = loading ? null : settled.data;
  const useSaved = fresh === null && saved !== null;
  return {
    data: useSaved ? saved.response : (settled?.data ?? null),
    savedAt: useSaved ? saved.savedAt : null,
    loading,
    error: loading ? null : settled.error,
    retry,
  };
}
