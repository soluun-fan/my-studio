import { withPartChanged } from "@/lib/pattern/withPartChanged";
import type { GarmentSpec } from "@/types/pattern";
import type { ShapeKey, ShapeTarget } from "@/types/shaping";
import { fullnessKey } from "./fullnessKey";
import { shapeRange } from "./shapeRange";

/** The spec with one number of the target set, on its step and inside its range; the same spec when nothing changes. */
export function withShape(spec: GarmentSpec, target: ShapeTarget, key: ShapeKey, wanted: number): GarmentSpec {
  const range = shapeRange(spec, target, key);
  if (!range) return spec;
  const steps = Math.round(1 / range.step);
  const value = Math.min(range.max, Math.max(range.min, Math.round(wanted * steps) / steps));
  if (value === range.value) return spec;
  if (target.kind !== "part") return { ...spec, measurements: { ...spec.measurements, [target.kind]: value } };
  if (key !== "full") return withPartChanged(spec, target.id, key === "long" ? { depth: value } : { width: value });
  const part = spec.addedParts?.find(({ id }) => id === target.id);
  if (part?.kind === "knots") return withPartChanged(spec, target.id, { count: value });
  return part?.kind === "edge" ? withPartChanged(spec, target.id, { [fullnessKey(part)]: value }) : spec;
}
