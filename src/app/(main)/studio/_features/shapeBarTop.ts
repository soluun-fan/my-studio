import type { GarmentSpec } from "@/types/pattern";
import type { ShapeTarget } from "@/types/shaping";

/** How far down the 3D window (%) each edge is when the whole garment is framed: the bar's middle goes level with what it shapes. */
const LEVEL: Record<string, number> = { neckline: 34, armhole: 30, sleeveHem: 26, front: 46, back: 46, waist: 54, hem: 66 };

/** The bar's height in a wide 3D window (%), beside the part being shaped; a tier counts as on the edge its chain starts from. */
export function shapeBarTop(spec: GarmentSpec, target: ShapeTarget): number {
  if (target.kind !== "part") return target.kind === "sleeve" ? LEVEL.sleeveHem : LEVEL.hem;
  let on: string = target.id;
  for (const part of (spec.addedParts ?? []).toReversed()) if (part.id === on) on = part.on;
  return LEVEL[on] ?? LEVEL.hem;
}
