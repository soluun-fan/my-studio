/** How far a brocade's woven figure is lighter than its ground: the same dye, seen by a different sheen (D-72). */
const LIGHTER = 0.22;

/** The colour a tone-on-tone brocade's figure is woven in: its ground a little lighter (`#rrggbb`). */
export function brocadeFigureHex(ground: string): string {
  const channels = [1, 3, 5].map((at) => parseInt(ground.slice(at, at + 2), 16));
  return `#${channels.map((c) => Math.round(c + (255 - c) * LIGHTER).toString(16).padStart(2, "0")).join("")}`;
}
