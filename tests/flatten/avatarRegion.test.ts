import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { cutRegion } from "@/lib/flatten/cutRegion";
import { flatDistortion } from "@/lib/flatten/flatDistortion";
import { flatOutline } from "@/lib/flatten/flatOutline";
import { flattenPatch } from "@/lib/flatten/flattenPatch";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import type { SurfacePoint } from "@/types/flatten";

describe("3D pen on the avatar", () => {
  for (const kind of ["body", "form"] as const) {
    it(`cuts a front panel from the ${kind} and flattens it within 3 %, up on the body at the top`, () => {
      const { surface } = buildMannequin({ measurements: DEFAULT_SPEC.measurements, mannequin: { kind, gender: "female", display: "full", pose: "relaxed" } });
      const { positions, triangles } = surface;
      const count = positions.length / 3;
      let low = Infinity, high = -Infinity;
      for (let i = 0; i < count; i++) [low, high] = [Math.min(low, positions[i * 3 + 1]), Math.max(high, positions[i * 3 + 1])];
      // The mesh point nearest (x, y) on the front (+z) of the figure, as a pen point.
      const penAt = (x: number, y: number): SurfacePoint => {
        let best = 0, score = Infinity;
        for (let i = 0; i < count; i++) {
          const s = (positions[i * 3] - x) ** 2 + 4 * (positions[i * 3 + 1] - y) ** 2 - positions[i * 3 + 2];
          if (s < score) [best, score] = [i, s];
        }
        const at = triangles.indexOf(best), weights: [number, number, number] = [0, 0, 0];
        weights[at % 3] = 1;
        return { triangle: Math.floor(at / 3), weights };
      };
      const below = low + (high - low) * 0.62, above = low + (high - low) * 0.72;
      const region = cutRegion(surface, [penAt(-0.08, below), penAt(0.08, below), penAt(0.08, above), penAt(-0.08, above)]);
      const flat = flattenPatch(region.patch);
      const { area } = flatDistortion(region.patch, flat.points);
      expect(Math.min(...area)).toBeGreaterThan(0.97);
      expect(Math.max(...area)).toBeLessThan(1.03);
      const outline = flatOutline(region, flat);
      expect(outline.outline.length).toBeGreaterThanOrEqual(4);
      // Pen loop starts low and its third point is high: higher on the body is smaller pattern y.
      expect(outline.outline[1].to.y).toBeLessThan(outline.start.y - 5);
    });
  }
});
