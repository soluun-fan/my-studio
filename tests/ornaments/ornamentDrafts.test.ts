import { describe, expect, it } from "vitest";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { addedPartsSchema } from "@/lib/pattern/addedPartsSchema";
import { deelTrimLengths } from "@/lib/ornaments/deelTrimLengths";
import { ORNAMENT_SIZES } from "@/lib/ornaments/ornamentSizes";
import type { BindingCut, KnotCut } from "@/types/addedPart";
import { ornamentGarment } from "./ornamentGarment";

const DEEL_ALL = ornamentGarment("deel", [
  ...(["opening", "collarEdge", "sleeveHem", "hem"] as const).map((on) => ({ kind: "binding" as const, on, width: 1 })),
  { kind: "knots", on: "opening", count: 5 },
]);
const piece = (spec: typeof DEEL_ALL, id: string) => draftPattern(spec).pieces.find((one) => one.id === id)!;

describe("ornaments drafted (D-71)", () => {
  it("cuts a binding as bias strips four times its width, long enough for its edge and each ring's ends", () => {
    const lengths = deelTrimLengths(DEEL_ALL);
    (["part-1", "part-2", "part-3", "part-4"] as const).forEach((id, k) => {
      const cut = piece(DEEL_ALL, id).part as BindingCut, on = (["opening", "collarEdge", "sleeveHem", "hem"] as const)[k];
      expect(cut.cutWidth).toBe(4);
      expect(cut.length).toBeLessThanOrEqual(ORNAMENT_SIZES.biasStrip);
      expect(cut.strips * cut.length).toBeGreaterThanOrEqual(lengths[on].length + ORNAMENT_SIZES.ends * lengths[on].rings);
    });
    // Each sleeve end is bound with its own strip.
    expect((piece(DEEL_ALL, "part-3").part as BindingCut).strips % 2).toBe(0);
  });

  it("takes no seam allowance on a bias strip and lays its grain at 45°", () => {
    const strip = piece(DEEL_ALL, "part-1");
    expect(strip.bounds.maxY - strip.bounds.minY).toBeCloseTo(4, 6);
    const { from, to } = strip.grainline;
    expect(Math.abs(to.x - from.x)).toBeCloseTo(Math.abs(to.y - from.y), 6);
  });

  it("makes knot buttons from one run of tubing, evenly spaced down the opening", () => {
    const cut = piece(DEEL_ALL, "part-5").part as KnotCut;
    expect(cut.strips * cut.length).toBeGreaterThanOrEqual(5 * (cut.knotLength + cut.loopLength));
    const gaps = cut.at.slice(1).map((share, k) => share - cut.at[k]);
    gaps.forEach((gap) => expect(gap).toBeCloseTo(gaps[0], 9));
    expect(cut.spacing * 4).toBeCloseTo(deelTrimLengths(DEEL_ALL).opening.length * gaps[0] * 4, 0);
  });

  it("keeps one binding to an edge and one row of knot buttons", () => {
    const twice = ornamentGarment("deel", [{ kind: "binding", on: "hem", width: 1 }, { kind: "binding", on: "hem", width: 2 }, { kind: "knots", on: "opening", count: 3 }, { kind: "knots", on: "opening", count: 4 }]);
    const ids = draftPattern(twice).pieces.map(({ id }) => id);
    expect(ids).toContain("part-1");
    expect(ids).not.toContain("part-2");
    expect(ids).toContain("part-3");
    expect(ids).not.toContain("part-4");
  });

  it("gives a tee no binding or knot buttons, but bows and appliqués on its front", () => {
    const tee = ornamentGarment("tee", [{ kind: "binding", on: "hem", width: 1 }, { kind: "patch", on: "front", at: { x: 0.5, y: 0.2 }, width: 11, depth: 8, look: "bow" }, { kind: "patch", on: "front", at: { x: 0.5, y: 0.6 }, width: 8, depth: 8, look: "circle" }]);
    const pieces = draftPattern(tee).pieces;
    expect(pieces.some(({ id }) => id === "part-1")).toBe(false);
    const bow = pieces.find(({ id }) => id === "part-2")!, circle = pieces.find(({ id }) => id === "part-3")!;
    expect(bow.look).toBe("bow");
    // A bow's strip: two loops, two tails and the knot, longer than the bow is wide.
    expect(bow.dimensions.find(({ kind }) => kind === "bandLength")!.value).toBeGreaterThan(2 * 11);
    expect(circle.outline.length).toBeGreaterThan(12);
  });

  it("checks ornaments in a spec", () => {
    expect(addedPartsSchema.safeParse(DEEL_ALL.addedParts).success).toBe(true);
    expect(addedPartsSchema.safeParse([{ id: "part-1", source: "user", kind: "binding", on: "hem", width: 9 }]).success).toBe(false);
    expect(addedPartsSchema.safeParse([{ id: "part-1", source: "user", kind: "knots", on: "opening", count: 2.5 }]).success).toBe(false);
    expect(addedPartsSchema.safeParse([{ id: "part-1", source: "user", kind: "patch", on: "front", at: { x: 0.5, y: 0.5 }, width: 8, depth: 8, look: "star" }]).success).toBe(false);
  });
});
