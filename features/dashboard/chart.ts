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
