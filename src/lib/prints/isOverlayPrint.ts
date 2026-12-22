import type { FabricPrint } from "@/types/fabric";

/**
 * Whether a print is drawn over the yarns as a picture at its own size (D-78), not woven into the fabric texture: the figured
 * prints (floral, paisley, roundel, cloud), whose repeats are larger than the texture's tile, and a tile cut from a photo.
 */
export function isOverlayPrint(print: FabricPrint): boolean {
  return print === "floral" || print === "paisley" || print === "roundel" || print === "cloud" || print === "photo";
}
