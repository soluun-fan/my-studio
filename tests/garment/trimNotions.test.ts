import { describe, expect, it } from "vitest";
import { specSchema } from "@/app/(main)/studio/_features/specSchema";
import { withoutFreePiece } from "@/app/(main)/studio/_features/withoutFreePiece";
import { DEFAULT_SPEC } from "@/lib/constants";
import { sewingText } from "@/lib/i18n/en/sewingText";
import { sewingText as mnSewingText } from "@/lib/i18n/mn/sewingText";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { estimateYardage } from "@/lib/pattern/estimateYardage";
import { seamOfZipper } from "@/lib/trims/seamOfZipper";
import { trimNotions } from "@/lib/trims/trimNotions";
import { trimSteps } from "@/lib/trims/trimSteps";
import { withBelt } from "@/lib/trims/withBelt";
import { withoutBoughtTrims } from "@/lib/trims/withoutBoughtTrims";
import { withTie } from "@/lib/trims/withTie";
import { zipperOfSeam } from "@/lib/trims/zipperOfSeam";

// Accessories as pieces a person cuts and sews (D-64): sized for the shop list, a sewing step each, out of the fabric if bought.
const pattern = draftPattern(DEFAULT_SPEC);
const front = pattern.pieces.find(({ id }) => id === "front")!;
const HEM = { piece: "front" as const, index: front.outline.findIndex((segment) => segment.isHem) };
const AT = { x: pattern.width + 5, y: 0 };
const waist = DEFAULT_SPEC.measurements.waist;

describe("trims as cut and sewn pieces", () => {
  it("sizes a leather belt and an elastic one, keeps both out of the fabric needed, and gives each a step", () => {
    const leather = withBelt(DEFAULT_SPEC, "leather", AT, "Leather belt 1")!.spec;
    const both = withBelt(leather, "elastic", { x: AT.x, y: 20 }, "Elastic belt 2")!.spec;
    expect(specSchema.safeParse(both).success).toBe(true);
    const notions = trimNotions(both, draftPattern(both));
    expect(notions).toEqual([
      { kind: "strap", name: "Leather belt 1", widthCm: 3.5, lengthCm: Math.round(waist + 4), allowanceCm: 0, isBought: true },
      { kind: "elastic", name: "Elastic belt 2", widthCm: 5, lengthCm: Math.round(waist * 0.8), allowanceCm: 0, isBought: true },
    ]);
    expect(withoutBoughtTrims(draftPattern(both), both).pieces.map(({ id }) => id)).toEqual(pattern.pieces.map(({ id }) => id));
    expect(estimateYardage(withoutBoughtTrims(draftPattern(both), both))).toEqual(estimateYardage(pattern));
    const steps = trimSteps(notions, sewingText.trims);
    expect(steps.map(({ title }) => title)).toEqual(["Cut the Leather belt 1", "Make the Elastic belt 2"]);
    expect(steps[1].detail).toContain(`${Math.round(waist * 0.8)} cm long`);
    expect(trimSteps(notions, mnSewingText.trims).every(({ title, detail }) => !/[{}]/.test(title + detail))).toBe(true);
  });

  it("cuts a tie with the seam allowance from the garment fabric and says how to make it", () => {
    const tied = withTie(DEFAULT_SPEC, pattern, HEM, AT, "Tie 1")!;
    const notions = trimNotions(tied, draftPattern(tied));
    expect(notions).toEqual([{ kind: "tie", name: "Tie 1", widthCm: 2, lengthCm: 40, allowanceCm: 1, isBought: false }]);
    expect(withoutBoughtTrims(draftPattern(tied), tied).pieces).toHaveLength(pattern.pieces.length + 1);
    expect(trimSteps(notions, sewingText.trims)[0].detail).toContain("2 × 40 cm plus 1 cm all round");
  });

  it("takes a deleted belt's ring seam and place with it, so the next piece added does not inherit them", () => {
    const belted = withBelt(DEFAULT_SPEC, "leather", AT, "Belt")!.spec;
    const removed = withoutFreePiece(belted, "free-1");
    expect(removed.seams).toBeUndefined();
    expect(removed.arrangement?.["free-1"]).toBeUndefined();
    const tied = withTie(removed, pattern, HEM, AT, "Tie")!;
    expect(tied.freePieces![0].id).toBe("free-1");
    expect(tied.seams!.added).toHaveLength(1);
  });

  it("lists a zip with its length, and taking it out sews its seam again", () => {
    const tied = withTie(DEFAULT_SPEC, pattern, HEM, AT, "Tie 1")!;
    const zipped = zipperOfSeam(tied, tied.seams!.added[0].id)!;
    expect(trimNotions(zipped, draftPattern(zipped)).at(-1)).toEqual({ kind: "zipper", lengthCm: 2 });
    const unzipped = seamOfZipper(zipped, zipped.zippers![0].id);
    expect(unzipped.zippers).toBeUndefined();
    expect(unzipped.seams!.added).toHaveLength(1);
    expect(unzipped.seams!.added[0].a).toEqual(tied.seams!.added[0].a);
  });
});
