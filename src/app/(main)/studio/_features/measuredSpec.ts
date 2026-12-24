import { figureLadder } from "@/lib/mannequin/figureLadder";
import { withWholeLength } from "@/lib/parts/withWholeLength";
import { garmentKind } from "@/lib/pattern/garmentKind";
import { hemLengthCm } from "@/lib/pattern/hemLengthCm";
import { sleeveLengthCm } from "@/lib/pattern/sleeveLengthCm";
import type { GarmentSpec, StyleOptions } from "@/types/pattern";
import type { HemPosition } from "@/types/photo";
import { hasSleeveLength } from "@/lib/pattern/hasSleeveLength";

/**
 * The spec with the lengths a photo measured: the hem and the sleeve end placed on the studio's starting figure (the woman's
 * body, fitted to the spec's measurements), rounded to 0.5 cm and kept in the garment's range. A garment without a sleeve
 * field (skirt, trousers) keeps only the length; a sleeved dress has two sleeve lengths (D-57), so it takes the one the photo shows. The spec as it was if the figure cannot be made.
 */
export function measuredSpec(spec: GarmentSpec, hem: HemPosition | null, sleeveAt: number | null, top: HemPosition | null = null): GarmentSpec {
  if (!hem && sleeveAt === null) return spec;
  const kind = garmentKind(spec);
  try {
    const ladder = figureLadder(spec.measurements, "female");
    // What the photo shows is the whole garment, a hem ruffle or a bell cuff included.
    const hemmed = hem ? withWholeLength(spec, "length", hemLengthCm(kind, hem, ladder, top, spec.style.fit)) : spec;
    // Only a garment whose draft takes a sleeve length gets one (D-105): a хантааз's photo never gives it a sleeve.
    const measured = sleeveAt === null || !hasSleeveLength(kind) ? hemmed : withWholeLength(hemmed, "sleeve", sleeveLengthCm(sleeveAt, ladder));
    const { dressSleeve } = spec.style;
    // Past the elbow is a long sleeve, unless read by name as three-quarter (D-81). A dress opened sleeveless stays so.
    const isSleevedDress = kind === "dress" && sleeveAt !== null && dressSleeve !== undefined && dressSleeve !== "none";
    const style: StyleOptions = isSleevedDress ? { ...measured.style, dressSleeve: sleeveAt > 1 ? (dressSleeve === "threeQuarter" ? dressSleeve : "long") : "short" } : measured.style;
    return { ...measured, style };
  } catch {
    return spec;
  }
}
