import type { ClothesMask, Pixels } from "@/types/photo";
import type { BadgePlace, PhotoSquare } from "@/types/prints";
import { clothGap } from "./clothGap";
import type { TorsoFrame } from "./torsoFrame";

/** Fewer of the chest's pixels than this share in another colour than the garment's is no badge. */
const LEAST_SHARE = 0.015;

/**
 * Where a badge, logo or graphic lies on the chest (D-79): the pixels on the chest whose colour is another cloth's than the
 * garment's own (`main`, `clothGap`), a square round their middle as wide as they spread, centred or on one side; null when the
 * chest shows too little of another colour. `rgb`: their mean colour.
 */
export function badgeSpot({ data, width }: Pixels, mask: ClothesMask | null, frame: TorsoFrame, main: readonly number[]): { square: PhotoSquare; at: BadgePlace; rgb: number[] } | null {
  const torso = frame.hipY - frame.shoulderY;
  const left = Math.max(0, Math.round(frame.middle - frame.halfShoulders)), right = Math.min(width - 1, Math.round(frame.middle + frame.halfShoulders));
  const top = Math.round(frame.shoulderY + torso * 0.08), bottom = Math.round(frame.shoulderY + torso * 0.55);
  const xs: number[] = [], ys: number[] = [], sum = [0, 0, 0];
  let all = 0;
  for (let y = top; y < bottom; y++) for (let x = left; x < right; x++) {
    if (mask && !mask.isClothes[y * mask.width + x]) continue;
    all++;
    const at = (y * width + x) * 4, rgb = [data[at], data[at + 1], data[at + 2]];
    if (clothGap(rgb, main) <= 1) continue;
    xs.push(x); ys.push(y);
    for (let c = 0; c < 3; c++) sum[c] += rgb[c];
  }
  if (!all || xs.length < all * LEAST_SHARE) return null;
  const mean = (values: number[]) => values.reduce((total, value) => total + value, 0) / values.length;
  const spread = (values: number[], middle: number) => Math.sqrt(mean(values.map((value) => (value - middle) ** 2)));
  const cx = mean(xs), cy = mean(ys), side = Math.min(frame.halfShoulders * 1.3, Math.max(frame.halfShoulders * 0.35, 4 * Math.max(spread(xs, cx), spread(ys, cy))));
  const at: BadgePlace = Math.abs(cx - frame.middle) < frame.halfShoulders * 0.25 ? "centreFront" : "leftChest";
  return { square: { x: cx - side / 2, y: cy - side / 2, side }, at, rgb: sum.map((value) => value / xs.length) };
}
