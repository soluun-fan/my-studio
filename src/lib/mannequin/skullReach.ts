import { Vector3 } from "three";
import type { DrawnSurface } from "@/types/mannequin";

/** Slack, so that a line exactly along the edge between two triangles still meets one of them. */
const EDGE = 1e-6;

/** How far (m) the first skin lies from `centre` in a direction: the skull itself, not the ears outside it. 0 when there is none. */
export function skullReach({ position, index }: DrawnSurface, centre: Vector3): (direction: Vector3) => number {
  const corner = (i: number) => new Vector3().fromArray(position, index[i] * 3).sub(centre);
  const triangles = Array.from({ length: index.length / 3 }, (_, t) => {
    const a = corner(t * 3), ab = corner(t * 3 + 1).sub(a), ac = corner(t * 3 + 2).sub(a);
    return { a, ab, ac, middle: a.clone().addScaledVector(ab, 1 / 3).addScaledVector(ac, 1 / 3).normalize() };
  });
  const h = new Vector3(), s = new Vector3(), q = new Vector3();
  return (direction) => {
    let nearest = Infinity;
    for (const { a, ab, ac, middle } of triangles) {
      if (middle.dot(direction) < 0.9) continue;
      const det = ab.dot(h.crossVectors(direction, ac));
      if (Math.abs(det) < 1e-14) continue;
      const u = s.copy(a).negate().dot(h) / det;
      if (u < -EDGE || u > 1 + EDGE) continue;
      const v = direction.dot(q.crossVectors(s, ab)) / det, distance = ac.dot(q) / det;
      if (v >= -EDGE && u + v <= 1 + EDGE && distance > 0) nearest = Math.min(nearest, distance);
    }
    return nearest === Infinity ? 0 : nearest;
  };
}
