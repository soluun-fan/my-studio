import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Line, LineBasicMaterial } from "three";

/** An empty line of `count` points in `color`, posed every frame by useLinePose (drawn over the cloth, no depth write). */
export function storyLineObject(count: number, color: string): Line {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3).setUsage(DynamicDrawUsage));
  const line = new Line(geometry, new LineBasicMaterial({ color, transparent: true, depthWrite: false }));
  line.frustumCulled = false;
  line.renderOrder = 2;
  return line;
}
