import type { DraftedPattern, GarmentSpec, PieceDraft } from "@/types/pattern";
import { calcJacketBlock } from "./calcJacketBlock";
import { COLLAR_CM } from "./collarSizes";
import { draftCollar } from "./draftCollar";
import { draftCuff } from "./draftCuff";
import { draftHood } from "./draftHood";
import { draftJacketBody } from "./draftJacketBody";
import { draftJacketFacing } from "./draftJacketFacing";
import { draftJacketSleeve } from "./draftJacketSleeve";
import { draftPlacket } from "./draftPlacket";
import { draftPocket } from "./draftPocket";
import { draftStrip } from "./draftStrip";
import { edgeLength } from "./edgeLength";
import { finishPiece } from "./finishPiece";
import { layoutPieces } from "./layoutPieces";
import { openFront } from "./openFront";
import { RIB_CUFF } from "./ribCuff";
import { seamMismatch } from "./seamMismatch";
import { withPocketGuide } from "./withPocketGuide";

/**
 * A rib hem band's length against the hem it is stretched onto, and the cuffs' against the sleeve hem (the tee's 0.8 gathered
 * a woven sleeve so tightly that the bomber's poplin sleeve folded through itself above the cuff: 7 crossings, none at 0.85).
 * TODO(pattern-maker): ours, the studio neckband's share.
 */
const HEM_BAND_SHARE = 0.85;

/**
 * A casual jacket (D-60): the flat overgarment block (ALD p.142), its front open all the way down centre front and cut as a pair. A
 * zip fills the opening, or, with buttons, two folded straps as the polo's (D-49) carried down to the hem. The neck takes the
 * studio's stand, shirt or polo collar, a hood, or a rib band; sleeves are the block's own. `hasCuffs` gives it rib at hem and sleeve ends. No lapels, darts or lining.
 */
export function draftJacketPattern(spec: GarmentSpec): DraftedPattern {
  const { style: { seamAllowance, collar, closure, hasPocket, hasCuffs = false }, measurements } = spec;
  const rib = hasCuffs ? RIB_CUFF.finished : 0, block = calcJacketBlock(spec), isZip = closure === "zip";
  // 0–3 of the sleeve is the back armscye; the pitch points it gives are notched the same distance up the armscyes.
  const armscye = edgeLength(draftJacketBody(block, "back", 0), "armhole");
  const { draft: sleeve, pitch } = draftJacketSleeve(block, armscye, measurements.sleeve, rib);
  const back = draftJacketBody(block, "back", pitch.back, hasCuffs), whole = draftJacketBody(block, "front", pitch.front, hasCuffs);
  const front = openFront(whole, (isZip ? COLLAR_CM.zipWidth : COLLAR_CM.placketWidth) / 2);
  const [backNeck, frontNeck, wholeNeck] = [edgeLength(back, "neck"), edgeLength(front, "neck"), edgeLength(whole, "neck")];
  // A collar is sewn on over the zip's or straps' tops to centre front; a hood ends at the front edges.
  const isHood = collar === "hood", necklineLength = 2 * (backNeck + (isHood ? frontNeck : wholeNeck));
  const neckFinish: PieceDraft[] = isHood ? [draftHood(necklineLength / 2, backNeck)] : draftCollar(collar ?? "henley", necklineLength);
  const opening = isZip ? draftJacketFacing(front) : draftPlacket(edgeLength(front, "placket") + rib);
  // A bomber's ribs: a band round the hem between the front edges, whose zip or straps run on down it, and one round each sleeve end.
  const hemRound = 2 * (edgeLength(back, "hem") + edgeLength(front, "hem"));
  const ribs = hasCuffs ? [draftStrip("hemBand", hemRound * HEM_BAND_SHARE, rib, true), draftCuff(edgeLength(sleeve, "hem"), measurements.sleeve, HEM_BAND_SHARE)] : [];
  const drafts = [back, hasPocket ? withPocketGuide(front) : front, sleeve, ...neckFinish, opening, ...(hasPocket ? [draftPocket(whole)] : []), ...ribs];
  const pieces = drafts.map((draft) => finishPiece(draft, seamAllowance));
  return {
    pieces,
    ...layoutPieces(pieces),
    armholeLength: edgeLength(back, "armhole") + edgeLength(front, "armhole"),
    sleeveCapLength: edgeLength(sleeve, "capBack") + edgeLength(sleeve, "capFront"),
    necklineLength,
    neckbandLength: necklineLength,
    seamMismatch: seamMismatch(front, back),
  };
}
