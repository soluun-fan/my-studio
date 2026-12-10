import { BufferGeometry, Float32BufferAttribute } from "three";
import type { PlainMesh } from "@/types/deelFitting";

/** A plain mesh as a three.js geometry with smooth normals. */
export function plainGeometry(mesh: PlainMesh): BufferGeometry {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(mesh.positions, 3));
  geometry.setIndex(mesh.indices);
  geometry.computeVertexNormals();
  return geometry;
}
