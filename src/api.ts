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

export function fetchSignal(strategy: StrategyKey): Promise<SignalResponse> {
  return getJSON(`/signal?strategy=${strategy}`);
}

export function fetchSeries(strategy: StrategyKey, months = 24): Promise<SeriesResponse> {
  return getJSON(`/history/series?strategy=${strategy}&months=${months}`);
}

export function fetchHealth(): Promise<HealthResponse> {
  return getJSON(`/health`);
}

export function fetchPerformance(
  strategy: StrategyKey,
  period: PerformancePeriod,
): Promise<PerformanceResponse> {
  return getJSON(`/performance?strategy=${strategy}&period=${period}`);
}
