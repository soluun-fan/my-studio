import { describe, expect, it } from "vitest";
import { maskHemY } from "@/lib/photo/maskHemY";
import { maskSleeveEnd } from "@/lib/photo/maskSleeveEnd";
import type { ClothesMask, PhotoPose } from "@/types/photo";

const W = 200, H = 400;
/** A mask with clothes wherever `isClothes(x, y)` holds. */
const maskOf = (isClothes: (x: number, y: number) => boolean): ClothesMask => {
  const values = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) values[y * W + x] = isClothes(x, y) ? 1 : 0;
  return { isClothes: values, width: W, height: H };
};
const point = (x: number, y: number) => ({ x, y, visibility: 1 });
/** Arms hanging straight down from (60|140, 80): elbows at y 160, wrists at y 240. */
const pose = {
  shoulderL: point(140, 80), shoulderR: point(60, 80), elbowL: point(140, 160), elbowR: point(60, 160), wristL: point(140, 240), wristR: point(60, 240),
  hipL: point(120, 200), hipR: point(80, 200), kneeL: point(120, 300), kneeR: point(80, 300), ankleL: point(120, 390), ankleR: point(80, 390),
} satisfies PhotoPose;
const column = { x0: 88, x1: 112, top: 150 };

describe("E3 clothes mask: hem and sleeve end from MediaPipe's clothes class", () => {
  it("finds the hem where the clothes stop, on a garment of any print", () => {
    expect(maskHemY(maskOf((_, y) => y >= 70 && y < 280), column)).toBe(280);
  });

  it("is not stopped by a short gap (a hand or fold shadow across the garment)", () => {
    expect(maskHemY(maskOf((_, y) => y >= 70 && y < 280 && (y < 220 || y > 223)), column)).toBe(280);
  });

  it("gives the last row when the clothes run out of the frame", () => {
    expect(maskHemY(maskOf((_, y) => y >= 70), column)).toBe(H - 1);
  });

  it("finds a short sleeve ending half way to the elbow, a long sleeve at the wrist, none for a sleeveless top", () => {
    const sleeve = (endY: number) => maskOf((x, y) => (x > 70 && x < 130 && y >= 70) || ((Math.abs(x - 60) < 6 || Math.abs(x - 140) < 6) && y >= 75 && y < endY));
    expect(maskSleeveEnd(sleeve(120), pose)).toBeCloseTo(0.5, 1);
    expect(maskSleeveEnd(sleeve(250), pose)).toBe(2);
    expect(maskSleeveEnd(maskOf((x, y) => x > 70 && x < 130 && y >= 70), pose)).toBeLessThan(0.2);
  });
});

describe("E3 fit from the garment's width (calibrated on the Natural renders)", async () => {
  const { maskFitWidth } = await import("@/lib/photo/maskFitWidth");
  const { fitFromWidth } = await import("@/lib/photo/fitFromWidth");
  /** A garment as wide as `half` either side of the centre (x 100); shoulders 80 px apart. */
  const wide = (half: number) => maskOf((x, y) => y >= 70 && y < 300 && Math.abs(x - 100) <= half);

  it("measures the waist width over the shoulders' and reads slim, regular and oversized", () => {
    const ratio = (half: number) => maskFitWidth(wide(half), pose)!;
    expect(ratio(40)).toBeCloseTo(1, 1);
    expect(fitFromWidth("tee", ratio(34))).toBe("slim");
    expect(fitFromWidth("tee", ratio(40))).toBe("regular");
    expect(fitFromWidth("tee", ratio(60))).toBe("oversized");
  });

  it("leaves skirts, trousers and a bare torso to the AI", () => {
    expect(fitFromWidth("skirt", 1.5)).toBeNull();
    expect(maskFitWidth(maskOf((_, y) => y > 250), pose)).toBeNull();
  });
});
