import { brocadePetalRadius } from "./brocadePetalRadius";
import { wrappedMarkup } from "./wrappedMarkup";

/** One repeat of the floral print (mm square): big enough for flowers of a printed floral's real size (8–12 cm across in the photos). */
const TILE = 160;
const FLOWERS = [{ x: 46, y: 50, radius: 30, turn: 0 }, { x: 126, y: 128, radius: 24, turn: 0.4 }];
const BUDS = [{ x: 122, y: 42, radius: 9 }, { x: 40, y: 126, radius: 10 }];
const LEAF_OPACITY = 0.72;

const ring = (x: number, y: number, radius: number, turn: number, which: "outer" | "inner") =>
  Array.from({ length: 120 }, (_, k) => {
    const theta = (k / 120) * 2 * Math.PI, r = radius * brocadePetalRadius(theta - turn, which);
    return `${(x + r * Math.cos(theta)).toFixed(2)},${(y + r * Math.sin(theta)).toFixed(2)}`;
  }).join(" ");

const leaf = (x: number, y: number, length: number, angle: number, figure: string, ground: string) => {
  const half = length / 2, width = length * 0.36;
  return `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${((angle * 180) / Math.PI).toFixed(1)})">`
    + `<path d="M${-half} 0Q0 ${-width} ${half} 0Q0 ${width} ${-half} 0Z" fill="${figure}" fill-opacity="${LEAF_OPACITY}"/>`
    + `<path d="M${-half * 0.8} 0L${half * 0.85} 0" stroke="${ground}" stroke-width="0.9" fill="none"/></g>`;
};

function flower({ x, y, radius, turn }: (typeof FLOWERS)[number], figure: string, ground: string): string {
  const leaves = [0.6, 2.4, 4.3].map((angle) => leaf(x + Math.cos(angle + turn) * radius * 1.25, y + Math.sin(angle + turn) * radius * 1.25, radius * 1.1, angle + turn, figure, ground)).join("");
  return leaves + `<polygon points="${ring(x, y, radius, turn, "outer")}" fill="${figure}"/>`
    + `<polygon points="${ring(x, y, radius, turn, "inner")}" fill="none" stroke="${ground}" stroke-width="1.3"/>`
    + `<circle cx="${x}" cy="${y}" r="${radius * 0.18}" fill="${ground}"/>`;
}

function bud({ x, y, radius }: (typeof BUDS)[number], figure: string, ground: string): string {
  const petals = Array.from({ length: 5 }, (_, k) => {
    const angle = (k / 5) * 2 * Math.PI;
    return `<circle cx="${(x + Math.cos(angle) * radius * 0.55).toFixed(2)}" cy="${(y + Math.sin(angle) * radius * 0.55).toFixed(2)}" r="${(radius * 0.45).toFixed(2)}"/>`;
  }).join("");
  return `<g fill="${figure}">${petals}</g><circle cx="${x}" cy="${y}" r="${radius * 0.22}" fill="${ground}"/>`;
}

/**
 * Our own floral print (D-77): two open peonies (the brocade's petal construction, `brocadePetalRadius`) with their leaves and two
 * small five-petal flowers, in the print colour over the ground, drawn as printed rather than woven (full strength). `TILE` mm square.
 */
export function floralTileMarkup(ground: string, figure: string): { tile: number; markup: string } {
  const one = FLOWERS.map((each) => flower(each, figure, ground)).join("") + BUDS.map((each) => bud(each, figure, ground)).join("");
  return { tile: TILE, markup: wrappedMarkup(one, TILE) };
}
