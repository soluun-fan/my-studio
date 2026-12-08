import { KIND_DEFAULT_LENGTH_CM } from "@/lib/constants";
import type { GarmentKind, GarmentSpec } from "@/types/pattern";
import { garmentKind } from "./garmentKind";

/** Switches the spec to another garment; the length restarts at that garment's usual length (a tee's 70 cm is no skirt). */
export function applyGarmentKind(spec: GarmentSpec, kind: GarmentKind): GarmentSpec {
  if (garmentKind(spec) === kind) return spec;
  return { ...spec, kind, measurements: { ...spec.measurements, length: KIND_DEFAULT_LENGTH_CM[kind] } };
}
