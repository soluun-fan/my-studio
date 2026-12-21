import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { designGarment } from "@/lib/garment/designGarment";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { draftSeamId } from "@/lib/sewing/draftSeamId";
import { seamLengths } from "@/lib/sewing/seamLengths";
import type { GarmentSpec } from "@/types/pattern";

const MANNEQUIN = { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" } as const;
const designOf = (spec: GarmentSpec) => designGarment(spec, draftPattern(spec), buildMannequin(wearerOf(spec, MANNEQUIN)));

describe("the draft's own seams (C5) and their lengths (C4)", () => {
  const plain = designOf(DEFAULT_SPEC);
  const ids = plain.seams.map(draftSeamId);

  it("every drafted seam has its own stable id, the same at another size", () => {
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain("front.sideLeft~back.sideLeft");
    const bigger = { ...DEFAULT_SPEC, measurements: { ...DEFAULT_SPEC.measurements, chest: DEFAULT_SPEC.measurements.chest + 12 } };
    expect(designOf(bigger).seams.map(draftSeamId)).toEqual(ids);
  });

  it("an unpicked drafted seam comes apart; every other seam stays as drafted", () => {
    const design = designOf({ ...DEFAULT_SPEC, seams: { added: [], removed: ["front.sideLeft~back.sideLeft"] } });
    expect(design.seams.map(draftSeamId)).toEqual(ids.filter((id) => id !== "front.sideLeft~back.sideLeft"));
    expect(design.pieces).toEqual(plain.pieces);
  });

  it("an id that names no seam changes nothing", () => {
    expect(designOf({ ...DEFAULT_SPEC, seams: { added: [], removed: ["front.nothing~back.nothing"] } })).toEqual(plain);
  });

  it("lists both sides' lengths in cm; the tee's side seams match within a millimetre", () => {
    const lengths = seamLengths(plain);
    expect(lengths.map(({ id }) => id)).toEqual(ids);
    const side = lengths.find(({ id }) => id === "front.sideLeft~back.sideLeft")!;
    expect(side.a).toBeGreaterThan(10);
    expect(Math.abs(side.difference)).toBeLessThan(0.1);
    for (const { a, b, difference } of lengths) {
      expect(Number.isFinite(a) && Number.isFinite(b)).toBe(true);
      expect(difference).toBeCloseTo(a - b, 9);
    }
  });

  it("a side sewn onto a mark (the chest pocket onto its place on the front) has a length too", () => {
    const pocketed = designOf({ ...DEFAULT_SPEC, style: { ...DEFAULT_SPEC.style, hasPocket: true } });
    const pocket = seamLengths(pocketed, pocketed).find(({ id }) => id === "pocket.sewn~front.mark:pocket")!;
    expect(pocket.a).toBeCloseTo(32, 0); // 11 + 10 + 11 cm: the sides and bottom
    expect(pocket.b).toBeCloseTo(pocket.a, 6);
    expect(pocket.kind).toBe("matched");
  });

  it("says what the draft meant: bands stretched, the cap eased, sides matched; as drafted nothing is off", () => {
    const lengths = seamLengths(plain, plain);
    expect(lengths.every(({ off }) => off === 0)).toBe(true);
    expect(lengths.find(({ id }) => id === "front.sideLeft~back.sideLeft")!.kind).toBe("matched");
    const kinds = new Set(lengths.map(({ kind }) => kind));
    expect(kinds.has("stretched")).toBe(true); // the neckband, 85 % of the neckline
    for (const { a, b } of lengths.filter(({ kind }) => kind === "stretched")) expect(Math.min(a, b) / Math.max(a, b)).toBeCloseTo(0.85, 1);
  });

  it("an edit that throws a seam out shows as off; a seam the draft has not has no intended difference", () => {
    const edited = designOf({ ...DEFAULT_SPEC, pointMoves: { front: { "side>hem": { x: 0, y: 3 } } } });
    const side = seamLengths(edited, plain).find(({ id }) => id === "front.sideLeft~back.sideLeft")!;
    expect(Math.abs(side.off)).toBeGreaterThan(1);
    expect(side.intended).toBeCloseTo(seamLengths(plain).find(({ id }) => id === side.id)!.difference, 9);
    const alone = seamLengths(edited).find(({ id }) => id === side.id)!;
    expect(alone.intended).toBeNull();
    expect(alone.off).toBe(0);
  });
});
