import { CANVAS_GAP_CM } from "@/lib/constants";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { calcBodiceBlock } from "./calcBodiceBlock";
import { draftCuff } from "./draftCuff";
import { draftNeckband } from "./draftNeckband";
import { draftPlacket } from "./draftPlacket";
import { draftPocket } from "./draftPocket";
import { draftCollar } from "./draftCollar";
import { draftHood } from "./draftHood";
import { finishPiece } from "./finishPiece";
import { isCuffed } from "./isCuffed";
import { necklineSeamLength } from "./necklineSeamLength";
import { plainSleeveTaper } from "./plainSleeveTaper";
import { PUFF_SLEEVE } from "./puffSleeve";
import { seamMismatch } from "./seamMismatch";
import { sleeveStyleOf } from "./sleeveStyleOf";
import { teeTopPieces } from "./teeTopPieces";
import { withPlacketOpening } from "./withPlacketOpening";
import { withPocketGuide } from "./withPocketGuide";

/**
 * Drafts all pieces and lays them out on the canvas (cm): front, back and sleeve in a row, the neckband (or a collar and its
 * placket, or a hood, a chest pocket and any cuffs) under the sleeve. A collar sits on the crew neckline, a hood on the wider one of a hoodie (`calcBodiceBlock`).
 */
export function draftTeePattern(spec: GarmentSpec): DraftedPattern {
  const block = calcBodiceBlock(spec);
  const allowance = spec.style.seamAllowance;
  const { collar, closure, hasPocket } = spec.style;
  const neckline = collar ? "crew" : spec.style.neckline;
  const { front, back: drafted, sleeve, necklineLength, armholeLength, sleeveCapLength } = teeTopPieces(block, spec, neckline);
  // P2.2: a woven neck smaller than the head opens down a zip at centre back, cut as the quarter zip's opening (D-53).
  const back = spec.style.backZip && !collar ? withPlacketOpening(drafted, "zip") : drafted;
  // A hood (D-58) is sewn to the whole neckline, so it takes the neckband's place and needs no opening.
  const isHood = collar === "hood";
  const neckFinish = isHood ? [draftHood(necklineLength / 2, necklineSeamLength(drafted))]
    : collar ? [...draftCollar(collar, necklineLength), ...(closure === "zip" ? [] : [draftPlacket()])] : [draftNeckband(necklineLength)];
  const [neckband, ...extras] = neckFinish.concat(hasPocket ? [draftPocket(front)] : []).map((draft) => finishPiece(draft, allowance));
  const opened = collar && !isHood ? withPlacketOpening(front, closure) : front;

  // Cuffs (E1) as wide round as the sleeve's hem (its last segment but one, from the front underarm seam's end to the back's).
  const [frontHem, backHem] = [sleeve.outline.at(-3)!.to, sleeve.outline.at(-2)!.to];
  const hemWidth = frontHem.x - backHem.x, sleeveLength = sleeve.dimensions.find(({ kind }) => kind === "length")!.value;
  // A bishop's full hem is gathered into the cuff a plain sleeve of its length would have.
  const cuffOn = sleeveStyleOf(spec) === "bishop" ? hemWidth * plainSleeveTaper(sleeveLength) : hemWidth;
  const cuff = isCuffed(spec) ? finishPiece(draftCuff(cuffOn, sleeveLength), allowance) : undefined;

  let cursorX = CANVAS_GAP_CM;
  let height = 0;
  const rowPieces = [hasPocket ? withPocketGuide(opened) : opened, back, sleeve].map((draft) => {
    const piece = finishPiece(draft, allowance);
    const pieceWidth = piece.bounds.maxX - piece.bounds.minX;
    const pieceHeight = piece.bounds.maxY - piece.bounds.minY;
    piece.origin = { x: cursorX, y: CANVAS_GAP_CM };
    if (piece.id === "sleeve") {
      let stacked = pieceHeight, widest = pieceWidth;
      for (const band of [neckband, ...extras, ...(cuff ? [cuff] : [])]) {
        band.origin = { x: cursorX, y: CANVAS_GAP_CM + stacked + CANVAS_GAP_CM };
        stacked = stacked + CANVAS_GAP_CM + (band.bounds.maxY - band.bounds.minY);
        widest = Math.max(widest, band.bounds.maxX - band.bounds.minX);
      }
      cursorX += widest + CANVAS_GAP_CM;
      height = Math.max(height, stacked);
    } else {
      cursorX += pieceWidth + CANVAS_GAP_CM;
      height = Math.max(height, pieceHeight);
    }
    return piece;
  });

  return {
    pieces: [...rowPieces, neckband, ...extras, ...(cuff ? [cuff] : [])],
    width: cursorX,
    height: height + CANVAS_GAP_CM * 2,
    armholeLength,
    sleeveCapLength,
    ...(sleeveStyleOf(spec) === "puff" && { capGather: PUFF_SLEEVE.gather }),
    necklineLength,
    neckbandLength: isHood ? necklineLength : neckband.dimensions.find((dimension) => dimension.kind === "bandLength")?.value ?? 0,
    seamMismatch: seamMismatch(front, drafted),
  };
}
