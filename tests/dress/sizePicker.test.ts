import { describe, expect, it } from "vitest";
import { chartSizeOf } from "@/app/(main)/dress/_features/chartSizeOf";
import { getProfileLabel } from "@/app/(main)/dress/_features/getProfileLabel";
import { sizeChoices } from "@/app/(main)/dress/_features/sizeChoices";
import { assembleDress } from "@/lib/dress/assemble/assembleDress";
import { gradeDress } from "@/lib/dress/assemble/gradeDress";
import { DRESS_DEMO_PROFILE_CM } from "@/lib/dress/measurements/dressDemoProfile";
import { measurementsCmToMm } from "@/lib/dress/measurements/measurementsCmToMm";
import { profileSchema } from "@/lib/dress/schema/profileSchema";

const design = { garment: "dress", fabric: "medium_woven", fit: "fitted", sleeve: "long", skirt: "half_circle", length: "knee", closure: "center_back_zip" };
const labels = { sampleProfile: "sample", customProfile: "custom", chartSize: "Size {size}" };

describe("/dress size picker (plan B10)", () => {
  it("offers gradeDress's sizes, smallest first, each draftable", () => {
    const choices = sizeChoices(design);
    expect(choices.map(({ size }) => size)).toEqual(gradeDress(design).map(({ size }) => size));
    expect(choices.every(({ drafts }) => drafts)).toBe(true);
  });

  it("picking size 12 drafts exactly gradeDress's size 12", () => {
    const twelve = sizeChoices(design).find(({ size }) => size === "12")!;
    const graded = gradeDress(design).find(({ size }) => size === "12")!.result;
    expect(assembleDress(design, measurementsCmToMm(twelve.measurements))).toEqual(graded);
  });

  it("every size's measurements pass the measurement form's own check and read back as that size", () => {
    for (const { size, measurements } of sizeChoices(design)) {
      expect(profileSchema.safeParse(measurements).success, size).toBe(true);
      expect(chartSizeOf(measurements)).toBe(size);
      expect(getProfileLabel(measurements, labels)).toBe(`Size ${size}`);
    }
  });

  it("a hand edit after picking a size reads as custom", () => {
    const twelve = sizeChoices(design).find(({ size }) => size === "12")!.measurements;
    const edited = { ...twelve, waist: twelve.waist + 1 };
    expect(chartSizeOf(edited)).toBeNull();
    expect(getProfileLabel(edited, labels)).toBe("custom");
  });

  it("the sample profile (ALD 12 high-street, p.12) is not a p.13 chart size and keeps its own label", () => {
    expect(chartSizeOf(DRESS_DEMO_PROFILE_CM)).toBeNull();
    expect(getProfileLabel(DRESS_DEMO_PROFILE_CM, labels)).toBe("sample");
  });
});
