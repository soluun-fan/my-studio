import type { PhotoColours } from "@/types/fabric";
import { garmentColours } from "./garmentColours";
import { photoPalette } from "./photoPalette";

/** Long edge (px) the photo is shrunk to before its colours are measured: plenty for a colour, and quick. */
const SAMPLE_PX = 240;
/** Share of the garment's box left off each side, where the box may take in background or skin. */
const MARGIN = 0.2;

type Box = { left: number; top: number; right: number; bottom: number };

/**
 * The garment's colours in a photo, measured in the browser inside the box the AI found it in (in thousandths of the photo), less a
 * margin; a box that makes no sense gives way to the middle of the photo. Over the whole box, less its background and bare skin:
 * whether it is printed and a second colour with where it sits (`photoPalette`). Null when the photo cannot be drawn.
 */
export async function photoColours(photo: Blob, box: Box): Promise<PhotoColours | null> {
  try {
    const bitmap = await createImageBitmap(photo);
    const scale = Math.min(1, SAMPLE_PX / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale)), height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = new OffscreenCanvas(width, height);
    const context = canvas.getContext("2d");
    if (!context) return null;
    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    const isSensible = box.right - box.left >= 100 && box.bottom - box.top >= 100;
    const { left, top, right, bottom } = isSensible ? box : { left: 300, top: 300, right: 700, bottom: 700 };
    const [x0, x1] = [left + (right - left) * MARGIN, right - (right - left) * MARGIN].map((share) => Math.round((share / 1000) * width));
    const [y0, y1] = [top + (bottom - top) * MARGIN, bottom - (bottom - top) * MARGIN].map((share) => Math.round((share / 1000) * height));
    const colours = garmentColours(context.getImageData(x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0)).data);
    if (!colours) return null;
    return { ...colours, ...photoPalette(context.getImageData(0, 0, width, height), { left, top, right, bottom }) };
  } catch {
    return null;
  }
}
