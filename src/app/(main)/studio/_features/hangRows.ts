import { Vector3 } from "three";
import type { ClothReach, EdgeRing, GhostSheet, Vec3 } from "@/types/shaping";
import { ringFrame } from "./ringFrame";

/** The preview lies this far (m) outside the cloth under it. */
const OVER = 0.01;
/** A cloth cannot fall away from its edge flatter than this (share of its depth going outward). */
const FLATTEST = 0.92;
/** Gathered cloth stands off its seam: twice the cloth goes this far outward (share of its depth), read off draped ruffles. */
const SPRING = 0.3;
/** One ripple per this much edge (m), and how far out (m) twice the cloth throws it. */
const RIPPLE = 0.075, SWING = 0.016;

/** A row of the preview without the small steps of the cloth under it: each point goes halfway to its neighbours' middle, a few times. */
const eased = (row: Vector3[]) => {
  let now = row;
  for (let pass = 0; pass < 4; pass++) now = now.map((at, i) => at.clone().lerp(now[(i + now.length - 1) % now.length].clone().add(now[(i + 1) % now.length]).divideScalar(2), 0.5));
  return now;
};

/** Fewer points than this round an edge draw its ripples as a zigzag: one more is put between every two. */
const FINE = 120;
const fine = (points: Vec3[]): Vec3[] => (points.length >= FINE ? points : points.flatMap((point, i) => [point, point.map((value, axis) => (value + points[(i + 1) % points.length][axis]) / 2) as Vec3]));

type Hang = { /** m; below 0 the cloth is shortened, and the preview climbs. */ depth: number; gather: number; flare: number };

/**
 * A quick preview of cloth sewn along an edge, without simulating it: every point of the edge walks `depth` of cloth down, out by
 * the flare, over whatever cloth is under it (`reach`), rippling with the gathers. Its last row is the part's free edge.
 */
export function hangRows({ points: edge, centre, hangs }: EdgeRing, { depth, gather, flare }: Hang, reach: ClothReach | null, steps = 14): GhostSheet {
  const points = fine(edge);
  const { outOf, turnOf } = ringFrame(centre, hangs), way = new Vector3(...hangs).multiplyScalar(depth < 0 ? -1 : 1), length = Math.abs(depth), step = length / steps;
  const around = points.reduce((sum, point, i) => sum + new Vector3(...point).distanceTo(new Vector3(...points[(i + 1) % points.length])), 0);
  const ripples = Math.max(3, Math.min(Math.round((around * Math.sqrt(gather)) / RIPPLE), Math.floor(points.length / 8)));
  const springs = depth > 0 ? SPRING * Math.sqrt(Math.max(0, gather - 1)) : 0;
  const slope = Math.min(FLATTEST, length > 0 ? ((flare - 1) * around) / (2 * Math.PI) / length + springs : 0), fall = Math.sqrt(1 - slope * slope);
  const walks = points.map((point) => {
    const { out } = outOf(point), at = new Vector3(...point);
    const walk = [at.clone()];
    for (let k = 1; k <= steps; k++) {
      const next = at.clone().addScaledVector(way, step * fall).addScaledVector(out, step * slope);
      if (reach) {
        const dx = next.x - centre[0], dz = next.z - centre[2], radius = Math.hypot(dx, dz), least = reach(Math.atan2(dx, dz), next.y);
        if (least > 0 && least + OVER > radius) next.addScaledVector(out, least + OVER - radius);
      }
      at.add(next.sub(at).setLength(step || 1e-6));
      walk.push(at.clone());
    }
    return walk;
  });
  const swing = SWING * Math.sqrt(Math.max(0, gather - 1) + (flare - 1) / 3);
  const rows = Array.from({ length: steps + 1 }, (_, k) => eased(walks.map((walk) => walk[k])).map((at, i): Vec3 => {
    const { out } = outOf(points[i]), spread = swing * (k / steps) * Math.cos(turnOf(points[i]) * 2 * Math.PI * ripples);
    return at.addScaledVector(out, spread).toArray() as Vec3;
  }));
  return { rows, isClosed: true };
}
