import { Float32BufferAttribute } from "three";
import type { BufferGeometry } from "three";

/** Far (m) from any seam or hem: no groove nor hem rows are drawn. */
const FAR = 1;

/** Gives a mesh that is not a sewn piece the attributes `ClothMaterial` reads: no seams, no hems, no lip. */
export function plainClothAttributes(geometry: BufferGeometry): BufferGeometry {
  const count = geometry.getAttribute("position").count;
  geometry.setAttribute("trim", new Float32BufferAttribute(Array.from({ length: count }, () => [FAR, 0, FAR, 0]).flat(), 4));
  geometry.setAttribute("lip", new Float32BufferAttribute(new Array(count * 2).fill(0), 2));
  return geometry;
}
