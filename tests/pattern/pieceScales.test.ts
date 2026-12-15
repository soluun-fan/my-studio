import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { pieceScalesSchema } from "@/lib/pattern/pieceScalesSchema";

const widthOf = (bounds: { minX: number; maxX: number }) => bounds.maxX - bounds.minX;

describe("pieces scaled by hand (CLO plan B1)", () => {
  it("scales only the chosen piece, with its seams measured again", () => {
    const plain = draftPattern(DEFAULT_SPEC);
    const scaled = draftPattern({ ...DEFAULT_SPEC, pieceScales: { sleeve: 1.2 } });
    const sleeve = (pattern: typeof plain) => pattern.pieces.find((piece) => piece.id === "sleeve")!;
    const front = (pattern: typeof plain) => pattern.pieces.find((piece) => piece.id === "front")!;
    expect(widthOf(sleeve(scaled).bounds) - 2 * sleeve(scaled).allowance).toBeCloseTo((widthOf(sleeve(plain).bounds) - 2 * sleeve(plain).allowance) * 1.2, 0);
    expect(widthOf(front(scaled).bounds)).toBeCloseTo(widthOf(front(plain).bounds), 6);
    expect(scaled.sleeveCapLength).toBeGreaterThan(plain.sleeveCapLength * 1.15);
  });

  it("leaves the pattern as drafted at scale 1, and refuses scales out of range", () => {
    expect(draftPattern({ ...DEFAULT_SPEC, pieceScales: { front: 1 } })).toEqual(draftPattern(DEFAULT_SPEC));
    expect(pieceScalesSchema.safeParse({ front: 3 }).success).toBe(false);
    expect(pieceScalesSchema.safeParse({ front: 0.8 }).success).toBe(true);
  });
});
