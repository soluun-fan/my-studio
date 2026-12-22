import type { FabricPrint } from "@/types/fabric";
import type { ClothPieceId } from "@/types/freePiece";
import type { DraftedPattern } from "@/types/pattern";
import type { PrintPlan } from "@/types/prints";
import { pieceAnchors } from "./pieceAnchors";
import { PRINT_REPEATS } from "./printRepeats";

/** Where the print starts on each piece (cm, added to the piece's own x and y), and how it was set: `isMatched` for the fabric it costs. */
export type PrintOffset = { dx: number; dy: number; isMatched: boolean };

const wrap = (x: number, period: number) => ((x % period) + period) % period;

/**
 * How the print is laid on each piece so it matches at the main seams (D-72): a fold or the centre of a pair sits on the print's
 * mirror line (a stripe's or motif's middle), so the piece is symmetric and a centre back seam meets itself; every side seam's
 * top (the underarm, a skirt's waist) meets the same stripe as the first piece's, so stripes and checks run on across the side
 * seams and from the body into the sleeve at the underarm. A level fold (the deel's shoulder) takes the print's level mirror line.
 * Nothing moves for a plain cloth, a print without a repeat that way, or when matching is turned off.
 */
export function printOffsets(pattern: DraftedPattern, print: FabricPrint, plan: PrintPlan | undefined): Partial<Record<ClothPieceId, PrintOffset>> {
  const repeat = PRINT_REPEATS[print];
  if (print === "plain" || plan?.isUnmatched) return {};
  const u = repeat.u / 10, v = repeat.v / 10, mirrorU = repeat.mirrorU / 10, mirrorV = repeat.mirrorV / 10;
  const anchored = pattern.pieces.map((piece) => ({ piece, anchors: pieceAnchors(piece) }));
  const reference = anchored.find(({ piece, anchors }) => anchors.side && /front/i.test(piece.id)) ?? anchored.find(({ anchors }) => anchors.side);
  const offsets: Partial<Record<ClothPieceId, PrintOffset>> = {};
  for (const { piece, anchors } of anchored) {
    const dx = u > 0 && anchors.foldX !== undefined ? wrap(mirrorU - anchors.foldX, u) : 0;
    let dy = 0, isMatched = dx !== 0;
    if (v > 0 && anchors.foldY !== undefined) [dy, isMatched] = [wrap(mirrorV - anchors.foldY, v), true];
    else if (v > 0 && anchors.side && reference?.anchors.side) [dy, isMatched] = [wrap(reference.anchors.side.y - anchors.side.y, v), true];
    if (isMatched || dx !== 0) offsets[piece.id] = { dx, dy, isMatched };
  }
  return offsets;
}
