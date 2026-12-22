import type { KheeId } from "@/types/prints";
import { BORDER_STRIP } from "./borderStrip";
import { KHEE_DRAWINGS } from "./kheeDrawings";
import { kheeSvgMarkup } from "./kheeSvgMarkup";


/**
 * One repeat of a border of хээ along a hem (D-72) as an SVG document on a clear ground: the ornament's tile between two edge
 * lines, one repeat wide, `BORDER_STRIP.heightOverWidth` times as tall, so repeats laid side by side run on unbroken.
 */
export function borderStripSvg(khee: KheeId, hex: string): string {
  const tile = KHEE_DRAWINGS[khee].tileMm, height = tile * BORDER_STRIP.heightOverWidth;
  const top = tile * BORDER_STRIP.lineFrom, line = tile * BORDER_STRIP.line, middle = (height - tile) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${tile} ${height}" width="256" height="${Math.round(256 * BORDER_STRIP.heightOverWidth)}" preserveAspectRatio="none">`
    + `<defs><clipPath id="strip"><rect width="${tile}" height="${height}"/></clipPath></defs><g clip-path="url(#strip)">`
    + `<rect y="${top}" width="${tile}" height="${line}" fill="${hex}"/><rect y="${height - top - line}" width="${tile}" height="${line}" fill="${hex}"/>`
    + `<g transform="translate(0 ${middle})"><svg width="${tile}" height="${tile}" viewBox="0 0 ${tile} ${tile}" overflow="hidden">${kheeSvgMarkup(KHEE_DRAWINGS[khee], hex, tile, tile, "strip")}</svg></g></g></svg>`;
}
