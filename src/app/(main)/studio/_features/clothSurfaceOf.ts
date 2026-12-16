import type { BufferGeometry } from "three";
import type { ClothSurface } from "@/lib/trims/drapedTopstitch";

/** A draped part's own points, their texture place, where they are now and their normals, from its mesh; null before it has them. */
export function clothSurfaceOf(geometry: BufferGeometry): ClothSurface | null {
  const uv = geometry.getAttribute("uv"), position = geometry.getAttribute("position"), index = geometry.index;
  if (!uv || !position || !index) return null;
  const count = (geometry.userData as { count?: number }).count ?? position.count;
  return { uv: uv.array, position: position.array, normal: geometry.getAttribute("normal")?.array, index: index.array, count };
}
