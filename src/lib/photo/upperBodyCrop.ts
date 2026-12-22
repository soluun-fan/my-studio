import type { Pixels, PhotoPose } from "@/types/photo";

/** The crop's pixels and where it lies in the photo: its top left (photo px) and how many crop pixels make one photo pixel. */
export type UpperBodyCrop = { pixels: Pixels; left: number; top: number; zoom: number };

/** How much finer than the scan the crop is drawn (a 1–2 px piping at the scan's 480 px is 3–6 px here), and its longest side (px). */
const FINER = 3, MOST_PX = 1600;

/**
 * The upper body (collar to wrists, with room round them) drawn finer than the scan, from the photo itself (`bitmap`, `pose` in its
 * pixels), so a thin contrast piping is seen in its own colour, not blended with the cloth's. Null when the photo is no finer than the
 * scan already, or cannot be drawn.
 */
export function upperBodyCrop(bitmap: ImageBitmap, pose: PhotoPose, scanScale: number): UpperBodyCrop | null {
  const zoom = Math.min(1, scanScale * FINER);
  if (zoom <= scanScale * 1.2) return null;
  const xs = [pose.shoulderL.x, pose.shoulderR.x, pose.wristL.x, pose.wristR.x, pose.elbowL.x, pose.elbowR.x];
  const shoulders = Math.abs(pose.shoulderL.x - pose.shoulderR.x), margin = shoulders * 0.35;
  const left = Math.max(0, Math.min(...xs) - margin), right = Math.min(bitmap.width, Math.max(...xs) + margin);
  const top = Math.max(0, Math.min(pose.shoulderL.y, pose.shoulderR.y) - shoulders * 0.6);
  const bottom = Math.min(bitmap.height, Math.max(pose.wristL.y, pose.wristR.y, pose.elbowL.y, pose.elbowR.y) + margin);
  if (right - left < 4 || bottom - top < 4) return null;
  const fit = Math.min(zoom, MOST_PX / Math.max(right - left, bottom - top));
  const width = Math.round((right - left) * fit), height = Math.round((bottom - top) * fit);
  const context = new OffscreenCanvas(width, height).getContext("2d");
  if (!context) return null;
  context.drawImage(bitmap, left, top, right - left, bottom - top, 0, 0, width, height);
  return { pixels: context.getImageData(0, 0, width, height), left, top, zoom: fit };
}
