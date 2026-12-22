import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { calcBodiceBlock } from "@/lib/pattern/calcBodiceBlock";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { patternChecks } from "@/app/(main)/studio/_features/patternChecks";
import type { GarmentKind, GarmentSpec } from "@/types/pattern";

const styles = (["slim", "regular", "oversized"] as const).flatMap((fit) => (["crew", "vneck"] as const).map((neckline) => ({ fit, neckline })));

describe("tee pattern checks", () => {
  it.each(styles)("$fit $neckline: cap ease, rib neckband share and seams all pass", ({ fit, neckline }) => {
    const spec: GarmentSpec = { ...DEFAULT_SPEC, style: { ...DEFAULT_SPEC.style, fit, neckline } };
    const checks = patternChecks(draftPattern(spec), "jersey");
    expect(checks.isCapEaseOk).toBe(true);
    expect(checks.isBandOk).toBe(true);
    expect(checks.isSeamOk).toBe(true);
  });

  it("drops the front neck well below the back (about 8 cm against 2 cm)", () => {
    const block = calcBodiceBlock(DEFAULT_SPEC);
    expect(block.frontNeckDepth).toBeGreaterThan(6.5);
    expect(block.backNeckDepth).toBeLessThan(2.6);
  });

  it("flags a neckband cut too long for its neckline", () => {
    const pattern = draftPattern(DEFAULT_SPEC);
    expect(patternChecks({ ...pattern, neckbandLength: pattern.necklineLength }, "jersey").isBandOk).toBe(false);
    expect(patternChecks({ ...pattern, seamMismatch: 0.5 }, "jersey").isSeamOk).toBe(false);
  });

  it("judges a woven by woven rules: the pull-on neck must pass over the head, and the cap needs more ease", () => {
    const pattern = draftPattern(DEFAULT_SPEC);
    const denim = patternChecks(pattern, "denim");
    expect(denim.isKnit).toBe(false);
    expect(denim.isNeckOpeningOk).toBe(false);
    expect(denim.easeRange.min).toBeGreaterThan(patternChecks(pattern, "jersey").easeRange.min);
    expect(patternChecks({ ...pattern, neckbandLength: 60, necklineLength: 62 }, "denim").isNeckOpeningOk).toBe(true);
  });

  it("asks of a neck whether the head passes only when the garment goes on over it: not a jacket (D-60), a deel or a хантааз (D-77)", () => {
    const over = (kind: GarmentKind) => patternChecks(draftPattern(applyGarmentKind(DEFAULT_SPEC, kind)), "denim").goesOverHead;
    expect((["tee", "dress", "jacket", "deel", "vest"] as const).map(over)).toEqual([true, true, false, false, false]);
  });

  it("passes a хантааз's neck, whose энгэр buttons open, in the brocade as in any woven (D-77)", () => {
    const vest = patternChecks(draftPattern(applyGarmentKind(DEFAULT_SPEC, "vest")), "brocade");
    expect(vest.isNeckOpeningOk).toBe(true);
  });
});
