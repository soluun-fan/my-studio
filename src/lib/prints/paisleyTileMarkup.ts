import { wrappedMarkup } from "./wrappedMarkup";

/** One repeat of the paisley print (mm square): two teardrops about 6 cm long, half a repeat apart and turned against each other. */
const TILE = 120;
const DROPS = [{ x: 32, y: 44, turn: 25 }, { x: 92, y: 104, turn: -155 }];
/** The teardrop (boteh), our own outline: a round foot and a tip that curls over (mm round its foot's centre). */
const DROP = "M-14 6A14 14 0 0 0 14 6C15 -8 8 -18 12 -32C2 -30 -14 -16 -14 6Z";

function drop({ x, y, turn }: (typeof DROPS)[number], figure: string, ground: string): string {
  const dots = Array.from({ length: 9 }, (_, k) => {
    const angle = Math.PI * (0.1 + (k / 8) * 0.8);
    return `<circle cx="${(-Math.cos(angle) * 8.5).toFixed(2)}" cy="${(6 + Math.sin(angle) * 8.5).toFixed(2)}" r="1.1"/>`;
  }).join("");
  return `<g transform="translate(${x} ${y}) rotate(${turn})"><path d="${DROP}" fill="${figure}"/>`
    + `<path d="${DROP}" transform="translate(0 2) scale(0.66)" fill="none" stroke="${ground}" stroke-width="1.6"/>`
    + `<g fill="${ground}">${dots}</g><circle cx="0" cy="2" r="3.2" fill="${ground}"/><circle cx="0" cy="2" r="1.5" fill="${figure}"/>`
    + `<path d="M3 -12Q6 -20 7 -26" fill="none" stroke="${ground}" stroke-width="1.2" stroke-linecap="round"/></g>`;
}

/** Small four-dot flowers between the teardrops, so the ground is not bare. */
const filler = (x: number, y: number, figure: string) =>
  `<g fill="${figure}">${[0, 1, 2, 3].map((k) => `<circle cx="${x + Math.cos((k * Math.PI) / 2) * 3}" cy="${y + Math.sin((k * Math.PI) / 2) * 3}" r="1.8"/>`).join("")}</g>`;

/** Our own paisley print (D-78): teardrops with an inner outline, a row of dots and an eye, in the print colour over the ground. */
export function paisleyTileMarkup(ground: string, figure: string): { tile: number; markup: string } {
  const one = DROPS.map((each) => drop(each, figure, ground)).join("") + filler(90, 30, figure) + filler(30, 96, figure);
  return { tile: TILE, markup: wrappedMarkup(one, TILE) };
}
