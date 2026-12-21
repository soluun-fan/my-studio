import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { freePiecesSchema } from "@/lib/pattern/freePiecesSchema";
import { symmetricShapes } from "@/app/(main)/studio/_features/symmetricShapes";
import { withoutFreePiece } from "@/app/(main)/studio/_features/withoutFreePiece";
import type { FreePiece } from "@/types/freePiece";
import type { GarmentSpec } from "@/types/pattern";

const panel: FreePiece = {
  id: "free-1", start: { x: 10, y: 5 }, cut: "single", grainAngle: 4, allowance: 1.5, name: "Front",
  outline: [{ kind: "line", to: { x: 30, y: 5 } }, { kind: "line", to: { x: 34, y: 50 } }, { kind: "line", to: { x: 10, y: 50 } }, { kind: "line", to: { x: 10, y: 5 } }],
};
const piecesOf = (freePieces: FreePiece[]) => draftPattern({ ...DEFAULT_SPEC, freePieces }).pieces;

describe("Symmetric pattern (with sewing) in the studio (B7)", () => {
  it("adds a linked mirror beside each selected drawn piece, named after it, once", () => {
    const [shape] = symmetricShapes(piecesOf([panel]).filter(({ id }) => id === "free-1"), [panel], "{name} mirror", 50, 4);
    expect(shape.name).toBe("Front mirror");
    expect(shape.mirror.of).toBe("free-1");
    expect(shape.grainAngle).toBe(-4);
    const xs = [shape.start, ...shape.outline.map(({ to }) => to)].map(({ x }) => x);
    expect(Math.min(...xs)).toBeCloseTo(50, 9);
    const mirror: FreePiece = { id: "free-2", ...shape };
    expect(freePiecesSchema.safeParse([panel, mirror]).success).toBe(true);
    // Neither the source again nor the mirror itself gets another.
    expect(symmetricShapes(piecesOf([panel, mirror]), [panel, mirror], "{name}", 50, 4)).toEqual([]);
  });

  it("deleting the source keeps its mirror as an ordinary piece in the shape it had", () => {
    const [shape] = symmetricShapes(piecesOf([panel]), [panel], "{name} mirror", 50, 4);
    const spec: GarmentSpec = { ...DEFAULT_SPEC, freePieces: [panel, { id: "free-2", ...shape }], pointMoves: { "free-1": { "s1>s2": { x: 3, y: 0 } } } };
    const shown = draftPattern(spec).pieces.find(({ id }) => id === "free-2")!;
    const after = withoutFreePiece(spec, "free-1");
    expect(after.freePieces).toHaveLength(1);
    expect(after.freePieces![0].mirror).toBeUndefined();
    expect(after.freePieces![0].outline).toEqual(shown.outline);
    expect(freePiecesSchema.safeParse(after.freePieces).success).toBe(true);
  });
});
