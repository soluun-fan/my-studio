import type { WornCloth } from "@/types/drape";

/**
 * Cloth already worn with one more garment's cloth on top (plan D12): points after points, its triangles renumbered after
 * them. `positions` / `triangles` are the new garment's own (metres; three ids per triangle into its own points). Cloth put on
 * over it stays outside it (`isBelow`). `onArm`: the new garment's sleeve points (D-83), kept with those already worn.
 */
export function joinWornCloth(worn: WornCloth | undefined, key: string, positions: ArrayLike<number>, triangles: ArrayLike<number>, onArm?: ArrayLike<number>): WornCloth {
  const before = worn ? worn.positions.length / 3 : 0;
  const joined = new Float64Array((worn?.positions.length ?? 0) + positions.length);
  if (worn) joined.set(worn.positions);
  joined.set(positions, worn?.positions.length ?? 0);
  const ids = new Uint32Array((worn?.triangles.length ?? 0) + triangles.length);
  if (worn) ids.set(worn.triangles);
  for (let k = 0; k < triangles.length; k++) ids[(worn?.triangles.length ?? 0) + k] = triangles[k] + before;
  if (!onArm && !worn?.onArm) return { key, positions: joined, triangles: ids, isBelow: true };
  const arms = new Uint8Array(joined.length / 3);
  if (worn?.onArm) arms.set(worn.onArm);
  if (onArm) arms.set(onArm, before);
  return { key, positions: joined, triangles: ids, isBelow: true, onArm: arms };
}
