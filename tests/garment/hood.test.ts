import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC, VIEWER } from "@/lib/constants";
import { drapedParts } from "@/lib/garment/drapedParts";
import { settleGarment } from "@/lib/garment/settleGarment";
import { wearerOf } from "@/lib/garment/wearerOf";
import { clothFormOf } from "@/lib/mannequin/clothFormOf";
import type { FabricId } from "@/types/fabric";
import type { GarmentSpec } from "@/types/pattern";
import { garmentCrossings } from "./garmentCrossings";

// The hood (D-58) on the whole body, whose plain skull cloth meets only for a hooded garment: it rests on the head and shoulders.
const MANNEQUIN = { kind: "body", gender: "female", display: "full", pose: "relaxed" } as const;
const HOODED: GarmentSpec = { ...DEFAULT_SPEC, style: { ...DEFAULT_SPEC.style, collar: "hood" } };

describe.each<FabricId>(["jersey", "fleece"])("a hooded tee in %s", (fabric) => {
  const { design, cut, mesh, positions: p } = settleGarment({ spec: HOODED, fabric, mannequin: MANNEQUIN });
  const parts = new Map(drapedParts(design, cut, p).map((part) => [part.key, part.position]));
  const heights = (key: string) => Array.from(parts.get(key)!).filter((_, k) => k % 3 === 1);
  const { positions } = clothFormOf(wearerOf(HOODED, MANNEQUIN)).mannequin.surface;
  const crown = Array.from(positions).filter((_, k) => k % 3 === 1).reduce((top, y) => Math.max(top, y), -Infinity);

  it("rests on the head and shoulders, sewn to the neckline, nothing through anything", () => {
    expect(Array.from(p).every(Number.isFinite)).toBe(true);
    const halves = ["hoodLeft", "hoodRight"].map(heights);
    const said = JSON.stringify({ crown, neckY: VIEWER.neckY, hood: halves.map((ys) => [Math.min(...ys), Math.max(...ys)]) });
    for (const ys of halves) {
      // Its top lies on the crown (not sunk into the head, not standing above it) and its neck edge down at the neckline.
      expect(Math.max(...ys), said).toBeGreaterThan(crown - 0.02);
      expect(Math.max(...ys), said).toBeLessThan(crown + 0.06);
      expect(Math.min(...ys), said).toBeLessThan(VIEWER.neckY + 0.02);
    }
    expect(garmentCrossings(p, mesh.triangles), said).toBe(0);
  });
}, 900000);
