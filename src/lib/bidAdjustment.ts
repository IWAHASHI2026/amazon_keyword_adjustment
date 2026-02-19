import type { Rules } from "@/types";
import { clamp, round2 } from "./utils";
import { BID_MIN, BID_MAX } from "./constants";

/**
 * ROAS・クリック数に基づいて入札額の変動幅(Δ)を算出する。
 *
 * ルール判定:
 *  1) roas === 0 && clicks <= clickThreshold → delta1
 *  2) roas === 0 && clicks > clickThreshold  → delta2
 *  3) 0 < roas < roasLower                  → delta3
 *  4) roasLower <= roas < roasUpper          → delta4
 *  5) roas >= roasUpper                      → delta5
 */
export function calcDelta(
  roas: number,
  clicks: number,
  rules: Rules
): { delta: number; ruleIndex: number } {
  if (roas === 0 && clicks <= rules.clickThreshold) {
    return { delta: rules.delta1, ruleIndex: 0 };
  }
  if (roas === 0 && clicks > rules.clickThreshold) {
    return { delta: rules.delta2, ruleIndex: 1 };
  }
  if (roas > 0 && roas < rules.roasLower) {
    return { delta: rules.delta3, ruleIndex: 2 };
  }
  if (roas >= rules.roasLower && roas < rules.roasUpper) {
    return { delta: rules.delta4, ruleIndex: 3 };
  }
  // roas >= roasUpper
  return { delta: rules.delta5, ruleIndex: 4 };
}

/**
 * 現在の入札額にΔを加算し、[BID_MIN, BID_MAX] でクランプする。
 */
export function adjustBid(currentBid: number, delta: number): number {
  return clamp(round2(currentBid + delta), BID_MIN, BID_MAX);
}
