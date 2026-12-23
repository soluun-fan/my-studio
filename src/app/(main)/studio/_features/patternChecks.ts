import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { CAP_EASE_OK_CM, CAP_EASE_WOVEN_OK_CM, HEAD_GIRTH_CM, NECKBAND_SHARE_OK, SEAM_MATCH_TOLERANCE_CM } from "@/lib/constants";
import type { FabricId } from "@/types/fabric";
import type { DraftedPattern } from "@/types/pattern";

/** Allow for rounding: the band is drafted at exactly 85%, which must not read as a hair under. */
const SHARE_SLACK = 0.002;

/**
 * The pattern's fit checks for the chosen fabric: sleeve cap ease over the armhole (knits need almost none, wovens
 * 1.5–3 cm), the neck, and whether the front and back shoulder and side seams are the same length. For a knit the neck
 * check is the rib band as a share of the neckline (85–90%); a woven band cannot stretch, so its finished opening (the
 * band's length) must pass over the head. A tee without a placket or zip cannot open, so a woven neck that is too small is an
 * error. A polo's collar is cut to the whole neckline (D-49) and its placket opens over the head, so both pass when it is (a quarter zip's too, D-53).
 */
export function patternChecks(pattern: DraftedPattern, material: FabricId) {
  const isKnit = FABRIC_PRESETS[material].construction === "knit";
  // A puff's planned gathers are not ease: only what is left over is checked.
  const capEase = pattern.sleeveCapLength - pattern.armholeLength - (pattern.capGather ?? 0);
  const easeRange = isKnit ? CAP_EASE_OK_CM : CAP_EASE_WOVEN_OK_CM;
  const bandShare = pattern.necklineLength > 0 ? pattern.neckbandLength / pattern.necklineLength : 0;
  const neckOpening = Math.min(pattern.neckbandLength, pattern.necklineLength);
  // A collar's opening (buttons or a zip, D-49 / D-53) is cut into the front's outline.
  const hasPlacket = pattern.pieces.some(({ outline }) => outline.some(({ edge }) => edge === "placket"));
  // A hood (D-58) is sewn to the whole neckline, as a collar is, but has no opening: a woven neck must still pass the head.
  const isWholeNeckline = hasPlacket || pattern.pieces.some(({ id }) => id === "hood");
  // A jacket's front (D-60) is cut open to the hem, a deel's laps over, a хантааз's энгэр buttons open (D-99): none goes on over the head.
  const isOpenFront = pattern.pieces.some(({ id, cut }) => id === "deelBody" || id === "vestOuterFront" || (id === "front" && cut === "pair"));
  return {
    isKnit,
    capEase,
    easeRange,
    isCapEaseOk: capEase >= easeRange.min && capEase <= easeRange.max,
    bandShare,
    isBandOk: isWholeNeckline ? Math.abs(bandShare - 1) <= SHARE_SLACK : bandShare >= NECKBAND_SHARE_OK.min - SHARE_SLACK && bandShare <= NECKBAND_SHARE_OK.max + SHARE_SLACK,
    neckOpening,
    /** Whether the garment goes on over the head at all; when not, its neck opening says nothing. */
    goesOverHead: !isOpenFront,
    isNeckOpeningOk: isOpenFront || hasPlacket || neckOpening >= HEAD_GIRTH_CM,
    seamGap: pattern.seamMismatch,
    isSeamOk: pattern.seamMismatch <= SEAM_MATCH_TOLERANCE_CM,
  };
}
