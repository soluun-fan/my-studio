import type { EdgeRing, Vec3 } from "@/types/shaping";
import { ringFrame } from "./ringFrame";

/** Points round an edge: enough for a smooth guide line and its ripples. */
const COUNT = 72;
/** Fewer directions than this with cloth in them do not make an edge. */
const LEAST = 10;

const mix = (a: Vec3, b: Vec3, share: number) => a.map((value, axis) => value + (b[axis] - value) * share) as Vec3;
const meanOf = (points: Vec3[]) => [0, 1, 2].map((axis) => points.reduce((sum, point) => sum + point[axis], 0) / points.length) as Vec3;

/**
 * The edge of a tube of cloth, from points along its pieces' edges: seen along `hangs`, the point farthest that way in each
 * direction round the middle, in order. Directions with none (coarse live cloth, an open slit) are bridged, a lone point far off
 * its neighbours (a side seam's) is dropped, and the line is eased. Null when it goes nowhere near round.
 */
export function ringAround(points: Vec3[], hangs: Vec3): EdgeRing | null {
  if (points.length < LEAST) return null;
  const { turnOf, alongOf } = ringFrame(meanOf(points), hangs), farthest: (Vec3 | null)[] = Array(COUNT).fill(null);
  for (const point of points) {
    const slot = Math.floor(turnOf(point) * COUNT) % COUNT, best = farthest[slot];
    if (!best || alongOf(point) > alongOf(best)) farthest[slot] = point;
  }
  const kept = farthest.flatMap((point, slot) => (point ? [{ point, slot }] : []));
  if (kept.length < LEAST) return null;
  // Each point's height along the edge is the middle one of itself and its two neighbours on either side.
  const level = kept.map((_, i) => [-2, -1, 0, 1, 2].map((away) => alongOf(kept[(i + away + kept.length) % kept.length].point)).sort((a, b) => a - b)[2]);
  const flat = kept.map(({ point, slot }, i) => ({ slot, point: point.map((value, axis) => value + hangs[axis] * (level[i] - alongOf(point))) as Vec3 }));
  let ring = Array.from({ length: COUNT }, (_, slot): Vec3 => {
    const next = flat.findIndex((one) => one.slot >= slot), after = flat[next === -1 ? 0 : next], before = flat[(next === -1 ? 0 : next) - 1] ?? flat[flat.length - 1];
    if (after.slot === slot) return after.point;
    const span = (after.slot - before.slot + COUNT) % COUNT || COUNT;
    return mix(before.point, after.point, ((slot - before.slot + COUNT) % COUNT) / span);
  });
  for (let pass = 0; pass < 3; pass++) ring = ring.map((point, i) => mix(point, mix(ring[(i + COUNT - 1) % COUNT], ring[(i + 1) % COUNT], 0.5), 0.5));
  return { points: ring, centre: meanOf(ring), hangs };
}
