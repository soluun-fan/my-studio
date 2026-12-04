import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { calcBodiceBlock } from "@/lib/pattern/calcBodiceBlock";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { patternChecks } from "@/app/(main)/studio/_features/patternChecks";
import type { GarmentSpec } from "@/types/pattern";

const styles = (["slim", "regular", "oversized"] as const).flatMap((fit) => (["crew", "vneck"] as const).map((neckline) => ({ fit, neckline })));

describe("tee pattern checks", () => {
  it.each(styles)("$fit $neckline: cap ease, rib neckband share and seams all pass", ({ fit, neckline }) => {
    const spec: GarmentSpec = { ...DEFAULT_SPEC, style: { ...DEFAULT_SPEC.style, fit, neckline } };
    const checks = patternChecks(draftPattern(spec));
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
    expect(patternChecks({ ...pattern, neckbandLength: pattern.necklineLength }).isBandOk).toBe(false);
    expect(patternChecks({ ...pattern, seamMismatch: 0.5 }).isSeamOk).toBe(false);
  });
});
