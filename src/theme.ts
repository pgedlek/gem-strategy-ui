import { useEffect, useState } from "react";

// Reference categorical palette (validated set, see dataviz skill palette.md).
// Slot assignment is by ROLE, not literal ticker, so color stays consistent
// for "domestic equity" / "intl equity" as the strategy switch swaps the
// underlying ticker (SPY<->QQQ, ACWX<->EEM), while AGG/BIL — shared by both
// strategies — keep one fixed color across the whole app.
const SERIES_HEX = {
  1: { light: "#2a78d6", dark: "#3987e5" }, // blue    — domestic equity (SPY / QQQ)
  2: { light: "#1baf7a", dark: "#199e70" }, // aqua    — intl equity (ACWX / EEM)
  3: { light: "#eda100", dark: "#c98500" }, // yellow  — risk-free benchmark (BIL)
  4: { light: "#008300", dark: "#008300" }, // green   — safe haven (AGG)
} as const;

const TICKER_SLOT: Record<string, keyof typeof SERIES_HEX> = {
  SPY: 1,
  QQQ: 1,
  ACWX: 2,
  EEM: 2,
  BIL: 3,
  AGG: 4,
};

export const STATUS = {
  good: { light: "#006300", dark: "#0ca30c" },
  critical: { light: "#d03b3b", dark: "#e66767" },
};

export const INK = {
  primary: { light: "#0b0b0b", dark: "#ffffff" },
  secondary: { light: "#52514e", dark: "#c3c2b7" },
  muted: { light: "#898781", dark: "#898781" },
  gridline: { light: "#e1e0d9", dark: "#2c2c2a" },
};

export function usePrefersDark(): boolean {
  const [dark, setDark] = useState(
    () => window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false,
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => setDark(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return dark;
}

export function seriesColor(ticker: string, dark: boolean): string {
  const slot = TICKER_SLOT[ticker] ?? 1;
  return dark ? SERIES_HEX[slot].dark : SERIES_HEX[slot].light;
}

export function statusColor(kind: keyof typeof STATUS, dark: boolean): string {
  return dark ? STATUS[kind].dark : STATUS[kind].light;
}

export function ink(kind: keyof typeof INK, dark: boolean): string {
  return dark ? INK[kind].dark : INK[kind].light;
}
