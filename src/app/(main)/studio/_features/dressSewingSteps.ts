import { hasDressWaistSeam } from "@/lib/pattern/hasDressWaistSeam";
import type { Dictionary } from "@/types/i18n";
import type { GarmentSpec, SewingStep } from "@/types/pattern";

/**
 * The order a knit dress is sewn in for its style: an off-shoulder top has no shoulders, neckband or armholes but a top band;
 * sleeves (D-57) are set in flat as on a tee, in place of the armhole bands, and closed with the sides; a waist seam (a skirt cut
 * on its own, a sash or a peplum) closes bodice and skirt apart and joins them, gathering a gathered skirt first; a half or full
 * circle skirt is left to drop and levelled before its narrow hem.
 */
export function dressSewingSteps(spec: Pick<GarmentSpec, "style" | "addedParts">, { dressSteps: steps, steps: teeSteps, skirtShapeSteps: shape }: Pick<Dictionary["sewing"], "dressSteps" | "steps" | "skirtShapeSteps">): SewingStep[] {
  const { style } = spec;
  const isOffShoulder = style.neckline === "offShoulder";
  const sleeve = isOffShoulder ? "none" : (style.dressSleeve ?? "none"), isSleeved = sleeve !== "none";
  const hasWaistSeam = hasDressWaistSeam(spec);
  const top = isOffShoulder ? [] : [steps.shoulders, style.backZip ? steps.backZip : steps.neckband, isSleeved ? teeSteps.sleeves : steps.armholes];
  const body = hasWaistSeam
    ? [isSleeved ? steps.sleevedBodiceSides : steps.bodiceSides, ...(style.skirt === "gathered" ? [steps.gather] : []), steps.waist]
    : [isSleeved ? steps.sleevedSides : steps.sides];
  return [
    isSleeved ? steps.prepareSleeved : steps.prepare,
    ...top,
    ...body,
    ...(isOffShoulder ? [steps.topBand] : []),
    ...(style.hasSash ? [steps.sash] : []),
    ...(isSleeved ? [sleeve !== "short" ? teeSteps.sleeveHemLong : teeSteps.sleeveHemShort] : []),
    // A half or full circle skirt hangs and is levelled, then takes a narrow hem, as a circle skirt does (D-81, GEO §6).
    ...(hasWaistSeam && (style.skirt === "flared" || style.skirt === "circle") ? [shape.level, shape.hemNarrow] : [steps.hem]),
  ];
}
