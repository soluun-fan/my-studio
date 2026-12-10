import { figureLadder } from "@/lib/mannequin/figureLadder";
import { garmentKind } from "@/lib/pattern/garmentKind";
import { hemLengthCm } from "@/lib/pattern/hemLengthCm";
import { KIND_MEASUREMENT_FIELDS } from "@/lib/pattern/kindMeasurementFields";
import type { GarmentSpec } from "@/types/pattern";
import type { HemPosition } from "@/types/photo";

/**
 * The spec with the length a photo measured: the hem placed on the studio's starting figure (the woman's body, fitted to the
 * spec's measurements), rounded to 0.5 cm and kept in the garment's range. The spec as it was if the figure cannot be made.
 */
export function measuredSpec(spec: GarmentSpec, hem: HemPosition): GarmentSpec {
  const kind = garmentKind(spec);
  const range = KIND_MEASUREMENT_FIELDS[kind].find(({ key }) => key === "length");
  if (!range) return spec;
  try {
    const cm = Math.round(hemLengthCm(kind, hem, figureLadder(spec.measurements, "female")) * 2) / 2;
    return { ...spec, measurements: { ...spec.measurements, length: Math.min(range.max, Math.max(range.min, cm)) } };
  } catch {
    return spec;
  }
}
