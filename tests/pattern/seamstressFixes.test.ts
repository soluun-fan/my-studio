import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { estimateYardage } from "@/lib/pattern/estimateYardage";
import { packOnCentreFolds } from "@/lib/pattern/packOnCentreFolds";
import { packOnFoldedFabric } from "@/lib/pattern/packOnFoldedFabric";
import { polylineLength } from "@/lib/pattern/polylineLength";
import type { GarmentKind } from "@/types/pattern";

const KINDS: GarmentKind[] = ["tee", "dress", "skirt", "pants"];
const sized = (kind: GarmentKind, chest: number) =>
  applyGarmentKind({ ...DEFAULT_SPEC, measurements: { ...DEFAULT_SPEC.measurements, chest, hip: chest + 2, waist: chest - 14 } }, kind);

// Found by the seamstress review (2026-12-08): fabric was estimated for one fold only, and long inseams had no notch.
describe("fabric estimate", () => {
  it.each(KINDS)("%s: takes the shorter of the two folds and says which", (kind) => {
    for (const chest of [80, 96, 130]) {
      const pieces = draftPattern(sized(kind, chest)).pieces.filter((piece) => piece.id !== "neckband" && piece.id !== "waistband");
      const half = packOnFoldedFabric(pieces), centre = packOnCentreFolds(pieces);
      const estimate = estimateYardage(draftPattern(sized(kind, chest)));
      expect(estimate.layout).toBe(centre < half ? "centreFolds" : "halfFold");
      expect(estimate.lengthCm).toBeCloseTo(Math.min(half, centre) * 1.1 + 10, 6);
    }
  });

  it("puts a tee's front and back side by side on 150 cm fabric", () => {
    const estimate = estimateYardage(draftPattern(DEFAULT_SPEC));
    expect(estimate.layout).toBe("centreFolds");
    expect(estimate.meters).toBeLessThan(1.6);
  });
});

describe("trouser inseam", () => {
  it.each([80, 96, 130])("waist-hip for chest %i: knee notches the same distance from the hem, front single, back double", (chest) => {
    const legs = draftPattern(sized("pants", chest)).pieces.filter((piece) => piece.id === "pantsFront" || piece.id === "pantsBack");
    const fromHem = legs.map((piece) => {
      const hemLeft = piece.outline.find((segment) => segment.isHem)!.to;
      return polylineLength([hemLeft, piece.notches[1].at]);
    });
    expect(Math.abs(fromHem[0] - fromHem[1])).toBeLessThan(0.01);
    expect(legs.map((piece) => piece.notches[1].count)).toEqual([1, 2]);
  });
});
