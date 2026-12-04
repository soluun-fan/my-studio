import { collideWithForm } from "@/lib/cloth/collideWithForm";
import type { ClothLimb } from "@/types/cloth";
import type { DrapeState } from "@/types/drape";
import type { TorsoProfile } from "@/types/garment3d";
import { DRAPE_SEWING_SECONDS } from "@/lib/constants";
import { solveHinge } from "./solveHinge";

const GRAVITY = 9.81;
/** Coulomb friction against the smooth form and against the arm (cotton grips skin harder). */
const BODY_FRICTION = 0.35;
const ARM_FRICTION = 0.6;
/** In the strain limit a vertical edge's upper end moves this share of what its mass alone would give it. */
const UPPER_WEIGHT = 0.5;

/** Static/kinetic friction on one contact: the push-out depth limits how far the point may slide this substep. */
function rub(p: Float64Array, q: Float64Array, i: number, bx: number, by: number, bz: number, friction: number) {
  const nx = p[i] - bx, ny = p[i + 1] - by, nz = p[i + 2] - bz;
  const depth = Math.sqrt(nx * nx + ny * ny + nz * nz);
  if (depth < 1e-12) return;
  const mx = p[i] - q[i], my = p[i + 1] - q[i + 1], mz = p[i + 2] - q[i + 2];
  const along = (mx * nx + my * ny + mz * nz) / depth;
  const tx = mx - (along * nx) / depth, ty = my - (along * ny) / depth, tz = mz - (along * nz) / depth;
  const slide = Math.sqrt(tx * tx + ty * ty + tz * tz);
  const keep = slide < friction * depth ? 1 : (friction * depth) / slide;
  // Undo the slide itself (Macklin et al. 2014), not only its velocity: otherwise the cloth creeps over the form.
  p[i] -= tx * keep; p[i + 1] -= ty * keep; p[i + 2] -= tz * keep;
}

/**
 * One XPBD substep with a single constraint pass (Macklin et al. 2019, "Small Steps"): many short substeps converge
 * better than many iterations of one long step. Edges hold their flat length, hinges resist bending, then each point is
 * pushed out of the form and its arms with friction.
 */
export function stepDrape(state: DrapeState, body: TorsoProfile, limbs: ClothLimb[], dt: number) {
  const { positions: p, previous: q, inverseMass: w, edgeA, edgeB, edgeRest, edgeStart, edgeCompliance, edgeLimit, limitOrder, hinges } = state;
  // Smoothstep from the arranged lengths to the pattern's: no edge snaps, so nothing is flung or tangled.
  const sewn = Math.min(1, state.elapsed / DRAPE_SEWING_SECONDS);
  const toFlat = sewn * sewn * (3 - 2 * sewn);
  const count = w.length;
  const keep = Math.exp(-state.fabric.damping * dt);
  for (let v = 0; v < count; v++) {
    if (w[v] === 0) continue;
    const i = v * 3;
    for (let axis = 0; axis < 3; axis++) {
      const value = p[i + axis];
      p[i + axis] += (value - q[i + axis]) * keep;
      q[i + axis] = value;
    }
    p[i + 1] -= GRAVITY * dt * dt;
  }
  const inverseStep = 1 / (dt * dt);
  // One fixed sweep order: flipping it every substep sets up a period-2 oscillation that the velocity estimate pumps.
  for (let e = 0; e < edgeA.length; e++) {
    const a = edgeA[e] * 3, b = edgeB[e] * 3;
    const dx = p[a] - p[b], dy = p[a + 1] - p[b + 1], dz = p[a + 2] - p[b + 2];
    const length = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const total = w[edgeA[e]] + w[edgeB[e]] + edgeCompliance[e] * inverseStep;
    if (length < 1e-12 || total === 0) continue;
    const rest = edgeStart[e] + (edgeRest[e] - edgeStart[e]) * toFlat;
    const scale = -(length - rest) / total / length;
    const wa = w[edgeA[e]] * scale, wb = w[edgeB[e]] * scale;
    p[a] += dx * wa; p[a + 1] += dy * wa; p[a + 2] += dz * wa;
    p[b] -= dx * wb; p[b + 1] -= dy * wb; p[b + 2] -= dz * wb;
  }
  // Strain limit (Provot 1995), swept from the top down with the upper end of each edge weighted heavier (shock
  // propagation, Guendelman et al. 2003), so one sweep carries the hold of the shoulders down to the hem: a plain
  // Gauss–Seidel pass leaves the cloth sagging under its own weight like rubber.
  for (let k = 0; k < limitOrder.length; k++) {
    const e = limitOrder[k];
    const a = edgeA[e] * 3, b = edgeB[e] * 3;
    const dx = p[a] - p[b], dy = p[a + 1] - p[b + 1], dz = p[a + 2] - p[b + 2];
    const length = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const longest = (edgeStart[e] + (edgeRest[e] - edgeStart[e]) * toFlat) * edgeLimit[e];
    if (length <= longest) continue;
    // Shock propagation: the upper end (A) counts as heavier, by more the steeper the edge.
    const shareA = w[edgeA[e]] * (1 - (1 - UPPER_WEIGHT) * Math.min(1, Math.abs(dy) / length));
    const shareB = w[edgeB[e]];
    const total = shareA + shareB;
    if (total === 0) continue;
    const scale = -(length - longest) / total / length;
    const wa = shareA * scale, wb = shareB * scale;
    p[a] += dx * wa; p[a + 1] += dy * wa; p[a + 2] += dz * wa;
    p[b] -= dx * wb; p[b + 1] -= dy * wb; p[b + 2] -= dz * wb;
  }
  for (let h = 0; h < hinges.a.length; h++) {
    solveHinge(p, w, hinges.a[h], hinges.b[h], hinges.c[h], hinges.d[h], hinges.compliance[h] * inverseStep);
  }
  for (let v = 0; v < count; v++) {
    if (w[v] === 0) continue;
    const i = v * 3;
    const bx = p[i], by = p[i + 1], bz = p[i + 2];
    const { onBody, onArm } = collideWithForm(p, i, body, limbs, state.isBodice[v] === 1);
    if (onBody || onArm) rub(p, q, i, bx, by, bz, onArm ? ARM_FRICTION : BODY_FRICTION);
  }
  state.elapsed += dt;
}
