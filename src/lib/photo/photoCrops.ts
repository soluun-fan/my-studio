import type { PhotoPose } from "@/types/photo";
import type { PhotoCrops, PhotoSquare, PlacedMotif } from "@/types/prints";
import { badgeCutout } from "./badgeCutout";
import { badgeSpot } from "./badgeSpot";
import { chestColour } from "./chestColour";
import { motifColour } from "./motifColour";
import { rgbHex } from "./rgbHex";
import { seamlessTile } from "./seamlessTile";
import { segmentClothes } from "./segmentClothes";
import { tileSpot } from "./tileSpot";
import { torsoFrame } from "./torsoFrame";

/** Long edge (px) the photo is looked at in; the tile and the badge are cut from the photo itself, sharper. */
const SAMPLE_PX = 560;
/** Half the shoulders' width (between the shoulder joints) on an adult (cm): turns the photo's pixels into cm on the cloth. */
const HALF_SHOULDERS_CM = 19;

type CropWish = { placed: PlacedMotif; wantsTile: boolean; hemY: number | null };

/**
 * What a garment photo gives the studio to wear as it is (D-77), cut in this browser: a tile of the cloth from the torso to repeat
 * as the print (`wantsTile`), a badge or graphic placed on the chest, and the colour of a placed ornament (a roundel, a hem border,
 * sleeve bands) from the clothes pixels where it lies. `pose` and `hemY` in the photo's pixels. Empty when it cannot be measured.
 */
export async function photoCrops(photo: Blob, pose: PhotoPose, { placed, wantsTile, hemY }: CropWish): Promise<{ crops: PhotoCrops; motifHex: string | null }> {
  const none = { crops: {}, motifHex: null };
  if (!wantsTile && placed === "none") return none;
  try {
    const bitmap = await createImageBitmap(photo), scale = Math.min(1, SAMPLE_PX / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale)), height = Math.max(1, Math.round(bitmap.height * scale));
    const context = new OffscreenCanvas(width, height).getContext("2d");
    if (!context) return none;
    context.drawImage(bitmap, 0, 0, width, height);
    const pixels = context.getImageData(0, 0, width, height), mask = await segmentClothes(pixels);
    const sampled = Object.fromEntries(Object.entries(pose).map(([name, point]) => [name, { ...point, x: point.x * scale, y: point.y * scale }])) as PhotoPose;
    const frame = torsoFrame(sampled);
    if (!frame) return none;
    const full = ({ x, y, side }: PhotoSquare): PhotoSquare => ({ x: x / scale, y: y / scale, side: side / scale });
    const cm = (px: number) => Math.round((px * HALF_SHOULDERS_CM) / frame.halfShoulders * 10) / 10;
    const spot = wantsTile ? tileSpot(pixels, mask, frame) : null, tileSrc = spot && seamlessTile(bitmap, full(spot));
    const crops: PhotoCrops = tileSrc && spot ? { tile: { src: tileSrc, widthCm: cm(spot.side) } } : {};
    const main = mask && chestColour(pixels, mask, frame);
    if (!main || !mask) return { crops, motifHex: null };
    if (placed === "badge") {
      const found = badgeSpot(pixels, mask, frame, main), src = found && badgeCutout(bitmap, full(found.square), main);
      return { crops: found && src ? { ...crops, badge: { src, at: found.at, widthCm: cm(found.square.side) } } : crops, motifHex: found ? rgbHex(found.rgb) : null };
    }
    const torso = frame.hipY - frame.shoulderY, reach = frame.halfShoulders * 0.3;
    const near = (x: number, y: number) => ({ left: x - reach, right: x + reach, top: y - reach, bottom: y + reach });
    const hem = hemY === null ? null : hemY * scale;
    const boxes = placed === "hem_border" ? (hem === null ? [] : [{ left: frame.middle - frame.halfHips * 1.3, right: frame.middle + frame.halfHips * 1.3, top: hem - torso * 0.14, bottom: hem }])
      : placed === "sleeve_bands" ? [near(sampled.elbowL.x, sampled.elbowL.y), near(sampled.elbowR.x, sampled.elbowR.y)]
      : [{ left: frame.middle - frame.halfShoulders * 0.6, right: frame.middle + frame.halfShoulders * 0.6, top: frame.shoulderY + torso * 0.1, bottom: frame.shoulderY + torso * 0.55 }];
    bitmap.close();
    return { crops, motifHex: boxes.length ? motifColour(pixels, mask, boxes, main) : null };
  } catch {
    return none;
  }
}
