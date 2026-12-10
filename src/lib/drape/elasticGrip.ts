import { DRAPE_SUBSTEP } from "@/lib/constants";
import type { DrapeMesh, GrainConstraints } from "@/types/drape";

/**
 * How many times harder each point of an elastic band grips the body than the solver's contact says; 1 elsewhere.
 * One pass per substep can only move a light point so far, so it passes on only α̃ / (α̃ + w·|∇C|²) of a stiff band's pull.
 * The band presses on the body, and friction holds the garment up, with the whole of it.
 */
export function elasticGrip({ triangles, isElastic }: DrapeMesh, { compliance, restInverse }: GrainConstraints, inverseMass: Float64Array, substep = DRAPE_SUBSTEP): Float64Array {
  const grip = new Float64Array(inverseMass.length).fill(1);
  if (!isElastic) return grip;
  for (let t = 0; t < triangles.length / 3; t++) {
    const corners = [0, 1, 2].map((k) => triangles[t * 3 + k]);
    if (!corners.every((v) => isElastic[v])) continue;
    const k1 = restInverse[t * 4], k2 = restInverse[t * 4 + 2], k0 = -k1 - k2;
    const moved = inverseMass[corners[0]] * k0 * k0 + inverseMass[corners[1]] * k1 * k1 + inverseMass[corners[2]] * k2 * k2;
    const missing = 1 + (moved * substep * substep) / compliance[t * 3];
    for (const v of corners) grip[v] = Math.max(grip[v], missing);
  }
  return grip;
}
