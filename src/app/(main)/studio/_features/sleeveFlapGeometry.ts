import { BufferAttribute, BufferGeometry } from "three";
import { plainClothAttributes } from "./plainClothAttributes";
import type { SleeveEndRig } from "./sleeveEndRig";

/**
 * The mesh a cuff grown from a sleeve end is drawn with (`rows` rows of points per edge vertex, from the edge outwards), its points
 * and texture layout left at zero for `placeSleeveFlap` to fill every frame. It carries the attributes `ClothMaterial` reads.
 */
export function sleeveFlapGeometry(rig: SleeveEndRig, rows: number): BufferGeometry {
  const count = rig.vertices.length * rows, index: number[] = [];
  for (const [a, b] of rig.pairs) {
    for (let r = 0; r + 1 < rows; r++) {
      const [a0, a1, b0, b1] = [a * rows + r, a * rows + r + 1, b * rows + r, b * rows + r + 1];
      index.push(a0, b0, a1, a1, b0, b1);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3));
  geometry.setAttribute("normal", new BufferAttribute(new Float32Array(count * 3), 3));
  geometry.setAttribute("uv", new BufferAttribute(new Float32Array(count * 2), 2));
  geometry.setIndex(index);
  return plainClothAttributes(geometry);
}
