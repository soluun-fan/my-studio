import type { Point } from "@/types/pattern";

const STEPS = 24;

const isInside = (at: Point, polygon: Point[]) => polygon.reduce((inside, a, k) => {
  const b = polygon[(k + 1) % polygon.length];
  return a.y > at.y !== b.y > at.y && at.x < ((b.x - a.x) * (at.y - a.y)) / (b.y - a.y) + a.x ? !inside : inside;
}, false);

const distanceTo = (at: Point, a: Point, b: Point) => {
  const dx = b.x - a.x, dy = b.y - a.y, span = dx * dx + dy * dy;
  const along = span === 0 ? 0 : Math.min(1, Math.max(0, ((at.x - a.x) * dx + (at.y - a.y) * dy) / span));
  return Math.hypot(at.x - a.x - along * dx, at.y - a.y - along * dy);
};

/** Where a piece's number sits: the roomiest spot inside its outline (a curved band's middle is outside it). */
export function labelPointOf(polygon: Point[]): Point {
  const xs = polygon.map(({ x }) => x), ys = polygon.map(({ y }) => y);
  const minX = Math.min(...xs), minY = Math.min(...ys), width = Math.max(...xs) - minX, height = Math.max(...ys) - minY;
  let best = { at: polygon[0], room: -1 };
  for (let i = 1; i < STEPS; i++) {
    for (let j = 1; j < STEPS; j++) {
      const at = { x: minX + (width * i) / STEPS, y: minY + (height * j) / STEPS };
      if (!isInside(at, polygon)) continue;
      const room = Math.min(...polygon.map((a, k) => distanceTo(at, a, polygon[(k + 1) % polygon.length])));
      if (room > best.room) best = { at, room };
    }
  }
  return best.at;
}
