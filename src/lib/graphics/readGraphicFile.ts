import type { GraphicRefusal } from "@/types/pieceGraphic";
import { GRAPHIC } from "./graphicSettings";

export type ReadGraphic = { isRead: true; src: string; aspect: number; name: string } | { isRead: false; refusal: GraphicRefusal };

const dataUrlOf = (blob: Blob) => new Promise<string>((done, fail) => {
  const reader = new FileReader();
  reader.onload = () => done(String(reader.result));
  reader.onerror = () => fail(reader.error);
  reader.readAsDataURL(blob);
});
const pictureOf = (src: string) => new Promise<HTMLImageElement>((done, fail) => {
  const picture = new Image();
  picture.onload = () => done(picture);
  picture.onerror = () => fail(new Error("unreadable"));
  picture.src = src;
});

/**
 * A graphic file picked for a piece (F4), read in the browser only (nothing is uploaded): a PNG, JPG or SVG within the file size,
 * a raster shrunk to the longest side kept so the design stays small, and its height over its width. Refused in words otherwise.
 */
export async function readGraphicFile(file: File): Promise<ReadGraphic> {
  if (!(GRAPHIC.types as readonly string[]).includes(file.type)) return { isRead: false, refusal: "type" };
  if (file.size > GRAPHIC.mostFileBytes) return { isRead: false, refusal: "size" };
  try {
    const original = await dataUrlOf(file);
    const picture = await pictureOf(original);
    const width = picture.naturalWidth || 1, height = picture.naturalHeight || 1;
    let src = original;
    if (file.type !== "image/svg+xml" && Math.max(width, height) > GRAPHIC.longestPx) {
      const fit = GRAPHIC.longestPx / Math.max(width, height), canvas = document.createElement("canvas");
      canvas.width = Math.round(width * fit);
      canvas.height = Math.round(height * fit);
      canvas.getContext("2d")?.drawImage(picture, 0, 0, canvas.width, canvas.height);
      src = file.type === "image/jpeg" ? canvas.toDataURL("image/jpeg", 0.9) : canvas.toDataURL("image/png");
    }
    if (src.length > GRAPHIC.mostChars) return { isRead: false, refusal: "size" };
    return { isRead: true, src, aspect: height / width, name: file.name.slice(0, 120) };
  } catch {
    return { isRead: false, refusal: "unreadable" };
  }
}
