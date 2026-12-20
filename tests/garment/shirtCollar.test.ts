import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { drapedParts } from "@/lib/garment/drapedParts";
import { settleGarment } from "@/lib/garment/settleGarment";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { GarmentSpec } from "@/types/pattern";
import { garmentCrossings } from "./garmentCrossings";

// Photo plan E1: a shirt collar on a stand (ALD p.72 ref. 9, D-51) over the polo's placket (D-49).
const MANNEQUIN = { kind: "form", gender: "female", display: "torso", pose: "relaxed" } as const;
const SHIRT: GarmentSpec = { ...DEFAULT_SPEC, style: { ...DEFAULT_SPEC.style, collar: "shirt" } };
const range = (values: number[]) => [Math.min(...values), Math.max(...values)];

describe("a shirt collar on a stand", () => {
  it("drafts the stand and the collar, each the whole neckline long, with the placket", () => {
    const pattern = draftPattern(SHIRT);
    expect(pattern.pieces.map(({ id }) => id)).toEqual(["front", "back", "sleeve", "collarStand", "collar", "placket"]);
    expect(pattern.neckbandLength).toBeCloseTo(pattern.necklineLength, 6);
  });

  describe("draped", () => {
    const { design, cut, mesh, positions: p } = settleGarment({ spec: SHIRT, fabric: "jersey", mannequin: MANNEQUIN });
    const parts = new Map(drapedParts(design, cut, p).map((part) => [part.key, part.position]));
    const heights = (key: string) => Array.from(parts.get(key)!).filter((_, k) => k % 3 === 1);

    it("turns the collar down from the stand's top over the stand, nothing through anything", () => {
      expect(Array.from(p).every(Number.isFinite)).toBe(true);
      expect(design.seams.find(({ a }) => a.join() === "collarStand,top")?.isFold).toBeUndefined();
      const [stand, collar] = [range(heights("collarStand")), range(heights("collarFall"))];
      const said = JSON.stringify({ stand, collar });
      expect(Math.abs(collar[1] - stand[1]), said).toBeLessThan(0.005);
      // 5 cm deep against a 3 cm stand: it reaches below the stand's foot.
      expect(collar[0], said).toBeLessThan(stand[0]);
      expect(garmentCrossings(p, mesh.triangles), said).toBe(0);
    });
  });
}, 600000);
