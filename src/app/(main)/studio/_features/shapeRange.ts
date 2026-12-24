import { ADDED_PART_LIMITS } from "@/lib/pattern/addedPartLimits";
import { garmentKind } from "@/lib/pattern/garmentKind";
import { KIND_MEASUREMENT_FIELDS } from "@/lib/pattern/kindMeasurementFields";
import { measurementOf } from "@/lib/pattern/measurementOf";
import type { GarmentSpec } from "@/types/pattern";
import type { ShapeKey, ShapeRange, ShapeTarget } from "@/types/shaping";
import { fullnessKey } from "./fullnessKey";

/** Lengths move in half centimetres, as a tape is read; fullness in twentieths. */
const CM = 0.5, RATIO = 0.05, TENTH = 0.1;

/** A number of the garment that can be pulled, with how far it goes; null when this target has no such number. */
export function shapeRange(spec: GarmentSpec, target: ShapeTarget, key: ShapeKey): ShapeRange | null {
  if (target.kind !== "part") {
    if (key !== "long") return null;
    const field = KIND_MEASUREMENT_FIELDS[garmentKind(spec)].find((one) => one.key === target.kind);
    return field ? { value: measurementOf(spec.measurements, field.key), min: field.min, max: field.max, step: CM } : null;
  }
  const part = spec.addedParts?.find(({ id }) => id === target.id);
  if (!part) return null;
  if (part.kind === "patch") {
    const { width, depth } = ADDED_PART_LIMITS.patch;
    return key === "long" ? { value: part.depth, ...depth, step: CM } : key === "wide" ? { value: part.width, ...width, step: CM } : null;
  }
  // D-73: a binding is made wider or narrower as it shows; knot buttons are counted.
  if (part.kind === "binding") return key === "wide" ? { value: part.width, ...ADDED_PART_LIMITS.binding.width, step: TENTH } : null;
  if (part.kind === "knots") return key === "count" ? { value: part.count, ...ADDED_PART_LIMITS.knots.count, step: 1 } : null;
  const full = fullnessKey(part), { edge } = ADDED_PART_LIMITS;
  return key === "long" ? { value: part.depth, ...edge.depth, step: CM } : key === "full" ? { value: part[full], ...edge[full], step: RATIO } : null;
}
