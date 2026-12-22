import type { GarmentKind } from "@/types/pattern";
import type { PhotoPose, PhotoScan } from "@/types/photo";
import { maskFitWidth } from "@/lib/photo/maskFitWidth";
import { maskHemY } from "@/lib/photo/maskHemY";
import { maskSleeveEnd } from "@/lib/photo/maskSleeveEnd";
import { maskTopY } from "@/lib/photo/maskTopY";
import { photoRegions } from "@/lib/photo/photoRegions";
import { topHemY } from "@/lib/photo/topHemY";

const CHEST = 0.3;
type Probe = { scale: number; maskWidth: number; maskHeight: number; height: number; mask: number[]; pixels: number[] };

/** `scanPhoto`'s mask path, run in node on a saved probe (the sampled picture's pixels and its segmenter mask). */
export function probeScan(probe: Probe, pose: PhotoPose, kind: GarmentKind): PhotoScan {
  const { scale, maskWidth: width, maskHeight: height } = probe;
  const mask = { isClothes: Uint8Array.from(probe.mask, (c) => (c === 4 ? 1 : 0)), isFigure: Uint8Array.from(probe.mask, (c) => (c ? 1 : 0)), width, height };
  const pixels = { data: Uint8ClampedArray.from(probe.pixels), width, height };
  const sampled = Object.fromEntries(Object.entries(pose).map(([name, point]) => [name, { ...point, x: point.x * scale, y: point.y * scale }])) as PhotoPose;
  const regions = photoRegions(sampled, kind, width), hasSleeves = kind === "tee" || kind === "dress" || kind === "jacket";
  const wearer = kind === "pants" ? undefined : { pose: sampled, isOnePiece: kind !== "tee" };
  const chestY = Math.round(((sampled.shoulderL.y + sampled.shoulderR.y) / 2) * (1 - CHEST) + ((sampled.hipL.y + sampled.hipR.y) / 2) * CHEST);
  const ends = regions.columns.map((column) => maskHemY(mask, kind === "tee" ? { ...column, top: chestY } : column, wearer));
  const splitY = kind === "tee" ? topHemY(pixels, mask, sampled) : null;
  const hems = splitY === null ? ends : ends.map((end) => Math.min(end, splitY));
  const sleeveAt = hasSleeves ? maskSleeveEnd(mask, sampled) : null;
  const hemY = hems.reduce((sum, y) => sum + y, 0) / hems.length;
  const topY = kind === "skirt" || kind === "pants" ? maskTopY(mask, sampled) : null;
  return { hemY: hems.some((y) => y >= height - 1) ? probe.height : hemY / scale, sleeveAt, fitWidth: maskFitWidth(mask, sampled), topY: topY === null ? null : topY / scale };
}
