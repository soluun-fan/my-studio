import type { ClothesMask, Pixels } from "@/types/photo";
import type { PhotoSquare } from "@/types/prints";
import type { TorsoFrame } from "./torsoFrame";

/** Least share of a candidate square that must be clothes (with a mask): seams at its edge and skin let the tile show them. */
const CLOTHES_SHARE = 0.92;
const luminance = (data: Uint8ClampedArray, at: number) => 0.299 * data[at] + 0.587 * data[at + 1] + 0.114 * data[at + 2];

/** How unevenly lit a square is (the gap between its brightest and darkest quarter) and how much of it is clothes. */
function scoreOf({ data, width }: Pixels, mask: ClothesMask | null, { x, y, side }: PhotoSquare): { shade: number; clothes: number } {
  const half = side / 2, sums = [0, 0, 0, 0], counts = [0, 0, 0, 0];
  let clothes = 0, all = 0;
  for (let dy = 0; dy < side; dy += 2) for (let dx = 0; dx < side; dx += 2) {
    const px = Math.round(x + dx), py = Math.round(y + dy), quarter = (dy < half ? 0 : 2) + (dx < half ? 0 : 1);
    all++;
    if (mask && !mask.isClothes[py * mask.width + px]) continue;
    clothes++;
    sums[quarter] += luminance(data, (py * width + px) * 4);
    counts[quarter]++;
  }
  const means = sums.map((sum, k) => (counts[k] ? sum / counts[k] : 0));
  return { shade: Math.max(...means) - Math.min(...means), clothes: all ? clothes / all : 0 };
}

/**
 * Where to cut a tile of the garment's cloth from a photo (D-77): of a few squares on the torso (either side of the centre front,
 * where a placket or an opening runs, and lower down), the evenest lit one that is all clothes. Null when none is (pixels).
 */
export function tileSpot(pixels: Pixels, mask: ClothesMask | null, frame: TorsoFrame): PhotoSquare | null {
  const torso = frame.hipY - frame.shoulderY, side = Math.min(frame.halfShoulders * 0.75, torso * 0.34);
  const spots = [[-0.45, 0.45], [0.45, 0.45], [0, 0.5], [-0.4, 0.72], [0.4, 0.72], [0, 1.15]].map(([across, down]) => ({
    x: frame.middle + across * frame.halfShoulders - side / 2, y: frame.shoulderY + down * torso - side / 2, side,
  })).filter(({ x, y }) => x >= 0 && y >= 0 && x + side < pixels.width && y + side < pixels.height);
  const scored = spots.map((spot) => ({ spot, ...scoreOf(pixels, mask, spot) })).filter(({ clothes }) => !mask || clothes >= CLOTHES_SHARE);
  scored.sort((a, b) => a.shade - b.shade);
  return scored[0]?.spot ?? null;
}
