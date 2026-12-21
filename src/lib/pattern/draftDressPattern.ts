import { FIT_EASE } from "@/lib/constants";
import type { DraftedPattern, Fit, GarmentSpec } from "@/types/pattern";
import { armholeLength } from "./armholeLength";
import { calcBodiceBlock } from "./calcBodiceBlock";
import { draftArmholeBand } from "./draftArmholeBand";
import { draftBodice } from "./draftBodice";
import { draftDressSkirt } from "./draftDressSkirt";
import { draftNeckband } from "./draftNeckband";
import { draftOffShoulderBodice } from "./draftOffShoulderBodice";
import { draftStrip } from "./draftStrip";
import { finishPiece } from "./finishPiece";
import { layoutPieces } from "./layoutPieces";
import { necklineSeamLength } from "./necklineSeamLength";
import { hasDressWaistSeam } from "./hasDressWaistSeam";
import { seamMismatch } from "./seamMismatch";
import { withPlacketOpening } from "./withPlacketOpening";

/** Extra width at the hem (cm, per quarter) over the hip: slim is a straight shift, the others swing out as an A-line. */
const HEM_FLARE_CM: Record<Fit, number> = { slim: 1, regular: 8, oversized: 16 };
/** The off-the-shoulder top band (D-37): finished width (cm) and its length against the edge it is sewn to, like rib. */
const TOP_BAND_CM = 2.5;
const TOP_BAND_RATIO = 0.85;
/** The tie sash (D-38): finished width (cm) and each tail past the waist (cm). TODO(pattern-maker). */
const SASH_WIDTH_CM = 4;
const SASH_TAIL_CM = 45;

/**
 * A sleeveless knit dress: the tee bodice carried down to the hem and widened (straight skirt), or stopped at a waist seam
 * with a flared or gathered skirt sewn on (D-39). The neck is finished with the rib neckband; an off-the-shoulder bodice
 * (D-37) with an elastic top band instead. A sash (D-38) puts a waist seam in for it to cover, a part sewn at the waist one to be sewn into.
 */
export function draftDressPattern(spec: GarmentSpec): DraftedPattern {
  const tee = calcBodiceBlock(spec);
  const hipQuarter = (spec.measurements.hip + FIT_EASE[spec.style.fit] / 2) / 4;
  const block = { ...tee, hemHalf: Math.max(hipQuarter + HEM_FLARE_CM[spec.style.fit], tee.chestHalf) };
  const { neckline, skirt = "straight", hasSash = false, seamAllowance: allowance } = spec.style;
  const hasWaistSeam = hasDressWaistSeam(spec), isOffShoulder = neckline === "offShoulder";
  const [front, drafted] = (["front", "back"] as const).map((side) =>
    isOffShoulder ? draftOffShoulderBodice(block, side, hasWaistSeam) : draftBodice(block, side, neckline, hasWaistSeam));
  // P2.2: a woven neck smaller than the head opens down a zip at centre back (the quarter zip's opening, D-53).
  const back = spec.style.backZip && !isOffShoulder ? withPlacketOpening(drafted, "zip") : drafted;
  const skirtSize = { waistHalf: block.waistHalf, hemHalf: block.hemHalf, length: block.length - block.waistLevel };
  const skirts = hasWaistSeam ? (["front", "back"] as const).map((side) => draftDressSkirt(skirtSize, skirt, side)) : [];
  // Half pieces cut on the fold: the whole neckline (or top edge) is twice front + back.
  const necklineLength = 2 * (necklineSeamLength(front) + necklineSeamLength(drafted));
  const band = isOffShoulder ? draftStrip("topBand", necklineLength * TOP_BAND_RATIO, TOP_BAND_CM, true) : draftNeckband(necklineLength);
  const sash = hasSash ? [draftStrip("sash", spec.measurements.waist + 2 * SASH_TAIL_CM, SASH_WIDTH_CM, false)] : [];
  // Each armhole bound with a knit band (D-45); an off-the-shoulder top has no armholes.
  const armholeBands = isOffShoulder ? [] : [draftArmholeBand(armholeLength(block, "back"), armholeLength(block, "front"))];
  const pieces = [front, back, ...skirts, band, ...armholeBands, ...sash].map((draft) => finishPiece(draft, allowance));
  const size = layoutPieces(pieces);

  return {
    pieces,
    ...size,
    armholeLength: isOffShoulder ? 0 : armholeLength(block, "front") + armholeLength(block, "back"),
    sleeveCapLength: 0,
    necklineLength,
    neckbandLength: band.dimensions.find((dimension) => dimension.kind === "bandLength")?.value ?? 0,
    seamMismatch: seamMismatch(front, drafted),
  };
}
