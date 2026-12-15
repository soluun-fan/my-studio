import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { outlineSegments } from "@/lib/pattern/outlineSegments";
import { segmentLength } from "@/lib/pattern/segmentLength";
import { segmentLengthMove } from "@/lib/pattern/segmentLengthMove";
import { withPointMoved } from "@/app/(main)/studio/_features/withPointMoved";
import type { GarmentSpec, PieceId } from "@/types/pattern";

const pieceOf = (spec: GarmentSpec, id: PieceId) => draftPattern(spec).pieces.find((piece) => piece.id === id)!;
const lengthOf = (spec: GarmentSpec, id: PieceId, index: number) => {
  const at = outlineSegments(pieceOf(spec, id))[index];
  return segmentLength(at.from, at.segment);
};
/** The spec after typing `target` cm for segment `index` of piece `id`. */
function typed(spec: GarmentSpec, id: PieceId, index: number, target: number) {
  const move = segmentLengthMove(pieceOf(spec, id), index, target);
  if (!move) return null;
  const was = spec.pointMoves?.[id]?.[move.point] ?? { x: 0, y: 0 };
  return withPointMoved(spec, id, move.point, { x: was.x + move.by.x, y: was.y + move.by.y });
}

describe("typed segment length (B2)", () => {
  it("lists one segment per outline step, joined end to start", () => {
    const front = pieceOf(DEFAULT_SPEC, "front");
    const segments = outlineSegments(front);
    expect(segments).toHaveLength(front.outline.length);
    segments.forEach((at, k) => expect(at.from).toEqual(k === 0 ? front.start : front.outline[k - 1].to));
  });

  it("makes every non-fold segment of the front exactly the typed length", () => {
    outlineSegments(pieceOf(DEFAULT_SPEC, "front")).forEach((at) => {
      if (at.segment.onFold) return;
      const target = Math.round(segmentLength(at.from, at.segment) + 1.5);
      const next = typed(DEFAULT_SPEC, "front", at.index, target);
      expect(next, `segment ${at.index}`).not.toBeNull();
      expect(lengthOf(next!, "front", at.index)).toBeCloseTo(target, 1);
    });
  });

  it("keeps a point on the fold on the fold", () => {
    const front = pieceOf(DEFAULT_SPEC, "front");
    const touchingFold = outlineSegments(front).find((at) => !at.segment.onFold && (at.end.isOnFold || at.start.isOnFold));
    expect(touchingFold).toBeDefined();
    const move = segmentLengthMove(front, touchingFold!.index, segmentLength(touchingFold!.from, touchingFold!.segment) - 1);
    const moved = [touchingFold!.start, touchingFold!.end].find((vertex) => vertex.name === move?.point);
    expect(moved?.isOnFold).toBe(false);
  });

  it("refuses a length of zero or less", () => {
    expect(segmentLengthMove(pieceOf(DEFAULT_SPEC, "front"), 0, 0)).toBeNull();
    expect(segmentLengthMove(pieceOf(DEFAULT_SPEC, "front"), 0, -3)).toBeNull();
  });
});
