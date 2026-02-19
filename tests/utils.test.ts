import { describe, it, expect } from "vitest";
import { safeNumber, clamp, round2 } from "@/lib/utils";

describe("safeNumber", () => {
  it("returns 0 for null", () => {
    expect(safeNumber(null)).toBe(0);
  });

  it("returns 0 for undefined", () => {
    expect(safeNumber(undefined)).toBe(0);
  });

  it("returns 0 for empty string", () => {
    expect(safeNumber("")).toBe(0);
  });

  it('returns 0 for "--"', () => {
    expect(safeNumber("--")).toBe(0);
  });

  it("returns 0 for NaN", () => {
    expect(safeNumber(NaN)).toBe(0);
  });

  it("parses numeric string", () => {
    expect(safeNumber("42.5")).toBe(42.5);
  });

  it("passes through number", () => {
    expect(safeNumber(10)).toBe(10);
  });

  it("parses string with whitespace", () => {
    expect(safeNumber(" 3.14 ")).toBe(3.14);
  });

  it("returns 0 for non-numeric string", () => {
    expect(safeNumber("abc")).toBe(0);
  });
});

describe("clamp", () => {
  it("returns min when value is below", () => {
    expect(clamp(-5, 1, 200)).toBe(1);
  });

  it("returns max when value is above", () => {
    expect(clamp(300, 1, 200)).toBe(200);
  });

  it("returns value when within range", () => {
    expect(clamp(50, 1, 200)).toBe(50);
  });

  it("returns min when value equals min", () => {
    expect(clamp(1, 1, 200)).toBe(1);
  });

  it("returns max when value equals max", () => {
    expect(clamp(200, 1, 200)).toBe(200);
  });
});

describe("round2", () => {
  it("rounds to 2 decimal places", () => {
    expect(round2(3.456)).toBe(3.46);
  });

  it("keeps exact values", () => {
    expect(round2(3.45)).toBe(3.45);
  });

  it("rounds 3.141 down", () => {
    expect(round2(3.141)).toBe(3.14);
  });

  it("handles negative values", () => {
    expect(round2(-1.555)).toBe(-1.55);
  });

  it("handles integers", () => {
    expect(round2(5)).toBe(5);
  });
});
