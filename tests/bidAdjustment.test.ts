import { describe, it, expect } from "vitest";
import { calcDelta, adjustBid } from "@/lib/bidAdjustment";
import { DEFAULT_RULES } from "@/lib/constants";
import type { Rules } from "@/types";

const rules: Rules = DEFAULT_RULES;

describe("calcDelta", () => {
  it("rule 1: ROAS=0, clicks <= threshold → delta1", () => {
    const result = calcDelta(0, 10, rules);
    expect(result.delta).toBe(-1);
    expect(result.ruleIndex).toBe(0);
  });

  it("rule 1: ROAS=0, clicks exactly at threshold → delta1", () => {
    const result = calcDelta(0, 30, rules);
    expect(result.delta).toBe(-1);
    expect(result.ruleIndex).toBe(0);
  });

  it("rule 2: ROAS=0, clicks > threshold → delta2", () => {
    const result = calcDelta(0, 31, rules);
    expect(result.delta).toBe(-7);
    expect(result.ruleIndex).toBe(1);
  });

  it("rule 3: 0 < ROAS < roasLower → delta3", () => {
    const result = calcDelta(3, 20, rules);
    expect(result.delta).toBe(-5);
    expect(result.ruleIndex).toBe(2);
  });

  it("rule 3: boundary - ROAS just above 0 → delta3", () => {
    const result = calcDelta(0.01, 0, rules);
    expect(result.delta).toBe(-5);
    expect(result.ruleIndex).toBe(2);
  });

  it("rule 4: roasLower <= ROAS < roasUpper → delta4", () => {
    const result = calcDelta(7, 50, rules);
    expect(result.delta).toBe(0);
    expect(result.ruleIndex).toBe(3);
  });

  it("rule 4: boundary - ROAS exactly at roasLower → delta4", () => {
    const result = calcDelta(5, 0, rules);
    expect(result.delta).toBe(0);
    expect(result.ruleIndex).toBe(3);
  });

  it("rule 4: boundary - ROAS just below roasUpper → delta4", () => {
    const result = calcDelta(9.99, 0, rules);
    expect(result.delta).toBe(0);
    expect(result.ruleIndex).toBe(3);
  });

  it("rule 5: ROAS >= roasUpper → delta5", () => {
    const result = calcDelta(15, 100, rules);
    expect(result.delta).toBe(3);
    expect(result.ruleIndex).toBe(4);
  });

  it("rule 5: boundary - ROAS exactly at roasUpper → delta5", () => {
    const result = calcDelta(10, 0, rules);
    expect(result.delta).toBe(3);
    expect(result.ruleIndex).toBe(4);
  });
});

describe("adjustBid", () => {
  it("adds delta to current bid", () => {
    expect(adjustBid(50, 3)).toBe(53);
  });

  it("subtracts delta from current bid", () => {
    expect(adjustBid(50, -7)).toBe(43);
  });

  it("clamps to minimum of 1", () => {
    expect(adjustBid(2, -5)).toBe(1);
  });

  it("clamps to maximum of 200", () => {
    expect(adjustBid(199, 3)).toBe(200);
  });

  it("rounds to 2 decimal places", () => {
    expect(adjustBid(10.456, 1)).toBe(11.46);
  });

  it("handles delta of 0", () => {
    expect(adjustBid(50, 0)).toBe(50);
  });
});
