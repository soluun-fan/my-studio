import { CANVAS_GAP_CM } from "@/lib/constants";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { armholeLength } from "./armholeLength";
import { calcBodiceBlock } from "./calcBodiceBlock";
import { draftBodice } from "./draftBodice";
import { draftNeckband } from "./draftNeckband";
import { draftSleeve } from "./draftSleeve";
import { finishPiece } from "./finishPiece";
import { flattenOutline } from "./flattenOutline";
import { necklineSeamLength } from "./necklineSeamLength";
import { polylineLength } from "./polylineLength";
import { PUFF_SLEEVE } from "./puffSleeve";
import { seamMismatch } from "./seamMismatch";
import { sleeveStyleOf } from "./sleeveStyleOf";

/**
 * Drafts all pieces and lays them out on the canvas (cm): front, back and sleeve in a row,
 * the neckband under the sleeve.
 */
export function draftTeePattern(spec: GarmentSpec): DraftedPattern {
  const block = calcBodiceBlock(spec);
  const allowance = spec.style.seamAllowance;
  const front = draftBodice(block, "front", spec.style.neckline);
  const back = draftBodice(block, "back", spec.style.neckline);
  const sleeve = draftSleeve(block, spec);
  // Half pieces cut on the fold: the full neckline is twice front + back.
  const necklineLength = 2 * (necklineSeamLength(front) + necklineSeamLength(back));
  const neckband = finishPiece(draftNeckband(necklineLength), allowance);

  let cursorX = CANVAS_GAP_CM;
  let height = 0;
  const rowPieces = [front, back, sleeve].map((draft) => {
    const piece = finishPiece(draft, allowance);
    const pieceWidth = piece.bounds.maxX - piece.bounds.minX;
    const pieceHeight = piece.bounds.maxY - piece.bounds.minY;
    piece.origin = { x: cursorX, y: CANVAS_GAP_CM };
    if (piece.id === "sleeve") {
      neckband.origin = { x: cursorX, y: CANVAS_GAP_CM + pieceHeight + CANVAS_GAP_CM };
      const bandWidth = neckband.bounds.maxX - neckband.bounds.minX;
      const bandHeight = neckband.bounds.maxY - neckband.bounds.minY;
      cursorX += Math.max(pieceWidth, bandWidth) + CANVAS_GAP_CM;
      height = Math.max(height, pieceHeight + CANVAS_GAP_CM + bandHeight);
    } else {
      cursorX += pieceWidth + CANVAS_GAP_CM;
      height = Math.max(height, pieceHeight);
    }
    return piece;
  });

  return {
    pieces: [...rowPieces, neckband],
    width: cursorX,
    height: height + CANVAS_GAP_CM * 2,
    armholeLength: armholeLength(block, "front") + armholeLength(block, "back"),
    sleeveCapLength: polylineLength(flattenOutline(sleeve.start, sleeve.outline.slice(0, 2)).points),
    ...(sleeveStyleOf(spec) === "puff" && { capGather: PUFF_SLEEVE.gather }),
    necklineLength,
    neckbandLength: neckband.dimensions.find((dimension) => dimension.kind === "bandLength")?.value ?? 0,
    seamMismatch: seamMismatch(front, back),
  };
}
