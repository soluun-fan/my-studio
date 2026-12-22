import { FABRIC_TILE_MM as TILE } from "@/lib/constants";
import { BROCADE_MOTIF as M } from "./brocadeMotif";
import { brocadePetalRadius } from "./brocadePetalRadius";

/** The brocade's figure is woven, not printed: the swatch shows it this strongly in the figure colour, as the cloth does. */
const FIGURE_OPACITY = 0.45;
const ring = (x: number, y: number, radius: number, which: "outer" | "inner") =>
  Array.from({ length: 150 }, (_, k) => {
    const theta = (k / 150) * 2 * Math.PI, r = radius * brocadePetalRadius(theta, which);
    return `${(x + r * Math.cos(theta)).toFixed(2)},${(y + r * Math.sin(theta)).toFixed(2)}`;
  }).join(" ");

function oneRepeat(ground: string, figure: string): string {
  const { x, y, radius } = M.peony;
  const flower = `<polygon points="${ring(x, y, radius, "outer")}" fill="${figure}" fill-opacity="${FIGURE_OPACITY}"/>`
    + `<polygon points="${ring(x, y, radius, "inner")}" fill="none" stroke="${ground}" stroke-width="${M.line}"/>`
    + `<circle cx="${x}" cy="${y}" r="${radius * 0.2}" fill="none" stroke="${ground}" stroke-width="${M.line}"/>`;
  const leaves = M.leaves.map(({ x: lx, y: ly, length, width, angle }) =>
    `<ellipse cx="${lx}" cy="${ly}" rx="${length / 2}" ry="${width / 2}" transform="rotate(${(angle * 180) / Math.PI} ${lx} ${ly})" fill="${figure}" fill-opacity="${FIGURE_OPACITY}"/>`).join("");
  const big = M.cloud.circles[0];
  const cloud = `<g fill="none" stroke="${figure}" stroke-opacity="${FIGURE_OPACITY}" stroke-width="${M.cloud.stroke}">`
    + M.cloud.circles.map((c) => `<circle cx="${c.x}" cy="${c.y}" r="${c.r}"/>`).join("") + `<circle cx="${big.x}" cy="${big.y}" r="${M.cloud.curl}"/></g>`;
  return flower + leaves + cloud;
}

/**
 * The tone-on-tone brocade (`brocadeShareAt`) as SVG markup for one FABRIC_TILE_MM tile: its figure in `figure` over the `ground`,
 * drawn again a tile away on every side so the shapes that cross the tile's edge come back on the other.
 */
export function brocadeTileMarkup(ground: string, figure: string): string {
  const repeat = oneRepeat(ground, figure), shifts = [-TILE, 0, TILE];
  return shifts.flatMap((dx) => shifts.map((dy) => `<g transform="translate(${dx} ${dy})">${repeat}</g>`)).join("");
}
