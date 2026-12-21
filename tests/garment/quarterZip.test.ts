import { describe, expect, it } from "vitest";
import { patternChecks } from "@/app/(main)/studio/_features/patternChecks";
import { DEFAULT_SPEC } from "@/lib/constants";
import { drapedParts } from "@/lib/garment/drapedParts";
import { settleGarment } from "@/lib/garment/settleGarment";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { GarmentSpec } from "@/types/pattern";
import { garmentCrossings } from "./garmentCrossings";

// Photo plan E1, closures: a quarter zip (D-53) under a mandarin collar.
const MANNEQUIN = { kind: "form", gender: "female", display: "torso", pose: "relaxed" } as const;
const ZIP: GarmentSpec = { ...DEFAULT_SPEC, style: { ...DEFAULT_SPEC.style, collar: "mandarin", closure: "zip" } };
const range = (values: number[]) => [Math.min(...values), Math.max(...values)];

describe("a quarter zip", () => {
  it("cuts an 18 cm opening 1 cm wide, with no placket strips to cut, and passes the neck checks", () => {
    const pattern = draftPattern(ZIP);
    expect(pattern.pieces.map(({ id }) => id)).toEqual(["front", "back", "sleeve", "collar"]);
    const front = pattern.pieces[0];
    expect(front.start).toEqual({ x: 0, y: draftPattern(DEFAULT_SPEC).pieces[0].start.y + 18 });
    expect(front.outline[0].to.x).toBeCloseTo(0.5, 6);
    const checks = patternChecks(pattern, "poplin");
    expect(checks.isNeckOpeningOk).toBe(true);
    expect(checks.isBandOk).toBe(true);
  });

  describe("draped", () => {
    const { design, cut, mesh, positions: p } = settleGarment({ spec: ZIP, fabric: "jersey", mannequin: MANNEQUIN });
    const parts = new Map(drapedParts(design, cut, p).map((part) => [part.key, part.position]));
    const heights = (key: string) => Array.from(parts.get(key)!).filter((_, k) => k % 3 === 1);

    it("lays both tapes in the opening, zipped together, under the collar, nothing through anything", () => {
      expect(Array.from(p).every(Number.isFinite)).toBe(true);
      const said = JSON.stringify({ left: range(heights("placketUnder")), right: range(heights("placketOver")), collar: range(heights("collarStand")) });
      for (const tape of ["placketUnder", "placketOver"]) {
        const [low, high] = range(heights(tape));
        expect(high - low, said).toBeGreaterThan(0.15);
        expect(high, said).toBeLessThan(range(heights("collarStand"))[1]);
      }
      expect(garmentCrossings(p, mesh.triangles), said).toBe(0);
    });
  });
}, 600000);
