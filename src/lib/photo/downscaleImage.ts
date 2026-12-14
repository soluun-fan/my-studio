import { AI_SETTINGS } from "@/lib/ai/aiSettings";

const JPEG_QUALITY = 0.88;

/**
 * Shrinks a photo in the browser so its long edge is at most `photoLongEdgePx`, re-encoded as JPEG. Phone photos
 * become a few hundred KB, which keeps uploads fast and under Claude's image limit. Rejects when the browser
 * can't decode the file (e.g. HEIC outside Safari). Transparent pixels (a PNG cut-out, the 3D view's picture) become white, not
 * JPEG's black, so the garment is seen against a plain light ground.
 */
export async function downscaleImage(file: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, AI_SETTINGS.photoLongEdgePx / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available.");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not encode the photo."))), "image/jpeg", JPEG_QUALITY);
  });
}
