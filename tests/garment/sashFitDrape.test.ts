import { describe, expect, it } from "vitest";
import { DISPLAY_FIGURES } from "@/app/(main)/studio/_features/displayFigures";
import { DEFAULT_SPEC, VIEWER } from "@/lib/constants";
import { deelInputOf } from "@/lib/deel/deelInputOf";
import { draftDeel } from "@/lib/deel/draftDeel";
import { settleGarment } from "@/lib/garment/settleGarment";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import type { FabricId } from "@/types/fabric";
import type { MannequinSettings } from "@/types/garment3d";
import type { GarmentSpec } from "@/types/pattern";
import type { SashFit } from "@/types/style";
import { garmentCrossings } from "./garmentCrossings";

// D-96: each sash fit keeps the sash at the waist with no more cloth through cloth than the sash as Uran ties it.
const FORM: MannequinSettings = { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" };
const SHOP: MannequinSettings = { kind: "body", gender: "female", display: "full", pose: "relaxed", ...DISPLAY_FIGURES.female };
const DEEL = applyGarmentKind(DEFAULT_SPEC, "deel"), DRESS = applyGarmentKind(DEFAULT_SPEC, "dress");
const deel = (sashFit?: SashFit): GarmentSpec => ({ ...DEEL, style: { ...DEEL.style, hasSash: true, sashFit }, measurements: { ...DEEL.measurements, length: 140, sleeve: 76 } });
const dress = (sashFit?: SashFit): GarmentSpec => ({ ...DRESS, style: { ...DRESS.style, hasSash: true, sashFit }, measurements: { ...DRESS.measurements, length: 130 } });
const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

/** Crossings, and how far (m) the sash's middle sits from `waistY`. */
function worn(spec: GarmentSpec, fabric: FabricId, mannequin: MannequinSettings, waistY: number) {
  const { design, cut, mesh, positions } = settleGarment({ spec, fabric, mannequin });
  const k = design.pieces.findIndex(({ key }) => key === "sash");
  const heights = Array.from(cut.panels[k].particleOf, (v) => positions[v * 3 + 1]);
  return { crossings: garmentCrossings(positions, mesh.triangles), fromWaist: Math.abs(mean(heights) - waistY), isFinite: Array.from(positions).every(Number.isFinite) };
}

describe.each([["jersey"], ["linen"], ["silk"]] as [FabricId][])("a belted deel in %s on the dress form, its sash tied snug or loose", (fabric) => {
  it("keeps the sash at the waist line, with no more cloth through cloth than as tied", () => {
    const waistY = VIEWER.neckY - draftDeel(deelInputOf(deel())).waistY / 1000;
    const tied = worn(deel(), fabric, FORM, waistY);
    for (const fit of ["snug", "loose"] as const) {
      const fitted = worn(deel(fit), fabric, FORM, waistY), said = JSON.stringify({ fabric, fit, tied, fitted });
      expect(fitted.isFinite, said).toBe(true);
      expect(fitted.crossings, said).toBeLessThanOrEqual(tied.crossings);
      expect(fitted.fromWaist, said).toBeLessThan(0.08);
    }
  }, 2_700_000);
});

describe("a belted dress in jersey on the shop mannequin, its sash tied snug or loose", () => {
  it("keeps the sash at the waist, with no more cloth through cloth than as tied", () => {
    const tied = worn(dress(), "jersey", SHOP, 0);
    for (const fit of ["snug", "loose"] as const) {
      const fitted = worn(dress(fit), "jersey", SHOP, 0), said = JSON.stringify({ fit, tied, fitted });
      expect(fitted.isFinite, said).toBe(true);
      expect(fitted.crossings, said).toBeLessThanOrEqual(tied.crossings);
      // Against the sash as tied, not the waist: a dress's sash sits on its waist seam.
      expect(Math.abs(fitted.fromWaist - tied.fromWaist), said).toBeLessThan(0.03);
    }
  }, 1_800_000);
});
