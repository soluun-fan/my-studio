import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { edgeLength } from "@/lib/pattern/edgeLength";
import { flattenOutline } from "@/lib/pattern/flattenOutline";
import type { GarmentSpec, PatternPiece, PieceId } from "@/types/pattern";

const vest = (chest = 96, length = 58): GarmentSpec => {
  const spec = applyGarmentKind(DEFAULT_SPEC, "vest");
  return { ...spec, measurements: { ...spec.measurements, chest, length } };
};
const piece = (pieces: PatternPiece[], id: PieceId) => pieces.find((candidate) => candidate.id === id)!;
/** Twice the signed area (cm²) of the seam polygon: positive is clockwise on screen (y down). */
const area = (shape: PatternPiece) => {
  const { points } = flattenOutline(shape.start, shape.outline);
  return points.reduce((sum, p, i) => sum + (p.x * points[(i + 1) % points.length].y - points[(i + 1) % points.length].x * p.y), 0);
};

describe("хантааз pattern (D-76)", () => {
  const { pieces, seamMismatch } = draftPattern(vest());

  it("has the back on the fold, both fronts once, and the neck, энгэр and armhole facings", () => {
    expect(pieces.map(({ id, cut }) => `${id}:${cut}`)).toEqual([
      "back:fold", "vestOuterFront:single", "vestInnerFront:single",
      "vestBackNeckFacing:fold", "vestOuterFacing:single", "vestInnerFacing:single", "vestBackArmholeFacing:pair", "vestFrontArmholeFacing:pair",
    ]);
  });

  it("has no sleeves and no collar", () => {
    expect(pieces.some(({ id }) => id === "sleeve" || id === "collar" || id === "neckband")).toBe(false);
  });

  it("sews every seam to within 0.3 cm", () => {
    expect(seamMismatch).toBeLessThanOrEqual(0.3);
    const back = piece(pieces, "back"), outer = piece(pieces, "vestOuterFront"), inner = piece(pieces, "vestInnerFront");
    for (const [edge, front, name] of [
      ["shoulder", outer, "shoulderLeft"], ["shoulder", inner, "shoulderRight"], ["sideHigh", outer, "sideHighLeft"],
      ["sideHigh", inner, "sideHighRight"], ["sideLow", outer, "sideLowLeft"], ["sideLow", inner, "sideLowRight"], ["sideLow", outer, "sideLowRight"],
    ] as const) expect(Math.abs(edgeLength(back, edge) - edgeLength(front, name)), `${front.id} ${name}`).toBeLessThanOrEqual(0.3);
  });

  it("faces each edge with a facing as long as it", () => {
    const outer = piece(pieces, "vestOuterFront"), inner = piece(pieces, "vestInnerFront"), back = piece(pieces, "back");
    const faced = (id: PieceId) => edgeLength(piece(pieces, id), "faced");
    expect(Math.abs(faced("vestOuterFacing") - ["engerCurve", "engerButton", "engerTop", "neckLeft"].reduce((sum, edge) => sum + edgeLength(outer, edge), 0))).toBeLessThan(0.3);
    expect(Math.abs(faced("vestInnerFacing") - edgeLength(inner, "neckRight") - edgeLength(inner, "centre"))).toBeLessThan(0.3);
    expect(Math.abs(faced("vestBackNeckFacing") - edgeLength(back, "neck"))).toBeLessThan(0.3);
    expect(Math.abs(faced("vestFrontArmholeFacing") - edgeLength(outer, "armholeLeft"))).toBeLessThan(0.3);
  });

  it("laps the outer front's flap across to the wearer's right side seam, with a corner and a hollow", () => {
    const outer = piece(pieces, "vestOuterFront"), inner = piece(pieces, "vestInnerFront");
    // Whole and not mirrored: as wide as both halves at the hem.
    expect(outer.bounds.minX).toBeLessThan(-20);
    expect(outer.bounds.maxX).toBeGreaterThan(20);
    expect(inner.bounds.maxX).toBeLessThanOrEqual(1.01);
    const curve = outer.outline.find(({ edge }) => edge === "engerCurve")!;
    const top = outer.outline.find(({ edge }) => edge === "engerTop")!;
    expect(curve.kind).toBe("cubic");
    // The corner is on the right chest, and the hollow's handles lie inside the chord (into the piece).
    expect(curve.to.x).toBeLessThan(0);
    expect(top.to).toEqual(outer.start);
    // Owner, 2026-12-23 (D-77): the corner, held by the knot button, 13 cm right of centre and 12 cm below the neck point.
    expect(curve.to.x).toBeCloseTo(-13, 6);
    expect(curve.to.y).toBeCloseTo(12, 6);
  });

  it("winds every piece clockwise and marks the button places", () => {
    for (const shape of pieces) expect(area(shape), shape.id).toBeGreaterThan(0);
    expect(piece(pieces, "vestOuterFront").guides).toHaveLength(6);
    expect(piece(pieces, "vestInnerFront").guides).toHaveLength(2);
  });

  it("drafts the asked chest and length", () => {
    const back = piece(pieces, "back");
    expect(back.dimensions.find(({ kind }) => kind === "length")!.value).toBe(58);
    // Front and back quarters at the chest: a quarter of the bust plus the block's ease.
    expect(4 * back.dimensions.find(({ kind }) => kind === "quarterChest")!.value).toBeCloseTo(96 + 18, 5);
  });

  it("drafts other sizes with the same checks", () => {
    for (const [chest, length] of [[80, 48], [110, 70], [130, 80]]) {
      const drafted = draftPattern(vest(chest, length));
      expect(drafted.seamMismatch, `${chest}/${length}`).toBeLessThanOrEqual(0.3);
      for (const shape of drafted.pieces) expect(area(shape), `${shape.id} ${chest}`).toBeGreaterThan(0);
    }
  });
});
