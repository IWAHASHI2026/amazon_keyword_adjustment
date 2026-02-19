import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Tailwind クラス結合 (shadcn/ui 互換) */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * 安全な数値パース
 * 空欄・"--"・null・undefined → 0、それ以外 → parseFloat
 */
export function safeNumber(val: unknown): number {
  if (val == null) return 0;
  if (typeof val === "number") return isNaN(val) ? 0 : val;
  const s = String(val).trim();
  if (s === "" || s === "--") return 0;
  const n = parseFloat(s);
  return isNaN(n) ? 0 : n;
}

/** 値を [min, max] の範囲に制限 */
export function clamp(val: number, min: number, max: number): number {
  return Math.min(Math.max(val, min), max);
}

/** 小数第2位で四捨五入 */
export function round2(val: number): number {
  return Math.round(val * 100) / 100;
}
