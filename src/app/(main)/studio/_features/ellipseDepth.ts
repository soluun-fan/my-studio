import type { Ellipse } from "@/types/garment3d";

/** Depth of the cross-section on the side of `z`: the front half (z ≥ 0) or the back half. */
export function ellipseDepth(ellipse: Ellipse, z: number): number {
  const front = ellipse.front ?? 1;
  return ellipse.b * (z >= 0 ? front : 2 - front);
}
