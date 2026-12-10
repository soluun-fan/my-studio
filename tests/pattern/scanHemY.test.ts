import { describe, expect, it } from "vitest";
import { scanHemY } from "@/lib/photo/scanHemY";
import type { PhotoPose } from "@/types/photo";

type Colour = [number, number, number];
const BEIGE: Colour = [232, 220, 190], SKIN: Colour = [236, 236, 238], BACKDROP: Colour = [240, 215, 222];

/** A 200 × 400 picture: backdrop, a garment from row 60 down to `hemRow` across x 60–140, legs below it. */
function picture(hemRow: number, colourAt: (x: number, y: number) => Colour = () => BEIGE) {
  const width = 200, height = 400, data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const isGarment = y >= 60 && y < hemRow && x >= 60 && x <= 140, isLeg = y >= hemRow && x >= 75 && x <= 125;
      const [r, g, b] = isGarment ? colourAt(x, y) : isLeg ? SKIN : BACKDROP;
      data.set([r, g, b, 255], (y * width + x) * 4);
    }
  }
  return { data, width, height };
}

const at = (x: number, y: number) => ({ x, y, visibility: 1 });
const POSE: PhotoPose = {
  shoulderL: at(135, 70), shoulderR: at(65, 70), elbowL: at(150, 140), elbowR: at(50, 140), wristL: at(155, 200), wristR: at(45, 200),
  hipL: at(120, 200), hipR: at(80, 200), kneeL: at(120, 300), kneeR: at(80, 300), ankleL: at(120, 390), ankleR: at(80, 390),
};

describe("the hem followed from the garment's own colour", () => {
  it("finds the hem row of a plain garment, whatever its length", () => {
    for (const hemRow of [180, 250, 330]) expect(scanHemY(picture(hemRow), POSE)).toBe(hemRow);
  });

  it("a fold's shadow is still the garment", () => {
    const shaded = (_x: number, y: number): Colour => (y >= 210 && y < 230 ? [150, 142, 123] : BEIGE);
    expect(scanHemY(picture(280, shaded), POSE)).toBe(280);
  });

  it("a garment that runs out of the frame reaches the last row", () => {
    expect(scanHemY(picture(400), POSE)).toBe(399);
  });

  it("a print cannot be followed, so the AI's box is used instead", () => {
    const stripes = (_x: number, y: number): Colour => (Math.floor(y / 4) % 2 ? [30, 40, 120] : BEIGE);
    expect(scanHemY(picture(280, stripes), POSE)).toBeNull();
  });
});
