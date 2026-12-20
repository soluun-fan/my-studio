import type { Dictionary } from "@/types/i18n";
import type { SewingStep, StyleOptions } from "@/types/pattern";

/**
 * The order a knit dress is sewn in for its style: an off-shoulder top has no shoulders, neckband or armholes but a top band;
 * a waist seam (a skirt cut on its own or a sash) closes bodice and skirt apart and joins them, gathering a gathered skirt first.
 */
export function dressSewingSteps(style: StyleOptions, steps: Dictionary["sewing"]["dressSteps"]): SewingStep[] {
  const isOffShoulder = style.neckline === "offShoulder";
  const hasWaistSeam = (style.skirt ?? "straight") !== "straight" || Boolean(style.hasSash);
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
