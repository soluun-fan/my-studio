import { describe, expect, it } from "vitest";
import { GARMENT_MASK } from "@/lib/photo/garmentMaskValues";
import { hemFromScans } from "@/lib/photo/hemFromScans";
import { maskHemY } from "@/lib/photo/maskHemY";
import { maskOfCategories } from "@/lib/photo/maskOfCategories";
import { maskSleeveEnd } from "@/lib/photo/maskSleeveEnd";
import { photoRegions } from "@/lib/photo/photoRegions";
import type { GarmentMask, PhotoPose } from "@/types/photo";

const LABELS = ["background", "hair", "body-skin", "face-skin", "clothes", "others"];
const at = (x: number, y: number) => ({ x, y, visibility: 1 });
/** The same figure as the colour scan's tests: 200 × 400, shoulders 70, hips 200, knees 300, ankles 390. */
const POSE: PhotoPose = {
  shoulderL: at(135, 70), shoulderR: at(65, 70), elbowL: at(150, 140), elbowR: at(50, 140), wristL: at(155, 200), wristR: at(45, 200),
  hipL: at(120, 200), hipR: at(80, 200), kneeL: at(120, 300), kneeR: at(80, 300), ankleL: at(120, 390), ankleR: at(80, 390),
};

/** A 200 × 400 mask drawn by `valueAt`. */
function mask(valueAt: (x: number, y: number) => number): GarmentMask {
  const width = 200, height = 400, pixels = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) pixels[y * width + x] = valueAt(x, y);
  return { width, height, pixels };
}
const { garment: G, skin: S, other: O } = GARMENT_MASK;
/** A garment over the torso from row 60 to `hemRow`, bare legs below. */
const dressTo = (hemRow: number, gapRows: [number, number] = [0, 0]) =>
  mask((x, y) => (y >= gapRows[0] && y < gapRows[1] ? O : y >= 60 && y < hemRow && x >= 60 && x <= 140 ? G : y >= hemRow && x >= 75 && x <= 125 ? S : O));
const column = (kind: "tee" | "pants" = "tee") => photoRegions(POSE, kind, 200).columns;

describe("the clothes mask", () => {
  it("finds the classes by the model's names, never by their numbers", () => {
    const reordered = ["clothes", "background", "body-skin"];
    const made = maskOfCategories(Uint8Array.from([0, 1, 2, 2]), 2, 2, reordered);
    expect(Array.from(made!.pixels)).toEqual([G, O, S, S]);
    expect(Array.from(maskOfCategories(Uint8Array.from([4, 2, 0, 5]), 2, 2, LABELS)!.pixels)).toEqual([G, S, O, O]);
    expect(maskOfCategories(Uint8Array.from([0]), 1, 1, ["background", "person"])).toBeNull();
  });

  it("follows the clothes down a column to the hem, across a fold it misread", () => {
    for (const hemRow of [180, 250, 330]) expect(maskHemY(dressTo(hemRow), column()[0])).toBe(hemRow);
    expect(maskHemY(dressTo(280, [220, 224]), column()[0])).toBe(280);
  });

  it("clothes running out of the frame reach the last row; a column that starts off the clothes gives nothing", () => {
    expect(maskHemY(dressTo(400), column()[0])).toBe(399);
    expect(maskHemY(mask(() => S), column()[0])).toBeNull();
  });

  it("follows each trouser leg", () => {
    const trousers = mask((x, y) => (y >= 190 && y < 360 && x >= 75 && x <= 125 ? G : y >= 360 ? S : O));
    for (const leg of column("pants")) expect(maskHemY(trousers, leg)).toBe(360);
  });

  it("finds where a sleeve ends on the arm by bare skin, for each arm", () => {
    const halfToElbow = mask((x, y) => {
      const nearArm = (shoulder: number) => Math.abs(x - (shoulder + ((y - 70) / 70) * (shoulder > 100 ? 15 : -15))) <= 6;
      if (y < 70 || y > 200 || !(nearArm(135) || nearArm(65))) return O;
      return y < 105 ? G : S;
    });
    expect(maskSleeveEnd(halfToElbow, POSE)).toBeCloseTo(0.5, 1);
    expect(maskSleeveEnd(mask(() => G), POSE)).toBe(2);
    expect(maskSleeveEnd(mask(() => O), POSE)).toBeNull();
  });
});

describe("colour or mask for the hem", () => {
  it("the colour wins for tops, skirts and dresses; the mask only for a print", () => {
    expect(hemFromScans("tee", [180], [330], POSE)).toEqual([180]);
    expect(hemFromScans("skirt", [250], [300], POSE)).toEqual([250]);
    expect(hemFromScans("dress", null, [280], POSE)).toEqual([280]);
    expect(hemFromScans("dress", null, null, POSE)).toBeNull();
  });

  it("trousers take the mask, as a fold can stop the colour high up the leg", () => {
    expect(hemFromScans("pants", [230, 360], [360, 362], POSE)).toEqual([360, 362]);
    expect(hemFromScans("pants", [230, 360], [360, null], POSE)).toEqual([230, 360]);
  });

  it("a printed top's mask past the knees is the trousers under it, so nothing is measured", () => {
    expect(hemFromScans("tee", null, [330], POSE)).toBeNull();
    expect(hemFromScans("tee", null, [240], POSE)).toEqual([240]);
  });
});
