import { describe, expect, it } from "vitest";
import { DISPLAY_FIGURES } from "@/app/(main)/studio/_features/displayFigures";
import { DEFAULT_SPEC, VIEWER } from "@/lib/constants";
import { deelInputOf } from "@/lib/deel/deelInputOf";
import { DEEL_DRAPE_FABRICS } from "@/lib/deel/deelDrapeFabrics";
import { draftDeel } from "@/lib/deel/draftDeel";
import { settleGarment } from "@/lib/garment/settleGarment";
import { sewnGarmentOf } from "@/lib/garment/sewnGarmentOf";
import { wearerOf } from "@/lib/garment/wearerOf";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import type { MannequinSettings } from "@/types/garment3d";
import type { GarmentSpec } from "@/types/pattern";
import { garmentCrossings } from "../garment/garmentCrossings";

// Photo plan P1: the green deel with a belt, long-sleeved, on the woman's shop mannequin in every cloth the studio drapes a deel in.
// Owner, 2026-12-22: on the shop mannequin, not the armless dress form, whose empty sleeves hang where a sash is tied.
const FORM: MannequinSettings = { kind: "body", gender: "female", display: "full", pose: "relaxed", ...DISPLAY_FIGURES.female };
const DEEL = applyGarmentKind(DEFAULT_SPEC, "deel");
const BELTED: GarmentSpec = { ...DEEL, style: { ...DEEL.style, hasSash: true }, measurements: { ...DEEL.measurements, length: 140, sleeve: 76 } };
const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

describe.each(DEEL_DRAPE_FABRICS.map((fabric) => [fabric]))("a belted deel in %s on the shop mannequin", (fabric) => {
  const { design, cut, arranged } = sewnGarmentOf(BELTED, wearerOf(BELTED, FORM));
  const { mesh, positions: p } = settleGarment({ spec: BELTED, fabric, mannequin: FORM });
  const indexOf = (key: string) => design.pieces.findIndex((piece) => piece.key === key);
  const heights = (key: string) => Array.from(cut.panels[indexOf(key)].particleOf, (v) => p[v * 3 + 1]);
  // Laid out, before any seam is sewn, a piece's points are its own (`cut.first`), not yet the garment's shared ones.
  const laidHeights = (key: string) => cut.panels[indexOf(key)].points.map((_, local) => arranged[(cut.first[indexOf(key)] + local) * 3 + 1]);

  it("settles with no cloth through cloth", () => {
    expect(Array.from(p).every(Number.isFinite)).toBe(true);
    expect(garmentCrossings(p, mesh.triangles)).toBe(0);
  });

  it("keeps its collar at the neck", () => {
    expect(Math.abs(mean(heights("deelCollar")) - mean(laidHeights("deelCollar")))).toBeLessThan(0.06);
  });

  it("lets its long sleeves hang down the arms", () => {
    for (const key of design.pieces.map((piece) => piece.key).filter((key) => key.startsWith("deelSleeve"))) {
      expect(Math.min(...heights(key)), key).toBeLessThan(VIEWER.neckY - 0.35);
    }
  });

  it("wears its sash round the waist line", () => {
    const waistY = VIEWER.neckY - draftDeel(deelInputOf(BELTED)).waistY / 1000;
    expect(Math.abs(mean(heights("sash")) - waistY)).toBeLessThan(0.08);
  });
}, 900000);
