import { FABRIC_UPLOAD_LIMITS } from "@/lib/cloth/fabricUploadLimits";

const JPEG_QUALITY = 0.9;

/**
 * An image file picked for a fabric (plan F2) as a JPEG data URL, at most `longEdgePx` on its long edge: small enough to keep in
 * browser storage and the project file. Rejects a file the browser cannot read as a picture, or one still too big once shrunk.
 */
export async function readFabricUpload(file: Blob): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, FABRIC_UPLOAD_LIMITS.longEdgePx / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available.");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const image = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
  if (image.length > FABRIC_UPLOAD_LIMITS.maxChars) throw new Error("The picture is too large.");
  return image;
}
