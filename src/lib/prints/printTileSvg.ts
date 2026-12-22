import { FABRIC_TILE_MM as TILE } from "@/lib/constants";
import type { FabricDye } from "@/types/fabric";
import { brocadeTileMarkup } from "./brocadeTileMarkup";
import { figureTileMarkup } from "./figureTileMarkup";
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
 * One repeat of a cloth's print as an SVG document (mm), in its ground and print colours: the woven prints as `printShareAt` draws
 * them, FABRIC_TILE_MM square, the хээ (D-72) from their own construction, and the figured prints (D-78) on their own larger tile.
 * Every repeat divides its tile, so it tiles seamlessly. `hasGround` false leaves the ground clear (the 3D cloth's print picture).
 */
export function printTileSvg({ hex, print, printHex }: FabricDye, hasGround = true): string {
  const khee = kheeOfPrint(print), figure = figureTileMarkup(print, hex, printHex), tile = figure?.tile ?? TILE;
  const body = figure ? figure.markup : print === "brocade" ? brocadeTileMarkup(hex, printHex) : khee ? kheeSvgMarkup(KHEE_DRAWINGS[khee], printHex, TILE, TILE, "tile") : `<g fill="${printHex}">${wovenMarkup(print)}</g>`;
  const ground = hasGround ? `<rect width="${tile}" height="${tile}" fill="${hex}"/>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${tile} ${tile}" width="${tile}mm" height="${tile}mm" overflow="hidden">${ground}${body}</svg>`;
}
