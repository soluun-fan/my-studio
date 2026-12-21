import type { DrapeMesh, GrainConstraints } from "@/types/drape";
import type { FabricPreset } from "@/types/fabric";
import { fabricAt } from "./fabricAt";
import { grainStrain } from "./grainStrain";

/**
 * 1×1 rib (the neckband) is far softer across its courses than any body fabric, and runs up to about 50% before it
 * locks: it is sewn on stretched about 18% (85% of the neckline) and takes that stretch itself.
 */
const RIB_WEFT_STIFFNESS = 15;
const RIB_WEFT_LIMIT = 1.5;
/** Waist elastic pulls about 4 N at a tenth longer (30 mm wide, both plies of the band counted) and stretches far past the hips. */
const ELASTIC_WEFT_STIFFNESS = 700;
const ELASTIC_WEFT_LIMIT = 1.8;

/**
 * Builds the per-triangle grain constraints from the flat pattern. Compliance is 1 / (stiffness × area × plies), the
 * XPBD form of an energy ½·k·A·C², so the cloth behaves the same at any particle distance.
 */
export function grainConstraints(mesh: DrapeMesh, main: FabricPreset): GrainConstraints {
  const { triangles, corners, layers, isRib, isElastic, positions, cloth: slots } = mesh;
  const count = triangles.length / 3;
  const restInverse = new Float64Array(count * 4);
  const compliance = new Float64Array(count * 3);
  const start = new Float64Array(count * 3);
  const limit = new Float64Array(count * 2);
  const top = new Float64Array(count);
  for (let t = 0; t < count; t++) {
    const [i0, i1, i2] = [triangles[t * 3], triangles[t * 3 + 1], triangles[t * 3 + 2]];
    const ax = corners[t * 6 + 2] - corners[t * 6], ay = corners[t * 6 + 3] - corners[t * 6 + 1];
    const bx = corners[t * 6 + 4] - corners[t * 6], by = corners[t * 6 + 5] - corners[t * 6 + 1];
    const determinant = ax * by - bx * ay;
    // A sliver with no area (the mesher can leave one on a straight boundary) carries no strain: leave it inert.
    if (Math.abs(determinant) < 1e-12) {
      compliance.set([1e30, 1e30, 1e30], t * 3);
      start.set([1, 1, 0], t * 3);
      limit.set([1e3, 1e3], t * 2);
      top[t] = positions[i0 * 3 + 1];
      continue;
    }
    restInverse.set([by / determinant, -bx / determinant, -ay / determinant, ax / determinant], t * 4);
    const area = Math.abs(determinant) / 2;
    const plies = (layers[i0] + layers[i1] + layers[i2]) / 3;
    const rib = isRib[i0] && isRib[i1] && isRib[i2];
    const elastic = isElastic && isElastic[i0] && isElastic[i1] && isElastic[i2];
    const stay = mesh.stays?.[t];
    // A triangle stretches as the piece it belongs to (all three corners but a seam point are of that piece).
    const fabric = fabricAt(mesh, main, slots ? [i0, i1, i2].sort((a, b) => slots[a] - slots[b])[1] : i0);
    const weft = stay?.stiffness ?? (elastic ? ELASTIC_WEFT_STIFFNESS : rib ? RIB_WEFT_STIFFNESS : fabric.weftStiffness);
    compliance.set([weft, fabric.warpStiffness, fabric.shearStiffness].map((k) => 1 / (k * area * plies)), t * 3);
    start.set(grainStrain(positions, i0, i1, i2, restInverse, t * 4), t * 3);
    // Elastic pulls from the first moment: a band eased in slides down before it grips. Not a belt being tied over the garment.
    if ((elastic && !mesh.isTying) || stay) start[t * 3] = 1;
    limit.set([stay?.stretchLimit ?? (elastic ? ELASTIC_WEFT_LIMIT : rib ? RIB_WEFT_LIMIT : fabric.weftLimit), fabric.warpLimit], t * 2);
    top[t] = Math.max(positions[i0 * 3 + 1], positions[i1 * 3 + 1], positions[i2 * 3 + 1]);
  }
  return {
    triangles, restInverse, compliance, start, limit,
    limitOrder: Uint32Array.from({ length: count }, (_, t) => t).sort((a, b) => top[b] - top[a]),
  };
}
