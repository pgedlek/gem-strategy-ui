import { readSaved, writeSaved } from "./savedResponses";
import type { Source } from "./useLoad";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

export type StrategyKey = "classic" | "aggressive";

export interface MomentumScore {
  ticker: string;
  name: string;
  price_then: number;
  price_now: number;
  momentum_pct: number;
}

export interface Signal {
  hold_ticker: string;
  hold_name: string;
  equity_winner: string;
  beat_risk_free: boolean;
  as_of_date: string;
}

export interface SignalResponse {
  strategy: StrategyKey;
  signal: Signal;
  scores: Record<string, MomentumScore>;
  cached: boolean;
  generated_at: string;
}

export interface SeriesPoint {
  date: string;
  momentum_pct: number;
}

export interface SeriesResponse {
  strategy: StrategyKey;
  series: Record<string, SeriesPoint[]>;
  months: number;
  generated_at: string;
}

export type PerformancePeriod = "ytd" | "1mo" | "3mo" | "6mo" | "1y" | "3y" | "5y" | "10y" | "max";

export interface PriceHistoryPoint {
  date: string;
  price: number;
}

export interface PerformanceResponse {
  strategy: StrategyKey;
  period: PerformancePeriod;
  series: Record<string, PriceHistoryPoint[]>;
  generated_at: string;
}

export interface StrategyCacheStatus {
  cache_populated: boolean;
  cache_date: string | null;
}

export interface HealthResponse {
  status: string;
  version: string;
  strategies: Record<StrategyKey, StrategyCacheStatus>;
}

async function getJSON<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`${res.status} ${res.statusText}: ${body}`);
  }
  return res.json() as Promise<T>;
}

// Reuse responses for a while so switching strategy back and forth is instant.
// Failed requests are dropped, so the next call tries again.
const CACHE_TTL_MS = 15 * 60 * 1000;
const cache = new Map<string, { expires: number; response: Promise<unknown> }>();

function getCached<T>(path: string, onDownloaded?: (response: T) => void): Promise<T> {
  const hit = cache.get(path);
  if (hit && hit.expires > Date.now()) return hit.response as Promise<T>;

  const response = getJSON<T>(path);
  const entry = { expires: Date.now() + CACHE_TTL_MS, response };
  cache.set(path, entry);
  response.then(onDownloaded, () => {
    if (cache.get(path) === entry) cache.delete(path);
  });
  return response;
}

/** Like getCached, and also kept for the next visit. */
function savedSource<T>(path: (strategy: StrategyKey) => string): Source<StrategyKey, T> {
  return {
    load: (strategy) =>
      getCached<T>(path(strategy), (response) => writeSaved(path(strategy), response)),
    saved: (strategy) => readSaved<T>(path(strategy)),
  };
}

export const signalSource = savedSource<SignalResponse>((s) => `/signal?strategy=${s}`);

export const seriesSource = savedSource<SeriesResponse>(
  (s) => `/history/series?strategy=${s}&months=24`,
);

/** Last year of prices: loaded first, covers every period up to 1Y. */
export const yearPerformanceSource = savedSource<PerformanceResponse>(
  (s) => `/performance?strategy=${s}&period=1y`,
);

/**
 * Full price history: loaded in the background, covers the longer periods.
 * Not saved between visits, as it would use a large part of the storage quota.
 */
export const fullPerformanceSource: Source<StrategyKey, PerformanceResponse> = {
  load: (s) => getCached(`/performance?strategy=${s}&period=max`),
};

export function fetchHealth(): Promise<HealthResponse> {
  return getJSON(`/health`);
}
