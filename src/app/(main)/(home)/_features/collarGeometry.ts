import { BufferAttribute, BufferGeometry, DynamicDrawUsage } from "three";

/** A band of `count` × 2 vertices (base row, then top row), triangulated as a strip; positions are set by posing. */
export function collarGeometry(count: number): BufferGeometry {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(count * 6), 3).setUsage(DynamicDrawUsage));
  const index: number[] = [];
  for (let i = 0; i < count - 1; i++) index.push(i, i + 1, count + i, i + 1, count + i + 1, count + i);
  geometry.setIndex(index);
  return geometry;
}
