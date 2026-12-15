import { describe, expect, it } from "vitest";
import { easeRows } from "@/app/(main)/studio/_features/easeRows";
import { DEFAULT_SPEC, FIT_EASE } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { AvatarMeasures } from "@/types/garment3d";
import type { GarmentSpec } from "@/types/pattern";

/** A body taped at the garment's own measurements, so the ease is the draft's alone. */
const bodyOf = ({ measurements: m }: GarmentSpec): AvatarMeasures => ({
  height: 170, bust: m.chest, waist: m.waist, hip: m.hip, inseam: 78, backLength: 40, shoulder: 12, armLength: 58, neck: 36, upperArm: 28, thigh: 54,
});
const levelsOf = (spec: GarmentSpec) => easeRows(spec, draftPattern(spec), bodyOf(spec)).map(({ level }) => level);

// Plan H3: garment minus body at bust, waist, hip, hem, upper arm and neck.
describe("ease table", () => {
  it("gives a tee its fit's ease at the bust, and each row adds up", () => {
    for (const fit of ["slim", "regular", "oversized"] as const) {
      const spec = { ...DEFAULT_SPEC, style: { ...DEFAULT_SPEC.style, fit } };
      const rows = easeRows(spec, draftPattern(spec), bodyOf(spec));
      const bust = rows.find(({ level }) => level === "bust")!;
      expect(bust.ease).toBeCloseTo(FIT_EASE[fit], 6);
      for (const row of rows) {
        expect(row.ease).toBeCloseTo(row.garment - row.body, 9);
        expect(row.share).toBeCloseTo(row.ease / row.body, 9);
      }
    }
  });

  it("reads the levels each garment has", () => {
    expect(levelsOf(DEFAULT_SPEC)).toEqual(["bust", "waist", "hem", "upperArm", "neck"]);
    expect(levelsOf(applyGarmentKind(DEFAULT_SPEC, "skirt"))).toEqual(["waist", "hip", "hem"]);
    expect(levelsOf(applyGarmentKind(DEFAULT_SPEC, "pants"))).toEqual(["hip"]);
    const dress = levelsOf(applyGarmentKind(DEFAULT_SPEC, "dress"));
    expect(dress).toContain("bust");
    expect(dress).not.toContain("hem");
  });

  it("measures a looser tee as more ease and a bigger body as less", () => {
    const regular = easeRows(DEFAULT_SPEC, draftPattern(DEFAULT_SPEC), bodyOf(DEFAULT_SPEC))[0];
    const roomy = { ...DEFAULT_SPEC, style: { ...DEFAULT_SPEC.style, fit: "oversized" as const } };
    expect(easeRows(roomy, draftPattern(roomy), bodyOf(roomy))[0].ease).toBeGreaterThan(regular.ease);
    const bigger = { ...bodyOf(DEFAULT_SPEC), bust: DEFAULT_SPEC.measurements.chest + 10 };
    expect(easeRows(DEFAULT_SPEC, draftPattern(DEFAULT_SPEC), bigger)[0].ease).toBeCloseTo(regular.ease - 10, 9);
  });
});
