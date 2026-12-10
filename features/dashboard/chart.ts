export type ChartPoint = { x: number; y: number };

/**
 * Places twelve monthly values in a box, lowest value at the bottom.
 * A year of zeros is a flat line on the floor of the box.
 */
export function monthlyPoints(values: readonly number[], box: { width: number; height: number; padding: number }): ChartPoint[] {
  const top = Math.max(...values, 0);
  const span = top > 0 ? top : 1;
  const usableWidth = box.width - box.padding * 2;
  const usableHeight = box.height - box.padding * 2;
  const step = values.length > 1 ? usableWidth / (values.length - 1) : 0;
  return values.map((value, index) => ({
    x: Math.round((box.padding + step * index) * 100) / 100,
    y: Math.round((box.padding + usableHeight - (Math.max(value, 0) / span) * usableHeight) * 100) / 100,
  }));
}

/** A smooth line through the points, as an SVG path. */
export function smoothPath(points: readonly ChartPoint[]): string {
  if (points.length === 0) {
    return "";
  }
  let path = `M${points[0].x} ${points[0].y}`;
  for (let index = 1; index < points.length; index += 1) {
    const previous = points[index - 1];
    const current = points[index];
    const middle = Math.round(((previous.x + current.x) / 2) * 100) / 100;
    path += ` C${middle} ${previous.y} ${middle} ${current.y} ${current.x} ${current.y}`;
  }
  return path;
}

export type BarPair = { month: number; x: number; width: number; income: { y: number; height: number }; expense: { y: number; height: number } };

/**
 * Twelve pairs of bars, income then expenses, on one scale whose top is the largest of either.
 * Expenses are drawn by size: a negative amount is an outflow, not a bar below the floor.
 * Bars are 2 px apart inside a pair, and each pair leaves a gap to the next.
 */
export function monthlyBars(incomes: readonly number[], expenses: readonly number[], box: { width: number; height: number; padding: number }): BarPair[] {
  const sizes = [...incomes.map((value) => Math.max(value, 0)), ...expenses.map((value) => Math.abs(value))];
  const top = Math.max(...sizes, 0) || 1;
  const usableWidth = box.width - box.padding * 2;
  const usableHeight = box.height - box.padding * 2;
  const slot = usableWidth / 12;
  const gap = 2;
  const width = Math.round(((slot * 0.64 - gap) / 2) * 100) / 100;
  const floor = box.padding + usableHeight;
  const bar = (value: number) => {
    const height = Math.round((value / top) * usableHeight * 100) / 100;
    return { y: Math.round((floor - height) * 100) / 100, height };
  };
  return Array.from({ length: 12 }, (_, index) => ({
    month: index + 1,
    x: Math.round((box.padding + slot * index + slot * 0.18) * 100) / 100,
    width,
    income: bar(Math.max(incomes[index] ?? 0, 0)),
    expense: bar(Math.abs(expenses[index] ?? 0)),
  }));
}
