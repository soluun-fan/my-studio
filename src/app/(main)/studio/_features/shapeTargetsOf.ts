import type { GarmentSpec } from "@/types/pattern";
import type { ShapeTarget } from "@/types/shaping";
import { shapeRange } from "./shapeRange";

/** Everything on this garment that can be shaped by hand: its length, its sleeves if it has any, then its generated parts. */
export function shapeTargetsOf(spec: GarmentSpec): ShapeTarget[] {
  if (spec.isDrawnOnly) return [];
  const own: ShapeTarget[] = [{ kind: "length" }, { kind: "sleeve" }];
  return [...own.filter((target) => shapeRange(spec, target, "long")), ...(spec.addedParts ?? []).map(({ id }): ShapeTarget => ({ kind: "part", id }))];
}
