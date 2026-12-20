import { describe, expect, it } from "vitest";
import { GARMENT_MASK } from "@/lib/photo/garmentMaskValues";
import { garmentShape } from "@/lib/photo/garmentShape";
import type { GarmentMask, PhotoPose } from "@/types/photo";

const at = (x: number, y: number) => ({ x, y, visibility: 1 });
/** 200 × 400: shoulders 70 px apart at row 70 (x 65–135), hip joints at row 200. */
const POSE: PhotoPose = {
  shoulderL: at(135, 70), shoulderR: at(65, 70), elbowL: at(170, 140), elbowR: at(30, 140), wristL: at(185, 200), wristR: at(15, 200),
  hipL: at(120, 200), hipR: at(80, 200), kneeL: at(120, 300), kneeR: at(80, 300), ankleL: at(120, 390), ankleR: at(80, 390),
};
const { garment: G, skin: S, other: O } = GARMENT_MASK;

/** A garment whose half width (px) at each row is `halfAt(y)`, from row 60 to `hemRow`, centred on x 100, with a neckline `neck` deep and `neckHalf` wide. */
function garment(halfAt: (y: number) => number, hemRow: number, neck = 0, neckHalf = 0): GarmentMask {
  const width = 200, height = 400, pixels = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const isNeck = y < 60 + neck && Math.abs(x - 100) <= neckHalf;
      const isGarment = y >= 60 && y < hemRow && Math.abs(x - 100) <= halfAt(y) && !isNeck;
      pixels[y * width + x] = isGarment ? G : y < 60 + neck && Math.abs(x - 100) <= 12 ? S : O;
    }
  }
  return { width, height, pixels };
}

describe("the garment's shape from the mask, as body proportions", () => {
  it("a straight garment is as wide at the chest, waist and hem; an A-line widens to the hem", () => {
    const straight = garmentShape(garment(() => 40, 300), POSE, 300);
    expect(straight.chest).toBeCloseTo(81 / 70, 2);
    expect(straight.waist).toBeCloseTo(81 / 70, 2);
    expect(straight.hem).toBeCloseTo(81 / 70, 2);
    const flared = garmentShape(garment((y) => (y < 150 ? 35 : 35 + (y - 150) * 0.4), 300), POSE, 300);
    expect(flared.hem! / flared.waist!).toBeGreaterThan(1.5);
  });

  it("the chest is taken below the underarm, where a short sleeve touching the body no longer counts", () => {
    // Sleeves 30 px out each side down to row 120 (a third of the torso below the shoulders), the body 40 px each side.
    const sleeved = garmentShape(garment((y) => (y < 120 ? 70 : 40), 300), POSE, 300);
    expect(sleeved.chest).toBeCloseTo(81 / 70, 2);
  });

  it("the neckline's depth below the shoulder line and its width", () => {
    const scoop = garmentShape(garment(() => 40, 300, 39, 21), POSE, 300);
    expect(scoop.neckDepth).toBeCloseTo((99 - 70) / 130, 2);
    expect(scoop.neckWidth).toBeCloseTo(43 / 70, 2);
  });

  it("a high neckline sits above the shoulder line (a negative depth); clothes up past the neck are not a neckline; no hem, no hem width", () => {
    const crew = garmentShape(garment(() => 40, 300), POSE, null);
    expect(crew.neckDepth).toBeCloseTo(-10 / 130, 2);
    expect(crew.hem).toBeNull();
    const hooded = garmentShape({ ...garment(() => 40, 300), pixels: garment(() => 40, 300).pixels.map((v, k) => (k < 200 * 60 && Math.abs((k % 200) - 100) <= 40 ? G : v)) }, POSE, 300);
    expect(hooded.neckDepth).toBeNull();
  });
});
