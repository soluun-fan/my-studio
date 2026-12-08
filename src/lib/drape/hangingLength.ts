import type { FabricPreset } from "@/types/fabric";

/**
 * How long a straight bit of cloth (x across the grain, y along it, in m) gets under a `load` (N per metre of width):
 * its flat length and the fabric's own stretch, load ÷ stiffness in the bit's direction (the usual rule for woven sheets: warp,
 * weft and shear share the pull by the angle to the grain). Never past the fabric's lock-up stretch.
 */
export function hangingLength(x: number, y: number, load: number, { warpStiffness, weftStiffness, shearStiffness, weftLimit, warpLimit }: FabricPreset): number {
  const squared = x * x + y * y;
  if (squared === 0) return 0;
  const weft = (x * x) / squared, warp = (y * y) / squared;
  const give = warp ** 2 / warpStiffness + weft ** 2 / weftStiffness + (warp * weft) / shearStiffness;
  return Math.sqrt(squared) * (1 + Math.min(load * give, Math.max(weftLimit, warpLimit) - 1));
}
