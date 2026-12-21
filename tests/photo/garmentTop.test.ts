import { describe, expect, it } from "vitest";
import { readHemParams } from "@/app/(main)/studio/_features/readHemParams";
import type { FigureLadder } from "@/lib/mannequin/figureLadder";
import { hemLengthCm } from "@/lib/pattern/hemLengthCm";
import { maskTopY } from "@/lib/photo/maskTopY";
import type { ClothesMask, PhotoPose } from "@/types/photo";

const W = 200, H = 400;
const maskOf = (isClothes: (y: number) => boolean): ClothesMask => {
  const values = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) if (isClothes(y)) values.fill(1, y * W, (y + 1) * W);
  return { isClothes: values, width: W, height: H };
};
const point = (x: number, y: number) => ({ x, y, visibility: 1 });
/** Shoulders at y 80, hip joints at y 200 (a 120 px torso). */
const pose = {
  shoulderL: point(140, 80), shoulderR: point(60, 80), elbowL: point(140, 160), elbowR: point(60, 160), wristL: point(140, 240), wristR: point(60, 240),
  hipL: point(120, 200), hipR: point(80, 200), kneeL: point(120, 300), kneeR: point(80, 300), ankleL: point(120, 390), ankleR: point(80, 390),
} satisfies PhotoPose;
/** A figure 1.7 m tall in metres: shoulders 1.4, hips 0.9, knees 0.5, ankles 0.1, waist 1.05. */
const ladder: FigureLadder = { rungs: { shoulder: 1.4, hipJoint: 0.9, knee: 0.5, ankle: 0.1 }, waistY: 1.05, floorY: 0, arm: { upper: 0.3, fore: 0.25 } };

describe("a skirt's or trousers' length from where its waistband sits in the photo (eval: renders read 12 cm long)", () => {
  it("finds the band's top below a bare torso, and none when a top covers it", () => {
    expect(maskTopY(maskOf((y) => y >= 180 && y < 300), pose)).toBe(180);
    expect(maskTopY(maskOf((y) => y >= 85 && y < 300), pose)).toBeNull();
  });

  it("measures from the band's top when given, from the waist otherwise", () => {
    const hem = { rung: "hipJoint", share: 0.5 } as const; // 0.70 m up
    expect(hemLengthCm("skirt", hem, ladder, { rung: "shoulder", share: 0.8 })).toBeCloseTo(30, 5); // band top at 1.00 m
    expect(hemLengthCm("skirt", hem, ladder)).toBeGreaterThan(35); // from the waist (1.05 m) plus the band
  });

  it("reads the band's top from the studio link", () => {
    expect(readHemParams({ topRung: "shoulder", topShare: "0.8" }, "top")).toEqual({ rung: "shoulder", share: 0.8 });
    expect(readHemParams({ hemRung: "knee", hemShare: "0.2" })).toEqual({ rung: "knee", share: 0.2 });
    expect(readHemParams({}, "top")).toBeNull();
  });
});
