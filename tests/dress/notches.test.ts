import { describe, expect, it } from "vitest";
import { assembleDress } from "@/lib/dress/assemble/assembleDress";
import { measurementsCmToMm } from "@/lib/dress/measurements/measurementsCmToMm";
import type { DressDesign } from "@/types/dressPattern";
import type { Point } from "@/types/pattern";
import { ALD_CHART_PROFILES_CM } from "./fixtures/aldChartProfiles";

const SKIRTS: DressDesign["skirt"][] = ["straight", "half_circle", "full_circle", "gathered"];

/** Shortest distance from a point to a closed polyline. */
const distanceToPolyline = (p: Point, line: Point[]) =>
  Math.min(
    ...line.map((a, i) => {
      const b = line[(i + 1) % line.length];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
      return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
    }),
  );

describe("side seam notches (D-18)", () => {
  it.each(SKIRTS)("%s skirt: 4 notches, paired by distance, cut into the allowance", (skirt) => {
    for (const profile of Object.values(ALD_CHART_PROFILES_CM)) {
      const design: DressDesign = { garment: "dress", fabric: "medium_woven", fit: "fitted", sleeve: "sleeveless", skirt, length: "knee", closure: "side_zip" };
      const result = assembleDress(design, measurementsCmToMm(profile));
      if (result.status !== "ok") throw new Error("unsupported");
      const { notches, pieces } = result.pattern;
      expect(notches).toHaveLength(4);

      for (const notch of notches) {
        const partner = notches.find((other) => other.edgeId === notch.partnerEdgeId);
        expect(partner, notch.edgeId).toBeDefined();
        expect(Math.abs((partner?.distance_mm ?? 0) - notch.distance_mm)).toBeLessThanOrEqual(1);

        // The outer end of the notch (seam point + allowance along the outward normal) lies on the cut line.
        const piece = pieces.find((candidate) => candidate.id === notch.pieceId);
        const outer = { x: notch.at.x + notch.normal.x * notch.allowance_mm, y: notch.at.y + notch.normal.y * notch.allowance_mm };
        expect(distanceToPolyline(outer, piece?.cutLine ?? []), notch.edgeId).toBeLessThan(1.5);
      }
    }
  });
});
