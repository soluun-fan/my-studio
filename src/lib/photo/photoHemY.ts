import type { PhotoPose } from "@/types/photo";
import { scanHemY } from "./scanHemY";

/** Long edge (px) the photo is shrunk to before its hem is followed: a few millimetres on the body, and quick. */
const SAMPLE_PX = 480;

/**
 * The garment's hem in a photo (pixels down the photo), followed in this browser from the garment's own colour; null when it
 * cannot be followed (a print, or the photo cannot be drawn). `pose` is in the photo's pixels.
 */
export async function photoHemY(photo: Blob, pose: PhotoPose): Promise<number | null> {
  try {
    const bitmap = await createImageBitmap(photo);
    const photoHeight = bitmap.height;
    const scale = Math.min(1, SAMPLE_PX / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale)), height = Math.max(1, Math.round(bitmap.height * scale));
    const context = new OffscreenCanvas(width, height).getContext("2d");
    if (!context) return null;
    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    const sampled = Object.fromEntries(Object.entries(pose).map(([name, point]) => [name, { ...point, x: point.x * scale, y: point.y * scale }]));
    const hemY = scanHemY(context.getImageData(0, 0, width, height), sampled as PhotoPose);
    // The frame's last row stays the frame's edge, so a hem the photo cuts off is still reported as cut off.
    return hemY === null ? null : hemY >= height - 1 ? photoHeight : hemY / scale;
  } catch {
    return null;
  }
}
