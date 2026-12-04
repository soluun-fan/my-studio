import { CAP_EASE_OK_CM, NECKBAND_SHARE_OK, SEAM_MATCH_TOLERANCE_CM } from "@/lib/constants";
import type { DraftedPattern } from "@/types/pattern";

/** Allow for rounding: the band is drafted at exactly 85%, which must not read as a hair under. */
const SHARE_SLACK = 0.002;

/**
 * The pattern's fit checks: sleeve cap ease over the armhole, the rib neckband as a share of the neckline it is sewn
 * into (85–90% for rib), and whether the front and back shoulder and side seams are the same length.
 */
export function patternChecks(pattern: DraftedPattern) {
  const capEase = pattern.sleeveCapLength - pattern.armholeLength;
  const bandShare = pattern.necklineLength > 0 ? pattern.neckbandLength / pattern.necklineLength : 0;
  return {
    capEase,
    isCapEaseOk: capEase >= CAP_EASE_OK_CM.min && capEase <= CAP_EASE_OK_CM.max,
    bandShare,
    isBandOk: bandShare >= NECKBAND_SHARE_OK.min - SHARE_SLACK && bandShare <= NECKBAND_SHARE_OK.max + SHARE_SLACK,
    seamGap: pattern.seamMismatch,
    isSeamOk: pattern.seamMismatch <= SEAM_MATCH_TOLERANCE_CM,
  };
}
