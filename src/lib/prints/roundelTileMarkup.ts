import { KHEE_DRAWINGS } from "./kheeDrawings";
import { kheeSvgMarkup } from "./kheeSvgMarkup";
import { wrappedMarkup } from "./wrappedMarkup";

/** One repeat of the roundel print (mm square): two medallions 11 cm across, half a repeat apart (as dragon roundels on a deel), small rosettes between. */
const TILE = 200;
const ACROSS = 112;
const ROUNDELS = [{ x: 50, y: 50 }, { x: 150, y: 150 }];

/** Our own roundel print (D-78): the roundel drawing (`roundelDrawing`) laid half-drop, in the print colour over the ground. */
export function roundelTileMarkup(figure: string): { tile: number; markup: string } {
  const drawing = KHEE_DRAWINGS.roundel, size = drawing.tileMm, inner = kheeSvgMarkup(drawing, figure, size, size, "roundel");
  const roundels = ROUNDELS.map(({ x, y }) =>
    `<svg x="${x - ACROSS / 2}" y="${y - ACROSS / 2}" width="${ACROSS}" height="${ACROSS}" viewBox="0 0 ${size} ${size}" overflow="hidden">${inner}</svg>`).join("");
  const rosettes = [{ x: 150, y: 50 }, { x: 50, y: 150 }].map(({ x, y }) =>
    `<circle cx="${x}" cy="${y}" r="7" fill="none" stroke="${figure}" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="2.6" fill="${figure}"/>`).join("");
  return { tile: TILE, markup: wrappedMarkup(roundels + rosettes, TILE) };
}
