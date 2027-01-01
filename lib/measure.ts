export type Point = [number, number, number];

const minus = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const length = (a: Point) => Math.hypot(a[0], a[1], a[2]);
const dot = (a: Point, b: Point) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export const distance = (a: Point, b: Point) => length(minus(a, b));

/** The angle at `corner`, in degrees. Null when two points are in the same place. */
export function angleAt(a: Point, corner: Point, b: Point): number | null {
  const u = minus(a, corner), w = minus(b, corner);
  const size = length(u) * length(w);
  if (size === 0) return null;
  return (Math.acos(Math.max(-1, Math.min(1, dot(u, w) / size))) * 180) / Math.PI;
}

/** Width of the circle through three points. Null when they lie in a straight line. */
export function circleWidth(a: Point, b: Point, c: Point): number | null {
  const ab = distance(a, b), bc = distance(b, c), ca = distance(c, a);
  const u = minus(b, a), w = minus(c, a);
  const area = length([u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]) / 2;
  // Nearly straight points give a circle that means nothing
  if (area < ab * bc * 1e-4 || area === 0) return null;
  return (ab * bc * ca) / (2 * area);
}
