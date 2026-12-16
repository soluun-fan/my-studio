import { describe, expect, it } from "vitest";
import { assembleDress } from "@/lib/dress/assemble/assembleDress";
import { gradeDress } from "@/lib/dress/assemble/gradeDress";
import { measurementsCmToMm } from "@/lib/dress/measurements/measurementsCmToMm";
import type { Point } from "@/types/pattern";
import { ALD_CHART_PROFILES_CM } from "./fixtures/aldChartProfiles";

const FITS = ["fitted", "semi_fitted", "relaxed"];
const SLEEVES = ["sleeveless", "short", "elbow", "three_quarter", "long"];
const SKIRTS = ["straight", "half_circle", "full_circle", "gathered"];
const DESIGNS = FITS.flatMap((fit) => SLEEVES.flatMap((sleeve) => SKIRTS.map((skirt) => ({ garment: "dress", fabric: "medium_woven", fit, sleeve, skirt, length: "knee", closure: "center_back_zip" }))));

const area = (points: Point[]) => Math.abs(points.reduce((sum, p, k) => { const q = points[(k + 1) % points.length]; return sum + p.x * q.y - q.x * p.y; }, 0)) / 2;
const width = (points: Point[]) => Math.max(...points.map((p) => p.x)) - Math.min(...points.map((p) => p.x));

describe("grading over the ALD p.13 chart (plan B10)", () => {
  it("drafts every size of every dress design, smallest first, each passing every error check", () => {
    for (const design of DESIGNS) {
      const graded = gradeDress(design);
      expect(graded.map(({ size }) => size)).toEqual(["8", "12", "16", "20", "24"]);
      for (const { size, result } of graded) {
        if (result.status !== "ok") throw new Error(`${JSON.stringify(design)} size ${size}: ${result.reasons.join(", ")}`);
        const failed = result.checks.filter((check) => check.severity === "error" && !check.passed);
        expect(failed, `${design.fit} ${design.sleeve} ${design.skirt} size ${size}`).toEqual([]);
      }
    }
  });

  it("each size has the same pieces and the same notches, and every piece grows from size to size", () => {
    for (const design of DESIGNS) {
      const patterns = gradeDress(design).map(({ result }) => (result.status === "ok" ? result.pattern : null));
      const [first] = patterns;
      for (const pattern of patterns) {
        expect(pattern!.pieces.map((piece) => piece.id)).toEqual(first!.pieces.map((piece) => piece.id));
        expect(pattern!.notches.length).toBe(first!.notches.length);
        expect(pattern!.seams.map((seam) => `${seam.a}~${seam.b}`)).toEqual(first!.seams.map((seam) => `${seam.a}~${seam.b}`));
      }
      for (let k = 1; k < patterns.length; k++) {
        patterns[k]!.pieces.forEach((piece, n) => {
          const smaller = patterns[k - 1]!.pieces[n];
          const label = `${design.fit} ${design.sleeve} ${design.skirt} ${piece.id} size step ${k}`;
          expect(area(piece.cutLine), label).toBeGreaterThan(area(smaller.cutLine));
          expect(width(piece.cutLine), label).toBeGreaterThanOrEqual(width(smaller.cutLine) - 0.5);
        });
      }
    }
  });

  it("a graded size is the same draft as the chart profile drafted on its own", () => {
    const design = DESIGNS[7];
    const twelve = gradeDress(design).find(({ size }) => size === "12")!.result;
    const direct = assembleDress(design, measurementsCmToMm(ALD_CHART_PROFILES_CM.size12));
    expect(twelve).toEqual(direct);
  });
});
