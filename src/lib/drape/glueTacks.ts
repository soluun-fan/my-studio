import type { TackChain } from "@/types/layers";

/** Points of one glued piece this close (m) to the other are bonded. */
const GLUE_REACH = 0.005;

/**
 * Glue (D7, CLO's Glue): every point of each glued piece lying within 5 mm of the other piece, and not bonded yet, is tacked at
 * full strength to its nearest point there; the chain with those tacks added. Points with nothing near stay free until they come near.
 */
export function glueTacks(chain: TackChain, positions: Float64Array): TackChain {
  const a = [...chain.a], b = [...chain.b], target = [...chain.target], isAvatar = [...chain.isAvatar], isSet = [...chain.isSet], strength = [...chain.strength];
  const bonded = new Set(a);
  for (const [one, other] of chain.glue ?? []) {
    const otherSet = new Set(other);
    for (const v of one) {
      if (otherSet.has(v) || bonded.has(v)) continue;
      let best = -1, distance = GLUE_REACH;
      for (const u of other) {
        const gap = Math.hypot(positions[v * 3] - positions[u * 3], positions[v * 3 + 1] - positions[u * 3 + 1], positions[v * 3 + 2] - positions[u * 3 + 2]);
        if (gap < distance) [best, distance] = [u, gap];
      }
      if (best < 0) continue;
      bonded.add(v);
      a.push(v); b.push(best); target.push(0, 0, 0); isAvatar.push(0); isSet.push(1); strength.push(1);
    }
  }
  return {
    glue: chain.glue,
    a: Uint32Array.from(a), b: Int32Array.from(b), target: Float64Array.from(target),
    isAvatar: Uint8Array.from(isAvatar), isSet: Uint8Array.from(isSet), strength: Float32Array.from(strength),
  };
}
