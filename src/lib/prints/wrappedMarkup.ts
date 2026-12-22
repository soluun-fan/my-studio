/** SVG markup drawn again a tile away on every side, so the shapes that cross a `tile` (mm) square's edge come back on the other and the tile repeats without a break. */
export function wrappedMarkup(markup: string, tile: number): string {
  const shifts = [-tile, 0, tile];
  return shifts.flatMap((dx) => shifts.map((dy) => `<g transform="translate(${dx} ${dy})">${markup}</g>`)).join("");
}
