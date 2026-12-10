import { BufferAttribute, BufferGeometry, DynamicDrawUsage } from "three";
import type { ClothBase } from "@/types/clothStory";

export type ClothGeometry = { sheet: BufferGeometry; garment: BufferGeometry; offcut: BufferGeometry };

/**
 * Three geometries over one set of vertices: the whole sheet (only for smooth normals across the cut), the deel and
 * the offcut. Posing writes the shared position attribute once and all three follow.
 */
export function clothGeometry(base: ClothBase): ClothGeometry {
  const count = base.depth.length;
  const position = new BufferAttribute(new Float32Array(count * 3), 3).setUsage(DynamicDrawUsage);
  const normal = new BufferAttribute(new Float32Array(count * 3), 3).setUsage(DynamicDrawUsage);
  const pattern = new BufferAttribute(base.pattern, 2);
  const make = (index: Uint32Array) => {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", position);
    geometry.setAttribute("normal", normal);
    geometry.setAttribute("pat", pattern);
    geometry.setIndex(new BufferAttribute(index, 1));
    return geometry;
  };
  return { sheet: make(base.all), garment: make(base.garment), offcut: make(base.offcut) };
}
