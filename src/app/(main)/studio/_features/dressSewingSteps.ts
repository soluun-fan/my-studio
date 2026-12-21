import { hasDressWaistSeam } from "@/lib/pattern/hasDressWaistSeam";
import type { Dictionary } from "@/types/i18n";
import type { GarmentSpec, SewingStep } from "@/types/pattern";

/**
 * The order a knit dress is sewn in for its style: an off-shoulder top has no shoulders, neckband or armholes but a top band;
 * a waist seam (a skirt cut on its own, a sash or a peplum) closes bodice and skirt apart and joins them, gathering a gathered skirt first.
 */
export function dressSewingSteps(spec: Pick<GarmentSpec, "style" | "addedParts">, steps: Dictionary["sewing"]["dressSteps"]): SewingStep[] {
  const { style } = spec;
  const isOffShoulder = style.neckline === "offShoulder";
  const hasWaistSeam = hasDressWaistSeam(spec);
  const top = isOffShoulder ? [] : [steps.shoulders, style.backZip ? steps.backZip : steps.neckband, steps.armholes];
  const body = hasWaistSeam
    ? [steps.bodiceSides, ...(style.skirt === "gathered" ? [steps.gather] : []), steps.waist]
    : [steps.sides];
  return [
    steps.prepare,
    ...top,
    ...body,
    ...(isOffShoulder ? [steps.topBand] : []),
    ...(style.hasSash ? [steps.sash] : []),
    steps.hem,
  ];
}
