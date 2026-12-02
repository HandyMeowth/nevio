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
