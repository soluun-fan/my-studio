import { describe, expect, it } from "vitest";
import { buildSewingSteps } from "@/app/(main)/studio/_features/buildSewingSteps";
import { DEFAULT_SPEC } from "@/lib/constants";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { GarmentSpec, StyleOptions } from "@/types/pattern";

// Seamstress review 2026-12-23: a shaped skirt was told to match hip notches its pieces do not have, and a dress with a circle skirt
// was hemmed 2.5 cm straight away, where the circle skirt alone hangs 24 h first and takes a narrow hem.
const styled = (kind: "skirt" | "dress", style: Partial<StyleOptions>): GarmentSpec => {
  const spec = applyGarmentKind(DEFAULT_SPEC, kind);
  return { ...spec, style: { ...spec.style, ...style } };
};
const titlesOf = (spec: GarmentSpec, lang: "en" | "mn" = "en") => buildSewingSteps(spec, getDictionary(lang).sewing, "halfFold").map(({ title }) => title);
const en = getDictionary("en").sewing;

describe("sewing steps match the paper", () => {
  it.each(["flared", "circle", "gathered"] as const)("a %s skirt's sides are sewn without a hip notch, which its pieces lack", (skirt) => {
    const spec = styled("skirt", { skirt });
    expect(draftPattern(spec).pieces.find(({ id }) => id === "skirtFront")!.notches).toHaveLength(0);
    const steps = buildSewingSteps(spec, en, "halfFold");
    expect(steps.some(({ detail }) => /notch/.test(detail) && /hip/.test(detail) && !/no hip notch/.test(detail))).toBe(false);
    expect(steps[1].title).toBe(en.skirtShapeSteps.sides.title);
  });

  it("a plain skirt still matches its hip notch", () => {
    const spec = styled("skirt", {});
    expect(draftPattern(spec).pieces.find(({ id }) => id === "skirtFront")!.notches.length).toBeGreaterThan(0);
    expect(titlesOf(spec)).toEqual(en.kindSteps.skirt.map(({ title }) => title));
  });

  it.each(["flared", "circle"] as const)("a dress with a %s skirt hangs, is levelled, then hemmed narrow, in both languages", (skirt) => {
    for (const lang of ["en", "mn"] as const) {
      const shape = getDictionary(lang).sewing.skirtShapeSteps;
      expect(titlesOf(styled("dress", { skirt }), lang).slice(-2)).toEqual([shape.level.title, shape.hemNarrow.title]);
    }
  });

  it("a straight or gathered dress keeps its 2.5 cm hem", () => {
    for (const skirt of ["straight", "gathered"] as const) expect(titlesOf(styled("dress", { skirt })).at(-1)).toBe(en.dressSteps.hem.title);
  });
});
