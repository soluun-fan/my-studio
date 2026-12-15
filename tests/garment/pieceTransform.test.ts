import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { sheetBoxOf } from "@/app/(main)/studio/_features/sheetBoxOf";
import { toPieceFrame } from "@/app/(main)/studio/_features/toPieceFrame";
import { withPieceScale } from "@/app/(main)/studio/_features/withPieceScale";
import { editPartOf } from "@/app/(main)/studio/_features/editPartOf";

describe("transform pattern in 2D (CLO plan B1)", () => {
  it("turns a drag back into the piece's own frame when it is turned or flipped", () => {
    const quarter = toPieceFrame({ x: 1, y: 0 }, { x: 0, y: 0, rotation: 90, flip: false });
    expect(quarter.x).toBeCloseTo(0, 9);
    expect(quarter.y).toBeCloseTo(-1, 9);
    expect(toPieceFrame({ x: 2, y: 1 }, { x: 5, y: 5, rotation: 0, flip: true })).toEqual({ x: -2, y: 1 });
  });

  it("grows the sheet to take in a piece moved off it", () => {
    const pattern = draftPattern(DEFAULT_SPEC);
    expect(sheetBoxOf(pattern, {})).toEqual({ minX: 0, minY: 0, width: pattern.width, height: pattern.height });
    const moved = sheetBoxOf(pattern, { front: { x: -200, y: 0, rotation: 0, flip: false } });
    expect(moved.minX).toBeLessThan(-100);
    expect(moved.width).toBeGreaterThan(pattern.width + 100);
  });

  it("scales a piece in the spec, puts it back at 100 %, and names the undo step", () => {
    const scaled = withPieceScale(DEFAULT_SPEC, "sleeve", 1.1);
    expect(scaled.pieceScales).toEqual({ sleeve: 1.1 });
    expect(withPieceScale(scaled, "sleeve", 1).pieceScales).toBeUndefined();
    const snapshot = { spec: DEFAULT_SPEC, picked: { fabricHex: null, print: "plain" as const, printHex: null, colourways: [], colourway: 0 }, material: "jersey" as const, colours: {}, looks: {}, mannequin: {} as never };
    expect(editPartOf(snapshot, { ...snapshot, spec: scaled })).toBe("transform");
    expect(editPartOf(snapshot, { ...snapshot, layout: { kind: "tee", pieces: { front: { x: 1, y: 0, rotation: 0, flip: false } } } })).toBe("transform");
  });
});
