import { describe, expect, it } from "vitest";
import { buildSewingSteps } from "@/app/(main)/studio/_features/buildSewingSteps";
import { readGarmentParam } from "@/app/(main)/studio/_features/readGarmentParam";
import { DEFAULT_SPEC } from "@/lib/constants";
import { getDictionary } from "@/lib/i18n/getDictionary";

// Terminal C's live-site check (D-62): `?garment=dress` alone opened a tee, and Mongolian steps wrote the seam allowance in "cm".
describe("links and units", () => {
  it("reads a bare garment kind, and nothing else", () => {
    expect(readGarmentParam("dress")).toBe("dress");
    expect(readGarmentParam("jacket")).toBe("jacket");
    expect(readGarmentParam("hat")).toBeUndefined();
    expect(readGarmentParam(["dress"])).toBeUndefined();
    expect(readGarmentParam(undefined)).toBeUndefined();
  });

  it("writes the seam allowance in each language's unit", () => {
    const mn = buildSewingSteps(DEFAULT_SPEC, getDictionary("mn").sewing, "halfFold").map(({ detail }) => detail).join(" ");
    const en = buildSewingSteps(DEFAULT_SPEC, getDictionary("en").sewing, "halfFold").map(({ detail }) => detail).join(" ");
    expect(mn).toContain(`${DEFAULT_SPEC.style.seamAllowance} см`);
    expect(mn).not.toMatch(/\d cm/);
    expect(en).toContain(`${DEFAULT_SPEC.style.seamAllowance} cm`);
  });
});
