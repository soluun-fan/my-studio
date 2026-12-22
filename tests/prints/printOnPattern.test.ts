import { describe, expect, it } from "vitest";
import { printShareAt } from "@/app/(main)/studio/_features/printShareAt";
import { DEFAULT_SPEC } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { estimateYardage } from "@/lib/pattern/estimateYardage";
import { hemLevel } from "@/lib/prints/hemLevel";
import { motifPlacement } from "@/lib/prints/motifPlacement";
import { pieceAnchors } from "@/lib/prints/pieceAnchors";
import { printExtraCm } from "@/lib/prints/printExtraCm";
import { printOffsets } from "@/lib/prints/printOffsets";
import { withPrintRepeat } from "@/lib/prints/withPrintRepeat";
import type { FabricPrint } from "@/types/fabric";
import type { DraftedPattern } from "@/types/pattern";
import type { ClothPieceId } from "@/types/freePiece";

const tee = draftPattern(DEFAULT_SPEC);
const piece = (pattern: DraftedPattern, id: ClothPieceId) => pattern.pieces.find((each) => each.id === id)!;
/** The print's share at a frame point of a piece, as the 2D sheet and 3D cloth lay it. */
const shareOn = (pattern: DraftedPattern, id: ClothPieceId, print: FabricPrint, x: number, y: number) => {
  const offset = printOffsets(pattern, print, undefined)[id] ?? { dx: 0, dy: 0 };
  return printShareAt(print, (x + offset.dx) * 10, (y + offset.dy) * 10);
};

describe("prints on the pattern (D-72)", () => {
  it("stripes meet across the tee's side seams: front and back read the same along the whole seam from the underarm", () => {
    const front = pieceAnchors(piece(tee, "front")).side!, back = pieceAnchors(piece(tee, "back")).side!;
    for (let down = 0; down < 25; down += 0.7) {
      expect(shareOn(tee, "front", "stripes", front.x, front.y + down)).toBeCloseTo(shareOn(tee, "back", "stripes", back.x, back.y + down), 6);
    }
  });
  it("stripes meet the sleeve at the underarm, and a fold sits on the check's mirror line", () => {
    const front = pieceAnchors(piece(tee, "front")).side!, sleeve = pieceAnchors(piece(tee, "sleeve")).side!;
    for (const down of [0, 0.4, 1.3]) expect(shareOn(tee, "sleeve", "stripes", 0, sleeve.y + down)).toBeCloseTo(shareOn(tee, "front", "stripes", 0, front.y + down), 6);
    for (const across of [0.3, 1.1, 2.4]) expect(shareOn(tee, "front", "gingham", across, 30)).toBeCloseTo(shareOn(tee, "front", "gingham", -across, 30), 6);
  });
  it("matching turned off, or a plain cloth, moves nothing and costs nothing", () => {
    expect(printOffsets(tee, "stripes", { isUnmatched: true })).toEqual({});
    expect(printExtraCm(tee, "plain", undefined)).toBe(0);
    expect(printExtraCm(tee, "pinstripe", undefined)).toBe(0);
  });
  it("the fabric needed grows by one repeat for every piece matched along the cloth", () => {
    const matched = Object.values(printOffsets(tee, "stripes", undefined)).filter((offset) => offset?.isMatched).length;
    expect(matched).toBeGreaterThanOrEqual(3);
    expect(printExtraCm(tee, "stripes", undefined)).toBeCloseTo(matched * 3.2, 6);
    const plain = estimateYardage(tee), striped = withPrintRepeat(plain, tee, "stripes", undefined);
    expect(striped.lengthCm - plain.lengthCm).toBeCloseTo(matched * 3.2, 6);
    expect(striped.meters).toBeGreaterThanOrEqual(plain.meters);
  });
  it("a deel's hem carries the border on its level foot, and its back motif sits below the shoulder fold", () => {
    const deel = draftPattern(applyGarmentKind(DEFAULT_SPEC, "deel")), body = deel.pieces[0];
    const hem = hemLevel(body)!;
    expect(hem.y).toBeGreaterThan(body.bounds.maxY - 6);
    expect(hem.maxX - hem.minX).toBeGreaterThan(20);
    const motif = motifPlacement(deel, { motif: { khee: "olzii", at: "centreBack", widthCm: 14 } })!;
    expect(motif).toMatchObject({ piece: body.id, x: 0, isBehindFold: true });
    expect(motif.y).toBeCloseTo(6 + 7, 6);
  });
  it("a tee's front motif sits on the fold, below the neckline", () => {
    const motif = motifPlacement(tee, { motif: { khee: "olzii", at: "centreFront", widthCm: 10 } })!;
    expect(motif.piece).toBe("front");
    expect(motif.x).toBe(0);
    expect(motif.y).toBeGreaterThan(piece(tee, "front").start.y);
  });
});
