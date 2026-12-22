import { figureLadder } from "@/lib/mannequin/figureLadder";
import { garmentKind } from "@/lib/pattern/garmentKind";
import { hemLengthCm } from "@/lib/pattern/hemLengthCm";
import { KIND_MEASUREMENT_FIELDS } from "@/lib/pattern/kindMeasurementFields";
import { sleeveLengthCm } from "@/lib/pattern/sleeveLengthCm";
import type { GarmentSpec, MeasurementKey, StyleOptions } from "@/types/pattern";
import type { HemPosition } from "@/types/photo";

/**
 * The spec with the lengths a photo measured: the hem and the sleeve end placed on the studio's starting figure (the woman's
 * body, fitted to the spec's measurements), rounded to 0.5 cm and kept in the garment's range. A garment without a sleeve
 * field (skirt, trousers) keeps only the length; a sleeved dress has two sleeve lengths (D-57), so it takes the one the photo shows. The spec as it was if the figure cannot be made.
 */
export function measuredSpec(spec: GarmentSpec, hem: HemPosition | null, sleeveAt: number | null, top: HemPosition | null = null): GarmentSpec {
  if (!hem && sleeveAt === null) return spec;
  const kind = garmentKind(spec);
  const fields = KIND_MEASUREMENT_FIELDS[kind];
  const fit = (key: MeasurementKey, cm: number) => {
    const range = fields.find((field) => field.key === key);
    return range ? { [key]: Math.min(range.max, Math.max(range.min, Math.round(cm * 2) / 2)) } : {};
  };
  try {
    const ladder = figureLadder(spec.measurements, "female");
    const length = hem ? fit("length", hemLengthCm(kind, hem, ladder, top)) : {};
    const sleeve = sleeveAt === null ? {} : fit("sleeve", sleeveLengthCm(sleeveAt, ladder));
    const { dressSleeve } = spec.style;
    // Past the elbow is a long sleeve, as a three-quarter one read by name is. A dress opened sleeveless stays so.
    const isSleevedDress = kind === "dress" && sleeveAt !== null && dressSleeve !== undefined && dressSleeve !== "none";
    const style: StyleOptions = isSleevedDress ? { ...spec.style, dressSleeve: sleeveAt > 1 ? "long" : "short" } : spec.style;
    return { ...spec, style, measurements: { ...spec.measurements, ...length, ...sleeve } };
  } catch {
    return spec;
  }
}
