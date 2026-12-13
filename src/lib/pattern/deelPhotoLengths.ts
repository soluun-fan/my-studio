import { deelInputSchema } from "@/lib/deel/deelInputSchema";
import type { FigureLadder } from "@/lib/mannequin/figureLadder";
import type { DeelMeasurementsCm } from "@/types/deel";
import type { HemPosition } from "@/types/photo";
import { hemLengthCm } from "./hemLengthCm";

/** A deel sleeve seen at the wrist goes on to the base of the thumb (its measuring point, docs/drafting/deel.md §1): this much (m) more. */
const WRIST_TO_THUMB = 0.03;
const AT_WRIST = 1.95;

const { shape } = deelInputSchema.shape.measurements;
const inRange = (cm: number, { minValue, maxValue }: { minValue: number | null; maxValue: number | null }) =>
  Math.min(maxValue ?? cm, Math.max(minValue ?? cm, Math.round(cm * 2) / 2));

/**
 * The deel length and sleeve (cm) that put its hem and sleeve end where a photo shows them on this figure, by the deel's own
 * measuring: the length from the nape (the neck point the studio hangs garments from), the sleeve from the nape over the shoulder
 * point and down the arm. Only what the photo showed; each kept in the deel form's range.
 */
export function deelPhotoLengths(hem: HemPosition | null, sleeveAt: number | null, ladder: FigureLadder): Partial<Pick<DeelMeasurementsCm, "length" | "sleeve">> {
  const lengths: Partial<Pick<DeelMeasurementsCm, "length" | "sleeve">> = {};
  if (hem) lengths.length = inRange(hemLengthCm("deel", hem, ladder), shape.length);
  if (sleeveAt !== null) {
    const along = Math.min(2, Math.max(0, sleeveAt)), { upper, fore } = ladder.arm;
    const arm = along >= AT_WRIST ? upper + fore + WRIST_TO_THUMB : along <= 1 ? along * upper : upper + (along - 1) * fore;
    lengths.sleeve = inRange((ladder.shoulderOut + arm) * 100, shape.sleeve);
  }
  return lengths;
}
