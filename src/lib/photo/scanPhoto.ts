import type { GarmentKind } from "@/types/pattern";
import type { PhotoPose, PhotoScan } from "@/types/photo";
import { garmentShape } from "./garmentShape";
import { garmentSwatch } from "./garmentSwatch";
import { hemFromScans } from "./hemFromScans";
import { maskHemY } from "./maskHemY";
import { maskSleeveEnd } from "./maskSleeveEnd";
import { photoRegions } from "./photoRegions";
import { scanHemY } from "./scanHemY";
import { scanSleeveEnd } from "./scanSleeveEnd";
import { segmentGarment } from "./segmentGarment";

/** Long edge (px) the photo is shrunk to before it is scanned: a few millimetres on the body, and quick. */
const SAMPLE_PX = 480;
const NOTHING: PhotoScan = { hemY: null, sleeveAt: null, shape: null };

/**
 * What the photo's pixels show about the garment on the person (`pose`, in the photo's pixels), read in this browser: the hem's
 * height (pixels down the photo, the mean of the trouser legs; the photo's height when the frame cuts it off) and where a top's
 * sleeves end on the arms, and its shape (`garmentShape`). The lengths are followed from the garment's colour, and from the clothes mask (`segmentGarment`) where the
 * colour cannot be (a print) or misleads (trousers; `hemFromScans`). Nothing when neither works or the photo cannot be drawn.
 */
export async function scanPhoto(photo: Blob, pose: PhotoPose, kind: GarmentKind): Promise<PhotoScan> {
  try {
    const bitmap = await createImageBitmap(photo);
    const photoHeight = bitmap.height;
    const scale = Math.min(1, SAMPLE_PX / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale)), height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = new OffscreenCanvas(width, height), context = canvas.getContext("2d");
    if (!context) return NOTHING;
    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    const pixels = context.getImageData(0, 0, width, height);
    const mask = await segmentGarment(canvas);
    const sampled = Object.fromEntries(Object.entries(pose).map(([name, point]) => [name, { ...point, x: point.x * scale, y: point.y * scale }])) as PhotoPose;
    const regions = photoRegions(sampled, kind, width), swatch = garmentSwatch(pixels, regions.band);
    const colourHems = swatch && regions.columns.map((column) => scanHemY(pixels, column, swatch));
    const maskHems = mask && regions.columns.map((column) => maskHemY(mask, column));
    const hems = hemFromScans(kind, colourHems, maskHems, sampled);
    const sleeveAt = kind !== "tee" ? null : swatch ? scanSleeveEnd(pixels, sampled, swatch) : mask && maskSleeveEnd(mask, sampled);
    const hemY = !hems ? null : hems.some((y) => y >= height - 1) ? photoHeight : hems.reduce((sum, y) => sum + y, 0) / hems.length / scale;
    const shape = mask && garmentShape(mask, sampled, hems && hems.reduce((sum, y) => sum + y, 0) / hems.length);
    return { hemY, sleeveAt, shape };
  } catch {
    return NOTHING;
  }
}
