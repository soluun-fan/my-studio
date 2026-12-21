import type { GarmentKind } from "@/types/pattern";
import type { PhotoPose, PhotoScan } from "@/types/photo";
import { garmentSwatch } from "./garmentSwatch";
import { maskFitWidth } from "./maskFitWidth";
import { maskHemY } from "./maskHemY";
import { maskSleeveEnd } from "./maskSleeveEnd";
import { maskTopY } from "./maskTopY";
import { photoRegions } from "./photoRegions";
import { scanHemY } from "./scanHemY";
import { scanSleeveEnd } from "./scanSleeveEnd";
import { segmentClothes } from "./segmentClothes";

/** Long edge (px) the photo is shrunk to before it is scanned: a few millimetres on the body, and quick. */
const SAMPLE_PX = 480;
const NOTHING: PhotoScan = { hemY: null, sleeveAt: null };

/**
 * What the photo's pixels show about the garment on the person (`pose`, in the photo's pixels), read in this browser from a
 * clothes mask (MediaPipe's multiclass segmenter; E3), or, when it cannot load or finds no clothes, from the garment's own colour: the hem's height (pixels down the photo, the mean of the trouser legs; the photo's height when the
 * frame cuts it off) and where the sleeves of a top or dress end on the arms (a dress's are measured to tell it from a long top: `kindFromPhoto`). Without the mask, nothing when the garment is a print; nothing when the photo cannot be drawn.
 */
export async function scanPhoto(photo: Blob, pose: PhotoPose, kind: GarmentKind): Promise<PhotoScan> {
  try {
    const bitmap = await createImageBitmap(photo);
    const photoHeight = bitmap.height;
    const scale = Math.min(1, SAMPLE_PX / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale)), height = Math.max(1, Math.round(bitmap.height * scale));
    const context = new OffscreenCanvas(width, height).getContext("2d");
    if (!context) return NOTHING;
    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    const pixels = context.getImageData(0, 0, width, height);
    const sampled = Object.fromEntries(Object.entries(pose).map(([name, point]) => [name, { ...point, x: point.x * scale, y: point.y * scale }])) as PhotoPose;
    const regions = photoRegions(sampled, kind, width), hasSleeves = kind === "tee" || kind === "dress" || kind === "jacket";
    const mask = await segmentClothes(pixels);
    const swatch = mask ? null : garmentSwatch(pixels, regions.band);
    if (!mask && !swatch) return NOTHING;
    const hems = regions.columns.map((column) => (mask ? maskHemY(mask, column) : scanHemY(pixels, column, swatch!)));
    const sleeveAt = !hasSleeves ? null : mask ? maskSleeveEnd(mask, sampled) : scanSleeveEnd(pixels, sampled, swatch!);
    const hemY = hems.reduce((sum, y) => sum + y, 0) / hems.length;
    const topY = mask && (kind === "skirt" || kind === "pants") ? maskTopY(mask, sampled) : null;
    return { hemY: hems.some((y) => y >= height - 1) ? photoHeight : hemY / scale, sleeveAt, fitWidth: mask ? maskFitWidth(mask, sampled) : null, topY: topY === null ? null : topY / scale };
  } catch {
    return NOTHING;
  }
}
