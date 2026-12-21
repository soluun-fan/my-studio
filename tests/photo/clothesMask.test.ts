import { describe, expect, it } from "vitest";
import { hemOfReading } from "@/lib/photo/hemOfReading";
import { maskHemY } from "@/lib/photo/maskHemY";
import { maskSleeveEnd } from "@/lib/photo/maskSleeveEnd";
import { topHemY } from "@/lib/photo/topHemY";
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

  it("follows a long garment past hands clasped in front of it (2026-12-22: ankle-length deels were cut to 45 cm there)", () => {
    const clasped = { ...pose, wristL: point(108, 170), wristR: point(92, 170) };
    const mask = { ...maskOf((x, y) => y >= 70 && y < 350 && x > 60 && x < 140 && !(y > 160 && y < 195 && x > 80 && x < 120)), isFigure: maskOf((x, y) => y >= 70 && y < 350 && x > 60 && x < 140).isClothes };
    expect(maskHemY(mask, column)).toBeLessThan(165);
    expect(maskHemY(mask, column, { pose: clasped, isOnePiece: true })).toBe(350);
    expect(maskHemY(mask, column, { pose: clasped, isOnePiece: false })).toBe(350);
  });

  it("ends a crop top at the bare waist, not at the skirt below it", () => {
    const mask = { ...maskOf((x, y) => x > 60 && x < 140 && ((y >= 70 && y < 160) || (y >= 200 && y < 330))), isFigure: maskOf((x) => x > 60 && x < 140).isClothes };
    expect(maskHemY(mask, { ...column, top: 110 }, { pose, isOnePiece: false })).toBe(160);
  });

  it("ends a dress above boots the mask takes for clothes", () => {
    const mask = maskOf((x, y) => (y >= 70 && y < 330 && x > 50 && x < 150) || (y >= 330 && x > 85 && x < 115));
    expect(maskHemY(mask, column, { pose, isOnePiece: true })).toBe(330);
  });

  it("finds a tee's hem over trousers by the change of colour, none on a striped one-piece", () => {
    const mask = maskOf((x, y) => y >= 70 && y < 380 && x > 60 && x < 140);
    const pixels = (colour: (y: number) => number[]) => {
      const data = new Uint8ClampedArray(W * H * 4);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) data.set([...colour(y), 255], (y * W + x) * 4);
      return { data, width: W, height: H };
    };
    expect(topHemY(pixels((y) => (y < 215 ? [90, 110, 50] : [40, 60, 120])), mask, pose)).toBeCloseTo(215, -1);
    expect(topHemY(pixels((y) => (Math.floor(y / 6) % 2 ? [200, 40, 40] : [240, 240, 240])), mask, pose)).toBeNull();
    expect(hemOfReading("tee", 380, 215, pose, H)).toBe(215);
    expect(hemOfReading("dress", 380, 215, pose, H)).toBe(380);
  });

  it("does not end a dress at the bottom of a bag held beside it", () => {
    const dress = (x: number, y: number) => y >= 70 && y < 350 && Math.abs(x - 100) <= 28;
    const mask = { ...maskOf(dress), isFigure: maskOf((x, y) => dress(x, y) || (x > 128 && x < 174 && y >= 225 && y < 290)).isClothes };
    expect(maskHemY(mask, column, { pose, isOnePiece: true })).toBe(350);
  });

  it("ends a mini dress at its hem, not at the knee boots, with the arms hanging", () => {
    const hanging = { ...pose, wristL: point(140, 205), wristR: point(60, 205) };
    const legs = (x: number) => Math.abs(x - 85) < 9 || Math.abs(x - 115) < 9;
    const dress = (x: number, y: number) => y >= 70 && y < 240 && Math.abs(x - 100) <= 35, boots = (x: number, y: number) => y >= 310 && y < 390 && legs(x);
    const mask = { ...maskOf((x, y) => dress(x, y) || boots(x, y)), isFigure: maskOf((x, y) => dress(x, y) || (y >= 240 && y < 390 && legs(x))).isClothes };
    expect(maskHemY(mask, { ...column, x0: 80, x1: 120 }, { pose: hanging, isOnePiece: true })).toBe(240);
  });

  it("does not take a hanging hand beside a bare waist for a hand in front of a top", () => {
    const hanging = { ...pose, wristL: point(145, 190), wristR: point(55, 190) };
    const mask = { ...maskOf((x, y) => x > 60 && x < 140 && ((y >= 70 && y < 150) || (y >= 185 && y < 260))), isFigure: maskOf((x) => x > 60 && x < 140).isClothes };
    expect(maskHemY(mask, { ...column, top: 110 }, { pose: hanging, isOnePiece: false })).toBe(150);
  });

  it("finds a printed tee's hem, not the edge of its chest print, by the reader's box", () => {
    const mask = maskOf((x, y) => y >= 70 && y < 390 && x > 60 && x < 140), data = new Uint8ClampedArray(W * H * 4);
    const colour = (y: number) => (y < 95 ? [240, 240, 240] : y < 150 ? [30, 30, 30] : y < 225 ? [240, 240, 240] : [60, 90, 160]);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) data.set([...colour(y), 255], (y * W + x) * 4);
    const found = topHemY({ data, width: W, height: H }, mask, pose, 232)!;
    expect(Math.abs(found - 225)).toBeLessThanOrEqual(4);
  });

  it("keeps a garment the frame cuts off as cut off when the reader's box ends there too", () => {
    expect(hemOfReading("tee", H, 345, pose, H)).toBe(H);
    expect(hemOfReading("tee", H, 215, pose, H)).toBe(215);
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
    const width = (half: number) => maskFitWidth(wide(half), pose)!;
    expect(width(26).ratio).toBeCloseTo(0.65, 1);
    expect(fitFromWidth("tee", width(26))).toBe("slim");
  });

  it("lets the reader choose only between the two fits the width allows", () => {
    expect(fitFromWidth("tee", { ratio: 0.8, isAtLeast: false }, "oversized")).toBe("slim");
    expect(fitFromWidth("tee", { ratio: 0.93, isAtLeast: false }, "slim")).toBe("slim");
    expect(fitFromWidth("tee", { ratio: 0.93, isAtLeast: false }, "oversized")).toBe("regular");
    expect(fitFromWidth("tee", { ratio: 1.02, isAtLeast: false }, "oversized")).toBe("oversized");
    expect(fitFromWidth("tee", { ratio: 1.02, isAtLeast: false }, "slim")).toBe("regular");
    expect(fitFromWidth("tee", { ratio: 1.3, isAtLeast: false }, "slim")).toBe("oversized");
  });

  it("does not count sleeves: hands on the hips, or arms hanging in wide sleeves", () => {
    const akimbo = { ...pose, elbowL: point(175, 140), elbowR: point(25, 140), wristL: point(135, 195), wristR: point(65, 195) };
    const sleeved = maskOf((x, y) => y >= 70 && y < 300 && Math.abs(x - 100) <= 75);
    expect(maskFitWidth(wide(75), { ...pose, wristL: point(140, 81), wristR: point(60, 81), elbowL: point(140, 82), elbowR: point(60, 82) })!.ratio).toBeGreaterThan(1.7);
    expect(maskFitWidth(sleeved, akimbo)!.ratio).toBeLessThan(1.7);
  });

  it("never calls a tee tight because its sleeves hang against it: the width is then a least one", () => {
    const hidden = maskFitWidth(maskOf((x, y) => y >= 70 && y < 300 && Math.abs(x - 100) <= 60), pose)!;
    expect(hidden.isAtLeast).toBe(true);
    expect(fitFromWidth("tee", hidden, "oversized")).toBe("oversized");
    expect(fitFromWidth("tee", hidden, "regular")).toBe("regular");
    expect(fitFromWidth("tee", { ratio: 1.3, isAtLeast: true }, "slim")).toBe("oversized");
  });

  it("leaves skirts, trousers and a bare torso to the AI", () => {
    expect(fitFromWidth("skirt", { ratio: 1.5, isAtLeast: false })).toBeNull();
    expect(maskFitWidth(maskOf((_, y) => y > 250), pose)).toBeNull();
  });
});
