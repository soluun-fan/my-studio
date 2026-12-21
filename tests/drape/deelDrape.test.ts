import { describe, expect, it } from "vitest";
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

// Photo plan P1: the green deel with a belt, long-sleeved, on the woman's dress form in every cloth the studio drapes a deel in.
const FORM: MannequinSettings = { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" };
const DEEL = applyGarmentKind(DEFAULT_SPEC, "deel");
const BELTED: GarmentSpec = { ...DEEL, style: { ...DEEL.style, hasSash: true }, measurements: { ...DEEL.measurements, length: 140, sleeve: 76 } };
const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

describe.each(DEEL_DRAPE_FABRICS.map((fabric) => [fabric]))("a belted deel in %s on the dress form", (fabric) => {
  const { design, cut, arranged } = sewnGarmentOf(BELTED, wearerOf(BELTED, FORM));
  const { mesh, positions: p } = settleGarment({ spec: BELTED, fabric, mannequin: FORM });
  const heights = (key: string) => {
    const k = design.pieces.findIndex((piece) => piece.key === key);
    return Array.from(cut.panels[k].particleOf, (v) => p[v * 3 + 1]);
  };

  it("settles with no cloth through cloth", () => {
    expect(Array.from(p).every(Number.isFinite)).toBe(true);
    expect(garmentCrossings(p, mesh.triangles)).toBe(0);
  });

  it("keeps its collar at the neck", () => {
    // Where it was put on: the arranged points run piece by piece (`cut.first`), as in tests/garment/deel.
    const k = design.pieces.findIndex((piece) => piece.key === "deelCollar"), { first } = cut;
    const put = mean(cut.panels[k].points.map((__, local) => arranged[(first[k] + local) * 3 + 1]));
    expect(Math.abs(mean(heights("deelCollar")) - put)).toBeLessThan(0.06);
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
