import { FABRIC_TILE_MM as TILE } from "@/lib/constants";
import type { FabricDye } from "@/types/fabric";
import { brocadeTileMarkup } from "./brocadeTileMarkup";
import { KHEE_DRAWINGS } from "./kheeDrawings";
import { kheeOfPrint } from "./kheeOfPrint";
import { kheeSvgMarkup } from "./kheeSvgMarkup";

const rect = (x: number, y: number, width: number, height: number, opacity = 1) =>
  `<rect x="${x}" y="${y}" width="${width}" height="${height}"${opacity < 1 ? ` fill-opacity="${opacity}"` : ""}/>`;
/** Bands `from`–`to` of every `period` mm across the tile, along u (upright bands) or v (bands across). */
const bands = (axis: "u" | "v", period: number, from: number, to: number, opacity = 1) =>
  Array.from({ length: Math.round(TILE / period) }, (_, k) => (axis === "u"
    ? rect(k * period + from, 0, to - from, TILE, opacity)
    : rect(0, k * period + from, TILE, to - from, opacity))).join("");

/** The woven prints' second colour, drawn as `printShareAt` draws them (mm, v down the tile along the grain). */
function wovenMarkup(print: FabricDye["print"]): string {
  switch (print) {
    case "stripes": return bands("v", TILE / 2, 10, 21);
    case "pinstripe": return bands("u", TILE / 4, 7.6, 8.4, 0.85);
    case "gingham": return bands("u", 12.8, 0, 6.4, 0.5) + bands("v", 12.8, 0, 6.4, 0.5);
    case "tartan": return (["u", "v"] as const).map((axis) => bands(axis, TILE, 6, 26, 0.5) + bands(axis, TILE, 30, 32, 0.5) + bands(axis, TILE, 47, 48.5, 0.35)).join("");
    case "dots": {
      const half = TILE / 4, dots: string[] = [];
      for (let column = 0; column < 4; column++) for (let row = -1; row <= 4; row++) {
        dots.push(`<circle cx="${column * half + half / 2}" cy="${row * half + half / 2 - ((column % 2) * half) / 2}" r="2.6"/>`);
      }
      return dots.join("");
    }
    default: return "";
  }
}

/**
 * One repeat of a cloth's print as an SVG document, FABRIC_TILE_MM square (mm), in its ground and print colours: the woven prints
 * as `printShareAt` draws them, the хээ (D-72) from their own construction. Every repeat divides the tile, so it tiles seamlessly.
 */
export function printTileSvg({ hex, print, printHex }: FabricDye): string {
  const khee = kheeOfPrint(print);
  const body = print === "brocade" ? brocadeTileMarkup(hex, printHex) : khee ? kheeSvgMarkup(KHEE_DRAWINGS[khee], printHex, TILE, TILE, "tile") : `<g fill="${printHex}">${wovenMarkup(print)}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${TILE} ${TILE}" width="${TILE}mm" height="${TILE}mm"><rect width="${TILE}" height="${TILE}" fill="${hex}"/>${body}</svg>`;
}
