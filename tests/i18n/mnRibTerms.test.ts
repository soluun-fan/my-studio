import { describe, expect, it } from "vitest";
import { fabricNames } from "@/lib/i18n/mn/fabricNames";
import { patternText } from "@/lib/i18n/mn/patternText";
import { sewingText } from "@/lib/i18n/mn/sewingText";

// Seamstress review (2026-12-21), terms from docs/research/mn-text-review.md: rib is судалтай сүлжмэл, elastic is резин, so a
// seamstress buys rib for the neckband and cuffs, not elastic; the waistband is бүслүүр, apart from the sash (бүс).
describe("Mongolian rib and waistband terms", () => {
  it.each([
    ["the crew neckband step", sewingText.steps.crew.detail],
    ["the long sleeve hem's cuff", sewingText.steps.sleeveHemLong.detail],
    ["the tee's neckband rib note", sewingText.ribFor.neckband],
    ["the rib knit fabric", fabricNames.ribKnit],
  ])("%s calls rib судалтай сүлжмэл, never резин", (_, text) => {
    expect(text.toLowerCase()).toContain("судалтай сүлжмэл");
    expect(text.toLowerCase()).not.toContain("резин");
  });

  it("the waistband note asks for rib and elastic by their own names", () => {
    expect(sewingText.ribFor.waistband).toContain("судалтай сүлжмэл");
    expect(sewingText.ribFor.waistband).toContain("резин");
  });

  it("the waistband and the sash are named apart, in the pieces and the steps", () => {
    expect(patternText.pieces.waistband).not.toBe(patternText.pieces.sash);
    const steps = [...sewingText.kindSteps.skirt, ...sewingText.kindSteps.pants].map(({ title, detail }) => `${title} ${detail}`).join(" ");
    expect(steps).toContain(patternText.pieces.waistband);
    expect(steps).not.toMatch(/(^|[^а-яөүё])(бүс|бүсийг|бүсэд)([^а-яөүёл]|$)/i);
  });
});
