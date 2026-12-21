import { Vector3 } from "three";
import type { ClothReach, EdgeRing, GhostSheet, Vec3 } from "@/types/shaping";
import { ringFrame } from "./ringFrame";

/** The preview lies this far (m) outside the cloth under it. */
const OVER = 0.008;
/** A cloth cannot fall away from its edge flatter than this (share of its depth going outward). */
const FLATTEST = 0.92;
/** One ripple per this much edge (m), and how far out (m) twice the cloth throws it. */
const RIPPLE = 0.075, SWING = 0.016;

type Hang = { /** m; below 0 the cloth is shortened, and the preview climbs. */ depth: number; gather: number; flare: number };

/**
 * A quick preview of cloth sewn along an edge, without simulating it: every point of the edge walks `depth` of cloth down, out by
 * the flare, over whatever cloth is under it (`reach`), rippling with the gathers. Its last row is the part's free edge.
 */
export function hangRows({ points, centre, hangs }: EdgeRing, { depth, gather, flare }: Hang, reach: ClothReach | null, steps = 14): GhostSheet {
  const { outOf, turnOf } = ringFrame(centre, hangs), way = new Vector3(...hangs).multiplyScalar(depth < 0 ? -1 : 1), length = Math.abs(depth), step = length / steps;
  const around = points.reduce((sum, point, i) => sum + new Vector3(...point).distanceTo(new Vector3(...points[(i + 1) % points.length])), 0);
  const ripples = Math.max(3, Math.min(Math.round((around * Math.sqrt(gather)) / RIPPLE), Math.floor(points.length / 4)));
  const slope = Math.min(FLATTEST, length > 0 ? ((flare - 1) * around) / (2 * Math.PI) / length : 0), fall = Math.sqrt(1 - slope * slope);
  const walks = points.map((point) => {
    const { out } = outOf(point), at = new Vector3(...point), swing = Math.cos(turnOf(point) * 2 * Math.PI * ripples) * SWING * Math.sqrt(Math.max(0, gather - 1) + (flare - 1) / 3);
    const walk: Vec3[] = [at.toArray() as Vec3];
    for (let k = 1; k <= steps; k++) {
      const next = at.clone().addScaledVector(way, step * fall).addScaledVector(out, step * slope);
      if (reach) {
        const dx = next.x - centre[0], dz = next.z - centre[2], radius = Math.hypot(dx, dz), least = reach(Math.atan2(dx, dz), next.y);
        if (least > 0 && least + OVER > radius) next.addScaledVector(out, least + OVER - radius);
      }
      at.add(next.sub(at).setLength(step || 1e-6));
      const spread = swing * (k / steps);
      walk.push([at.x + out.x * spread, at.y + out.y * spread, at.z + out.z * spread]);
    }
    return walk;
  });
  return { rows: Array.from({ length: steps + 1 }, (_, k) => walks.map((walk) => walk[k])), isClosed: true };
}
