import type { KheeId } from "@/types/prints";
import { KHEE_DRAWINGS } from "./kheeDrawings";
import { kheeSvgMarkup } from "./kheeSvgMarkup";

/** One хээ alone, one tile square, on a clear ground (D-72): a placed motif or an embroidery mark. */
export function motifSvg(khee: KheeId, hex: string): string {
  const tile = KHEE_DRAWINGS[khee].tileMm;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${tile} ${tile}" width="512" height="512" overflow="hidden">${kheeSvgMarkup(KHEE_DRAWINGS[khee], hex, tile, tile, "motif")}</svg>`;
}
