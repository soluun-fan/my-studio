import type { GarmentKind } from "@/types/pattern";
import type { PhotoPose, PhotoScan } from "@/types/photo";
import { garmentSwatch } from "./garmentSwatch";
import { photoRegions } from "./photoRegions";
import { scanHemY } from "./scanHemY";
import { scanSleeveEnd } from "./scanSleeveEnd";

/** Long edge (px) the photo is shrunk to before it is scanned: a few millimetres on the body, and quick. */
const SAMPLE_PX = 480;
const NOTHING: PhotoScan = { hemY: null, sleeveAt: null };

/**
 * What the photo's pixels show about the garment on the person (`pose`, in the photo's pixels), read in this browser from the
 * garment's own colour: the hem's height (pixels down the photo, the mean of the trouser legs; the photo's height when the
 * frame cuts it off) and where a top's sleeves end on the arms. Nothing when the garment is a print or the photo cannot be drawn.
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
    const regions = photoRegions(sampled, kind, width), swatch = garmentSwatch(pixels, regions.band);
    if (!swatch) return NOTHING;
    const hems = regions.columns.map((column) => scanHemY(pixels, column, swatch));
    const hemY = hems.reduce((sum, y) => sum + y, 0) / hems.length;
    const hasSleeves = kind === "tee" || kind === "deel";
    return { hemY: hems.some((y) => y >= height - 1) ? photoHeight : hemY / scale, sleeveAt: hasSleeves ? scanSleeveEnd(pixels, sampled, swatch) : null };
  } catch {
    return NOTHING;
  }
}
