import { describe, expect, it } from "vitest";
import { buildSewingSteps } from "@/app/(main)/studio/_features/buildSewingSteps";
import { DEFAULT_SPEC } from "@/lib/constants";
import { sewingText as en } from "@/lib/i18n/en/sewingText";
import { sewingText as mn } from "@/lib/i18n/mn/sewingText";
import type { GarmentKind } from "@/types/pattern";

// Terminal C's live-site check (D-62): the seam allowance in the steps is written in the reader's own unit.
const KINDS: GarmentKind[] = ["tee", "dress", "skirt", "pants"];

describe("the seam allowance in the sewing steps", () => {
  it.each(KINDS)("reads см in Mongolian and cm in English for a %s", (kind) => {
    const spec = { ...DEFAULT_SPEC, kind };
    const sa = DEFAULT_SPEC.style.seamAllowance;
    const mnText = buildSewingSteps(spec, mn, "halfFold").map((step) => step.detail).join(" ");
    const enText = buildSewingSteps(spec, en, "halfFold").map((step) => step.detail).join(" ");
    expect(mnText).toContain(`${sa} см`);
    expect(mnText).not.toMatch(/\bcm\b/);
    expect(enText).toContain(`${sa} cm`);
  });
});
