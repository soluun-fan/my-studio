import { SASH_WIDTHS_CM } from "@/lib/pattern/sashWidths";
import type { GarmentSpec } from "@/types/pattern";
import type { TrimNotion } from "@/types/trimNotion";

/** How far (cm) a bought belt passes its round, for the buckle and its holes. Ours: TODO(pattern-maker). */
const OVERLAP_CM = 25;

/**
 * A dress's or deel's sash worn as a leather or silver-plated belt (D-91) is bought, not sewn: one strap as wide as the sash and
 * its waist round plus the overlap, listed beside the fabric needed. Nothing for a cloth sash, a cord or a corset band.
 */
export function sashNotions(spec: GarmentSpec, names: { leather: string; plates: string }): TrimNotion[] {
  const { hasSash, beltKind, sashWidth = "narrow" } = spec.style;
  if (!hasSash || (beltKind !== "leather" && beltKind !== "plates")) return [];
  return [{ kind: "strap", name: names[beltKind], widthCm: SASH_WIDTHS_CM[sashWidth], lengthCm: Math.round(spec.measurements.waist + OVERLAP_CM), allowanceCm: 0, isBought: true }];
}
