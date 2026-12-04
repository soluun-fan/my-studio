import { describe, expect, it } from "vitest";
import { assembleDress } from "@/lib/dress/assemble/assembleDress";
import { measurementsCmToMm } from "@/lib/dress/measurements/measurementsCmToMm";
import { edgeLength } from "@/lib/dress/pattern/edgeLength";
import { ALD_CHART_PROFILES_CM } from "./fixtures/aldChartProfiles";

const base = { garment: "dress", fabric: "medium_woven", fit: "fitted", sleeve: "sleeveless", skirt: "straight", length: "knee", closure: "center_back_zip" };

describe("body dimensions, not just matching seams", () => {
  it("straight skirt responds to hips independently of bust and retains matched waist seams", () => {
    for (const hips of [94, 104, 114]) {
      const result = assembleDress(base, measurementsCmToMm({ ...ALD_CHART_PROFILES_CM.size12, hips }));
      expect(result.status).toBe("ok");
      if (result.status !== "ok") return;
      const skirts = result.pattern.pieces.filter((p) => p.id.startsWith("skirt"));
      const circumference = 2 * skirts.reduce((sum, p) => sum + edgeLength(p, `${p.id}.hem`), 0);
      expect(circumference).toBeCloseTo(hips * 10 + 50, 1);
      expect(result.checks.filter((c) => !c.passed && c.severity === "error")).toEqual([]);
    }
  });
  it("rejects invalid measurements before constructing geometry", () => {
    for (const bust of [0, NaN, Infinity, -100]) {
      expect(assembleDress(base, { ...measurementsCmToMm(ALD_CHART_PROFILES_CM.size12), bust }).status).toBe("unsupported");
    }
  });
});

describe("expanded pattern modules", () => {
  it("drafts the ALD size-12 long sleeve at the wrist and cap ease", () => {
    const profile = ALD_CHART_PROFILES_CM.size12;
    const result = assembleDress({ ...base, sleeve: "long" }, measurementsCmToMm(profile));
    expect(result.status).toBe("ok");
    if (result.status !== "ok") return;
    const sleeve = result.pattern.pieces.find((piece) => piece.id === "sleeve");
    expect(sleeve).toBeDefined();
    if (!sleeve) return;
    expect(edgeLength(sleeve, "sleeve.hem")).toBeCloseTo(profile.wrist * 10, 1);
    expect(result.checks.find((check) => check.check === "sleeve_wrist_opening")?.passed).toBe(true);
  });

  it.each(Object.entries(ALD_CHART_PROFILES_CM))("sleeves and skirt sets on %s", (_, profile) => {
    for (const fit of ["fitted", "semi_fitted", "relaxed"])
      for (const sleeve of ["short", "elbow", "three_quarter", "long"]) {
        const result = assembleDress({ ...base, fit, sleeve }, measurementsCmToMm(profile));
        expect(result.status, `${fit} ${sleeve}`).toBe("ok");
        if (result.status !== "ok") continue;
        const failed = result.checks.filter((c) => !c.passed && c.severity === "error");
        expect(failed.map((c) => c.check), `${fit} ${sleeve}`).toEqual([]);
        expect(result.pattern.pieces.map((p) => p.id)).toContain("sleeve");
      }
    for (const skirt of ["half_circle", "full_circle", "gathered"]) {
      const result = assembleDress({ ...base, garment: "skirt", skirt }, measurementsCmToMm(profile));
      expect(result.status).toBe("ok");
      if (result.status !== "ok") continue;
      expect(result.pattern.pieces.map((p) => p.id)).toEqual(["skirt_back", "skirt_front", "waistband"]);
      expect(result.checks.filter((c) => !c.passed && c.severity === "error")).toEqual([]);
      const band = result.pattern.pieces[2];
      expect(edgeLength(band, "waistband.facing")).toBeCloseTo(profile.waist * 10 + 10, 2);
    }
  });
});
