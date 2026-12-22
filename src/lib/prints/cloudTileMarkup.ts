import { wrappedMarkup } from "./wrappedMarkup";

/** One repeat of the cloud print (mm square): two cloud scrolls about 11 cm across, half a repeat apart, the second mirrored, and two small ones between. */
const TILE = 150;
const CLOUDS = [{ x: 38, y: 44, flip: 1, size: 1.5 }, { x: 108, y: 118, flip: -1, size: 1.5 }, { x: 112, y: 36, flip: -1, size: 0.9 }, { x: 30, y: 116, flip: 1, size: 0.9 }];
const LINE = 2.2;

/** A curl turning inwards `turns` times from radius `r` round (cx, cy), starting at angle `from` (mm, radians). */
function curl(cx: number, cy: number, r: number, from: number, turns: number, sense: number): string {
  const steps = Math.round(48 * turns);
  return Array.from({ length: steps + 1 }, (_, k) => {
    const t = k / steps, angle = from + sense * t * turns * 2 * Math.PI, radius = r * (1 - 0.78 * t);
    return `${k ? "L" : "M"}${(cx + radius * Math.cos(angle)).toFixed(2)} ${(cy + radius * Math.sin(angle)).toFixed(2)}`;
  }).join("");
}

/** One cloud scroll (үүлэн хээ, our own construction): a big curl between two smaller ones, on a base that runs off in a tail. */
function cloud({ x, y, flip, size }: (typeof CLOUDS)[number], figure: string): string {
  const path = [
    curl(0, -6, 12, Math.PI, 1.6, 1), curl(-17, 2, 7.5, 0, 1.4, -1), curl(17, 2, 7.5, Math.PI, 1.4, 1),
    "M-26 10Q-14 16 0 10T26 10", "M26 10Q34 8 38 14T52 22",
  ].join("");
  return `<g transform="translate(${x} ${y}) scale(${flip * size} ${size})"><path d="${path}" fill="none" stroke="${figure}" stroke-width="${LINE}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
}

/** Our own cloud-scroll print (D-79): Mongolian cloud scrolls in the print colour over the ground. */
export function cloudTileMarkup(figure: string): { tile: number; markup: string } {
  return { tile: TILE, markup: wrappedMarkup(CLOUDS.map((each) => cloud(each, figure)).join(""), TILE) };
}
