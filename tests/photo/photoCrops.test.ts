import { describe, expect, it } from "vitest";
import { badgeSpot } from "@/lib/photo/badgeSpot";
import { motifColour } from "@/lib/photo/motifColour";
import { tileSpot } from "@/lib/photo/tileSpot";
import type { TorsoFrame } from "@/lib/photo/torsoFrame";
import type { ClothesMask, Pixels } from "@/types/photo";

const SIZE = 200;
const NAVY = [30, 40, 90], GOLD = [210, 170, 40];
/** A navy garment filling the photo, with `paint` giving other colours where it returns one. */
function photo(paint: (x: number, y: number) => number[] | null = () => null): { pixels: Pixels; mask: ClothesMask } {
  const data = new Uint8ClampedArray(SIZE * SIZE * 4);
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const rgb = paint(x, y) ?? NAVY, at = (y * SIZE + x) * 4;
    data.set([...rgb, 255], at);
  }
  return { pixels: { data, width: SIZE, height: SIZE }, mask: { isClothes: new Uint8Array(SIZE * SIZE).fill(1), width: SIZE, height: SIZE } };
}
const FRAME: TorsoFrame = { middle: 100, shoulderY: 30, hipY: 150, halfShoulders: 40, halfHips: 32 };

describe("pictures cut from a garment photo (D-79)", () => {
  it("cuts the print's tile where the cloth is evenly lit, not across a shadow", () => {
    // A shadow falling over the photo's left half.
    const { pixels, mask } = photo((x) => (x < 100 ? NAVY.map((c) => c * (0.4 + (0.6 * x) / 100)) : null));
    const spot = tileSpot(pixels, mask, FRAME);
    expect(spot).not.toBeNull();
    expect(spot!.x).toBeGreaterThanOrEqual(100);
  });

  it("finds a badge on the left chest and its colour, and none on plain cloth", () => {
    const { pixels, mask } = photo((x, y) => (x >= 118 && x < 138 && y >= 50 && y < 70 ? GOLD : null));
    const found = badgeSpot(pixels, mask, FRAME, NAVY);
    expect(found?.at).toBe("leftChest");
    expect(found!.square.x).toBeLessThan(118);
    expect(found!.square.x + found!.square.side).toBeGreaterThan(138);
    expect(found!.rgb.map(Math.round)).toEqual(GOLD);
    const plain = photo();
    expect(badgeSpot(plain.pixels, plain.mask, FRAME, NAVY)).toBeNull();
  });

  it("names a placed ornament's colour where it lies, and none where there is only the garment's", () => {
    const { pixels, mask } = photo((x, y) => (y >= 120 && y < 140 ? GOLD : null));
    expect(motifColour(pixels, mask, [{ left: 40, right: 160, top: 110, bottom: 145 }], NAVY)).toBe("#d2aa28");
    expect(motifColour(pixels, mask, [{ left: 40, right: 160, top: 30, bottom: 100 }], NAVY)).toBeNull();
  });
});
