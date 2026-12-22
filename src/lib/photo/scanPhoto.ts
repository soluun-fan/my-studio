import type { GarmentKind } from "@/types/pattern";
import type { PhotoPose, PhotoScan } from "@/types/photo";
import { garmentSwatch } from "./garmentSwatch";
import { maskFitWidth } from "./maskFitWidth";
import { maskBeltPalette } from "./maskBeltPalette";
import { maskHemY } from "./maskHemY";
import { maskSleeveEnd } from "./maskSleeveEnd";
import { maskTopY } from "./maskTopY";
import { maskCuffColour } from "./maskCuffColour";
import { maskTrimColour } from "./maskTrimColour";
import { maskLowerColour } from "./maskLowerColour";
import { maskTrimColourFine } from "./maskTrimColourFine";
import { upperBodyCrop } from "./upperBodyCrop";
import { photoRegions } from "./photoRegions";
import { scanHemY } from "./scanHemY";
import { scanSleeveEnd } from "./scanSleeveEnd";
import { segmentClothes } from "./segmentClothes";
import { topHemY } from "./topHemY";

/** Long edge (px) the photo is shrunk to before it is scanned: a few millimetres on the body, and quick. */
const SAMPLE_PX = 480;
/** Where a top's mask is first followed: this share of the way from the shoulders to the hip joints. */
const CHEST = 0.3;
const NOTHING: PhotoScan = { hemY: null, sleeveAt: null };

/**
 * What the photo's pixels show about the garment on the person (`pose`, in the photo's pixels), read in this browser from a
 * clothes mask (MediaPipe's multiclass segmenter; E3), or, when it cannot load or finds no clothes, from the garment's own colour: the hem's height (pixels down the photo, the mean of the trouser legs; the photo's height when the
 * frame cuts it off) and where the sleeves of a top or dress end on the arms (a dress's are measured to tell it from a long top: `kindFromPhoto`). Without the mask, nothing when the garment is a print; nothing when the photo cannot be drawn.
 */
export async function scanPhoto(photo: Blob, pose: PhotoPose, kind: GarmentKind, boxBottom?: number): Promise<PhotoScan> {
  try {
    const bitmap = await createImageBitmap(photo);
    const photoHeight = bitmap.height;
    const scale = Math.min(1, SAMPLE_PX / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale)), height = Math.max(1, Math.round(bitmap.height * scale));
    const context = new OffscreenCanvas(width, height).getContext("2d");
    if (!context) return NOTHING;
    context.drawImage(bitmap, 0, 0, width, height);
    // A deel's thin piping is looked for in a finer crop of the upper body too, drawn before the photo is let go.
    const crop = kind === "deel" ? upperBodyCrop(bitmap, pose, scale) : null;
    bitmap.close();
    const pixels = context.getImageData(0, 0, width, height);
    const sampled = Object.fromEntries(Object.entries(pose).map(([name, point]) => [name, { ...point, x: point.x * scale, y: point.y * scale }])) as PhotoPose;
    const regions = photoRegions(sampled, kind, width), hasSleeves = kind === "tee" || kind === "dress" || kind === "jacket";
    const mask = await segmentClothes(pixels);
    const swatch = mask ? null : garmentSwatch(pixels, regions.band);
    if (!mask && !swatch) return NOTHING;
    const wearer = kind === "pants" ? undefined : { pose: sampled, isOnePiece: kind !== "tee" };
    // A crop top may end above where the colour is sampled: the mask is followed from the chest.
    const chestY = Math.round((sampled.shoulderL.y + sampled.shoulderR.y) / 2 * (1 - CHEST) + (sampled.hipL.y + sampled.hipR.y) / 2 * CHEST);
    const ends = regions.columns.map((column) => (mask ? maskHemY(mask, kind === "tee" ? { ...column, top: chestY } : column, wearer) : scanHemY(pixels, column, swatch!)));
    // The mask runs on from a top into the trousers or skirt under it: there the hem is where the colour changes (`topHemY`).
    const splitY = mask && kind === "tee" ? topHemY(pixels, mask, sampled, boxBottom === undefined ? undefined : boxBottom * scale) : null;
    const hems = splitY === null ? ends : ends.map((end) => Math.min(end, splitY));
    const sleeveAt = !hasSleeves ? null : mask ? maskSleeveEnd(mask, sampled) : scanSleeveEnd(pixels, sampled, swatch!);
    const hemY = hems.reduce((sum, y) => sum + y, 0) / hems.length;
    const topY = mask && (kind === "skirt" || kind === "pants") ? maskTopY(mask, sampled) : null;
    // A belt's and an edging's colours only from the mask: without it, background would pass for cloth.
    const isOnePiece = kind === "dress" || kind === "deel";
    const belt = mask && isOnePiece ? maskBeltPalette(pixels, mask, sampled) : null;
    const trims = mask && isOnePiece ? { beltHex: belt?.hex ?? null, beltAccentHex: belt?.accentHex ?? null, trimHex: kind === "deel" ? ((crop && maskTrimColourFine(crop, mask, pose, scale)) ?? maskTrimColour(pixels, mask, sampled)) : null, cuffHex: kind === "deel" ? maskCuffColour(pixels, mask, sampled) : null } : {};
    // What is worn below a top, in its colour on the thighs, below the top's hem (where the colour changed, else the reader's box).
    const lowerTop = splitY ?? (boxBottom === undefined ? null : boxBottom * scale);
    const lower = mask && (kind === "tee" || kind === "jacket") ? { lowerHex: maskLowerColour(pixels, mask, sampled, lowerTop) } : {};
    return { ...lower, hemY: hems.some((y) => y >= height - 1) ? photoHeight : hemY / scale, sleeveAt, fitWidth: mask ? maskFitWidth(mask, sampled) : null, topY: topY === null ? null : topY / scale, ...trims };
  } catch {
    return NOTHING;
  }
}
