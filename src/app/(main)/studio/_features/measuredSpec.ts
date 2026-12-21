import { figureLadder } from "@/lib/mannequin/figureLadder";
import { withWholeLength } from "@/lib/parts/withWholeLength";
import { garmentKind } from "@/lib/pattern/garmentKind";
import { hemLengthCm } from "@/lib/pattern/hemLengthCm";
import { sleeveLengthCm } from "@/lib/pattern/sleeveLengthCm";
import type { GarmentSpec } from "@/types/pattern";
import type { HemPosition } from "@/types/photo";

/**
 * The spec with the lengths a photo measured: the hem and the sleeve end placed on the studio's starting figure (the woman's
 * body, fitted to the spec's measurements), rounded to 0.5 cm and kept in the garment's range. A garment without a sleeve
 * field (skirt, trousers) keeps only the length. The spec as it was if the figure cannot be made.
 */
export function measuredSpec(spec: GarmentSpec, hem: HemPosition | null, sleeveAt: number | null, top: HemPosition | null = null): GarmentSpec {
  if (!hem && sleeveAt === null) return spec;
  const kind = garmentKind(spec);
  try {
    const ladder = figureLadder(spec.measurements, "female");
    // What the photo shows is the whole garment, a hem ruffle or a bell cuff included.
    const hemmed = hem ? withWholeLength(spec, "length", hemLengthCm(kind, hem, ladder, top)) : spec;
    return sleeveAt === null ? hemmed : withWholeLength(hemmed, "sleeve", sleeveLengthCm(sleeveAt, ladder));
  } catch {
    return spec;
  }
}
