import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { hemHandle } from "@/lib/pattern/hemHandle";
import type { GarmentKind, MeasurementKey } from "@/types/pattern";

const handlesOf = (kind: GarmentKind) => {
  const pattern = draftPattern(applyGarmentKind(DEFAULT_SPEC, kind));
  return pattern.pieces.flatMap((piece) => {
    const handle = hemHandle(piece, kind);
    return handle ? [{ piece, ...handle }] : [];
  });
};

// Drag handles on the pattern (2026-12-14): a grip on each hem that a measurement sets, nowhere else.
describe("hem handles", () => {
  const expected: Record<string, Partial<Record<string, MeasurementKey>>> = {
    tee: { front: "length", back: "length", sleeve: "sleeve" },
    dress: { front: "length", back: "length" },
    skirt: { skirtFront: "length", skirtBack: "length" },
    pants: { pantsFront: "length", pantsBack: "length" },
  };

  it.each(Object.keys(expected) as GarmentKind[])("%s: one grip per hemmed piece, driving the right measurement", (kind) => {
    const found = Object.fromEntries(handlesOf(kind).map(({ piece, key }) => [piece.id, key]));
    expect(found).toEqual(expected[kind]);
  });

  it.each(Object.keys(expected) as GarmentKind[])("%s: each grip sits on the piece's lower edge, within its width", (kind) => {
    for (const { piece, at } of handlesOf(kind)) {
      const width = piece.bounds.maxX - piece.bounds.minX, height = piece.bounds.maxY - piece.bounds.minY;
      expect(at.y - piece.bounds.minY).toBeGreaterThan(height * 0.6);
      expect(at.x - piece.bounds.minX).toBeGreaterThan(0);
      expect(at.x - piece.bounds.minX).toBeLessThan(width);
    }
  });
});
