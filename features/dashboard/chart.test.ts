import { describe, expect, it } from "vitest";
import { monthlyPoints, smoothPath } from "@/features/dashboard/chart";

const box = { width: 120, height: 60, padding: 10 };

describe("monthlyPoints", () => {
  it("puts the highest month at the top and zero at the bottom", () => {
    const points = monthlyPoints([0, 50, 100], box);
    expect(points).toEqual([
      { x: 10, y: 50 },
      { x: 60, y: 30 },
      { x: 110, y: 10 },
    ]);
  });

  it("draws a flat line on the floor for a year without income, and never goes below it", () => {
    expect(monthlyPoints([0, 0], box).map((point) => point.y)).toEqual([50, 50]);
    expect(monthlyPoints([-20, 40], box).map((point) => point.y)).toEqual([50, 10]);
  });
});

describe("smoothPath", () => {
  it("starts at the first point and ends at the last", () => {
    const path = smoothPath([
      { x: 10, y: 50 },
      { x: 60, y: 30 },
    ]);
    expect(path).toBe("M10 50 C35 50 35 30 60 30");
    expect(smoothPath([])).toBe("");
  });
});

describe("monthly bars", () => {
  it("draws income and expenses on one scale, expenses by size", async () => {
    const { monthlyBars } = await import("@/features/dashboard/chart");
    const incomes = [1000, ...Array(11).fill(0)];
    const expenses = [-500, ...Array(11).fill(0)];
    const bars = monthlyBars(incomes, expenses, { width: 640, height: 220, padding: 18 });
    expect(bars).toHaveLength(12);
    expect(bars[0].income.height).toBe(184);
    expect(bars[0].expense.height).toBe(92);
    expect(bars[0].income.y + bars[0].income.height).toBe(202);
    expect(bars[1].income.height).toBe(0);
  });
});
