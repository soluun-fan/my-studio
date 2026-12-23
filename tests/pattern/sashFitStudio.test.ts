import { describe, expect, it } from "vitest";
import { readSpecParams } from "@/app/(main)/studio/_features/readSpecParams";
import { clothSpecKey } from "@/app/(main)/studio/_features/clothSpecKey";
import { DISPLAY_FIGURES } from "@/app/(main)/studio/_features/displayFigures";
import { DEFAULT_SPEC } from "@/lib/constants";
import { sewnGarmentOf } from "@/lib/garment/sewnGarmentOf";
import { wearerOf } from "@/lib/garment/wearerOf";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { studioSpecHref } from "@/lib/pattern/studioSpecHref";
import type { MannequinSettings } from "@/types/garment3d";
import type { GarmentKind, GarmentSpec } from "@/types/pattern";
import type { SashFit } from "@/types/style";

// D-96: the sash tied snug or loose, on a dress and a deel; as Uran ties it when no fit is chosen.
const SHOP: MannequinSettings = { kind: "body", gender: "female", display: "full", pose: "relaxed", ...DISPLAY_FIGURES.female };
const belted = (kind: GarmentKind, sashFit?: SashFit): GarmentSpec => {
  const base = applyGarmentKind(DEFAULT_SPEC, kind);
  return { ...base, style: { ...base.style, hasSash: true, ...(sashFit && { sashFit }) }, measurements: { ...base.measurements, ...(kind === "deel" ? { length: 140, sleeve: 76 } : { length: 130 }) } };
};
const tied = (spec: GarmentSpec) => {
  const { design } = sewnGarmentOf(spec, wearerOf(spec, SHOP));
  return { length: design.pieces.find(({ key }) => key === "sash")!.elasticLength!, drawnIn: design.drawnIn };
};

describe.each(["dress", "deel"] as const)("the sash fit on a %s (D-96)", (kind) => {
  it("ties 3 cm shorter snug and 5 cm longer loose, the cloth under it drawn in with it", () => {
    const [regular, snug, loose] = [tied(belted(kind)), tied(belted(kind, "snug")), tied(belted(kind, "loose"))];
    expect(snug.length - regular.length).toBeCloseTo(-0.03, 6);
    expect(loose.length - regular.length).toBeCloseTo(0.05, 6);
    if (regular.drawnIn && snug.drawnIn) expect(snug.drawnIn.share).toBeLessThan(regular.drawnIn.share);
  }, 120_000);

  it("is a different cloth (in the drape key) and travels in the link", () => {
    expect(clothSpecKey(belted(kind, "loose"))).not.toBe(clothSpecKey(belted(kind)));
    const linked = readSpecParams(Object.fromEntries(new URLSearchParams(studioSpecHref(belted(kind, "snug")).split("?")[1])));
    expect(linked?.style.sashFit).toBe("snug");
    expect(studioSpecHref(belted(kind))).not.toMatch(/sashFit/);
  });
});
