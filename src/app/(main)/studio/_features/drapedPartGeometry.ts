import { BufferGeometry, Float32BufferAttribute } from "three";
import type { DrapedPart } from "@/types/drape";
import { foldShade } from "./foldShade";

const withNormals = (position: number[], index: number[]) => {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(position, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
};

/** Render mesh of a draped piece: the cloth at rest with its folds shaded; morph target 0 is the piece laid flat. */
export function drapedPartGeometry({ position, flat, uv, index }: DrapedPart): BufferGeometry {
  const geometry = withNormals(position, index);
  const laidFlat = withNormals(flat, index);
  geometry.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  geometry.morphAttributes.position = [laidFlat.getAttribute("position")];
  geometry.morphAttributes.normal = [laidFlat.getAttribute("normal")];
  foldShade(geometry);
  geometry.computeBoundingSphere();
  return geometry;
}
