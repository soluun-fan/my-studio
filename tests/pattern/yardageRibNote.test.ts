import { describe, expect, it } from "vitest";
import { yardageNote } from "@/app/(main)/studio/_features/yardageNote";
import { DEFAULT_SPEC } from "@/lib/constants";
import { sewingText as en } from "@/lib/i18n/en/sewingText";
import { sewingText as mn } from "@/lib/i18n/mn/sewingText";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { estimateYardage } from "@/lib/pattern/estimateYardage";
import type { GarmentSpec } from "@/types/pattern";

// Terminal C's live-site check (D-62): the fabric note asks for rib only for a band the pattern leaves out of the fabric count.
const noteOf = (spec: GarmentSpec, text = en) => yardageNote(estimateYardage(draftPattern(spec)), text);
const withStyle = (style: Partial<GarmentSpec["style"]>): GarmentSpec => ({ ...DEFAULT_SPEC, style: { ...DEFAULT_SPEC.style, ...style } });

describe("the fabric note's rib", () => {
  it("asks for neckband rib on a crew tee, in both languages", () => {
    expect(noteOf(DEFAULT_SPEC)).toContain(en.ribFor.neckband);
    expect(noteOf(DEFAULT_SPEC, mn)).toContain(mn.ribFor.neckband);
  });

  it.each(["polo", "shirt", "mandarin"] as const)("asks for no rib on a %s collar (cut from the fabric)", (collar) => {
    expect(noteOf(withStyle({ collar }))).not.toMatch(/rib/i);
  });

  it("asks for waistband rib and elastic on a skirt and trousers, not neckband rib", () => {
    for (const kind of ["skirt", "pants"] as const) {
      const note = noteOf({ ...DEFAULT_SPEC, kind });
      expect(note).toContain(en.ribFor.waistband);
      expect(note).not.toContain(en.ribFor.neckband);
    }
  });
});
