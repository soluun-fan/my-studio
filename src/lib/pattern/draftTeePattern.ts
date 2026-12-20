import { CANVAS_GAP_CM } from "@/lib/constants";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { armholeLength } from "./armholeLength";
import { calcBodiceBlock } from "./calcBodiceBlock";
import { draftBodice } from "./draftBodice";
import { draftNeckband } from "./draftNeckband";
import { draftPlacket } from "./draftPlacket";
import { draftPocket } from "./draftPocket";
import { draftCollar } from "./draftCollar";
import { draftSleeve } from "./draftSleeve";
import { finishPiece } from "./finishPiece";
import { flattenOutline } from "./flattenOutline";
import { necklineSeamLength } from "./necklineSeamLength";
import { polylineLength } from "./polylineLength";
import { PUFF_SLEEVE } from "./puffSleeve";
import { seamMismatch } from "./seamMismatch";
import { sleeveStyleOf } from "./sleeveStyleOf";
import { withPlacketOpening } from "./withPlacketOpening";
import { withPocketGuide } from "./withPocketGuide";

/**
 * Drafts all pieces and lays them out on the canvas (cm): front, back and sleeve in a row, the neckband (or a collar and its
 * placket, and a chest pocket) under the sleeve. A collar sits on the crew neckline.
 */
export function draftTeePattern(spec: GarmentSpec): DraftedPattern {
  const block = calcBodiceBlock(spec);
  const allowance = spec.style.seamAllowance;
  const { collar, closure, hasPocket } = spec.style;
  const neckline = collar ? "crew" : spec.style.neckline;
  const front = draftBodice(block, "front", neckline, false, spec.style);
  const drafted = draftBodice(block, "back", neckline, false, spec.style);
  // P2.2: a woven neck smaller than the head opens down a zip at centre back, cut as the quarter zip's opening (D-53).
  const back = spec.style.backZip && !collar ? withPlacketOpening(drafted, "zip") : drafted;
  const sleeve = draftSleeve(block, spec);
  // Half pieces cut on the fold: the full neckline is twice front + back.
  const necklineLength = 2 * (necklineSeamLength(front) + necklineSeamLength(drafted));
  const [neckband, ...extras] = (collar ? [...draftCollar(collar, necklineLength), ...(closure === "zip" ? [] : [draftPlacket()])] : [draftNeckband(necklineLength)])
    .concat(hasPocket ? [draftPocket(front)] : [])
    .map((draft) => finishPiece(draft, allowance));
  const opened = collar ? withPlacketOpening(front, closure) : front;

  let cursorX = CANVAS_GAP_CM;
  let height = 0;
  const rowPieces = [hasPocket ? withPocketGuide(opened) : opened, back, sleeve].map((draft) => {
    const piece = finishPiece(draft, allowance);
    const pieceWidth = piece.bounds.maxX - piece.bounds.minX;
    const pieceHeight = piece.bounds.maxY - piece.bounds.minY;
    piece.origin = { x: cursorX, y: CANVAS_GAP_CM };
    if (piece.id === "sleeve") {
      let stacked = pieceHeight, widest = pieceWidth;
      for (const band of [neckband, ...extras]) {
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
    pieces: [...rowPieces, neckband, ...extras],
    width: cursorX,
    height: height + CANVAS_GAP_CM * 2,
    armholeLength: armholeLength(block, "front") + armholeLength(block, "back"),
    sleeveCapLength: polylineLength(flattenOutline(sleeve.start, sleeve.outline.slice(0, 2)).points),
    ...(sleeveStyleOf(spec) === "puff" && { capGather: PUFF_SLEEVE.gather }),
    necklineLength,
    neckbandLength: neckband.dimensions.find((dimension) => dimension.kind === "bandLength")?.value ?? 0,
    seamMismatch: seamMismatch(front, drafted),
  };
}
