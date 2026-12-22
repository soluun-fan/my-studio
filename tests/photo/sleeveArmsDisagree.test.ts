import { describe, expect, it } from "vitest";
import { maskSleeveEnd } from "@/lib/photo/maskSleeveEnd";
import type { ClothesMask, PhotoPose } from "@/types/photo";

const at = (x: number, y: number) => ({ x, y, visibility: 0.99 });
/** Arms hanging straight down at x 20 and 80: shoulders at y 10, elbows 40, wrists 70. */
const pose = {
  shoulderL: at(80, 10), shoulderR: at(20, 10), elbowL: at(80, 40), elbowR: at(20, 40), wristL: at(80, 70), wristR: at(20, 70),
  hipL: at(60, 50), hipR: at(40, 50), kneeL: at(60, 75), kneeR: at(40, 75), ankleL: at(60, 95), ankleR: at(40, 95),
} as PhotoPose;
/** Clothes down each arm to these heights (pixels). */
function maskWith(leftTo: number, rightTo: number): ClothesMask {
  const width = 100, height = 100, isClothes = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if ((Math.abs(x - 80) <= 3 && y <= leftTo) || (Math.abs(x - 20) <= 3 && y <= rightTo)) isClothes[y * width + x] = 1;
  }
  return { isClothes, width, height };
}

describe("sleeve ends when the two arms disagree (a skin-toned sleeve read as a bare arm, eval 2026-12-22)", () => {
  it("arms that agree give their mean", () => {
    expect(maskSleeveEnd(maskWith(55, 52), pose)).toBeGreaterThan(1.3);
    expect(maskSleeveEnd(maskWith(55, 52), pose)).toBeLessThan(1.5);
  });
  it("arms far apart give the longer sleeve", () => {
    expect(maskSleeveEnd(maskWith(99, 15), pose)).toBe(2);
  });
});
