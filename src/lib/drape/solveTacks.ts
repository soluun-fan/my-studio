import { DRAPE_SEWING_SECONDS } from "@/lib/constants";
import type { DrapeState } from "@/types/drape";
import { glueTacks } from "./glueTacks";

/** How often (s) glued pieces are looked over for points that have come together. */
const GLUE_EVERY = 0.05;

/**
 * Tacks and kept pins (D8), once a substep: two tacked cloth points are drawn together, `strength` of the way, shared by inverse
 * mass; a point tacked to a place is drawn to it. A point tacked to the avatar takes the place where it lies once the garment is
 * sewn (`DRAPE_SEWING_SECONDS`) and is held there from then on; glued pieces (D7) bond from then on wherever they meet (`glueTacks`).
 */
export function solveTacks(state: DrapeState) {
  // Glued pieces (D7) bond wherever they come together from sewing on, looked for every `GLUE_EVERY` seconds.
  const chain = state.tacks;
  if (chain?.glue && state.elapsed >= DRAPE_SEWING_SECONDS && state.elapsed - (chain.gluedAt ?? -Infinity) >= GLUE_EVERY) {
    state.tacks = { ...glueTacks(chain, state.positions), gluedAt: state.elapsed };
  }
  const { positions: p, inverseMass: w, tacks, elapsed } = state;
  if (!tacks) return;
  const { a, b, target, isAvatar, isSet, strength } = tacks;
  for (let k = 0; k < a.length; k++) {
    const i = a[k] * 3;
    if (b[k] >= 0) {
      const j = b[k] * 3, total = w[a[k]] + w[b[k]];
      if (total === 0) continue;
      const one = (strength[k] * w[a[k]]) / total, other = (strength[k] * w[b[k]]) / total;
      for (let axis = 0; axis < 3; axis++) {
        const gap = p[j + axis] - p[i + axis];
        p[i + axis] += gap * one;
        p[j + axis] -= gap * other;
      }
      continue;
    }
    if (isAvatar[k] && !isSet[k]) {
      if (elapsed < DRAPE_SEWING_SECONDS) continue;
      target.set(p.subarray(i, i + 3), k * 3);
      isSet[k] = 1;
    }
    if (w[a[k]] === 0) continue;
    for (let axis = 0; axis < 3; axis++) p[i + axis] += (target[k * 3 + axis] - p[i + axis]) * strength[k];
  }
}
