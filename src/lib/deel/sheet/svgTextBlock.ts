import { xmlEscape } from "./xmlEscape";

/** Average glyph width as a share of the font size, for wrapping (sans-serif, Latin and Cyrillic). */
const GLYPH = 0.56;

/**
 * Wraps `text` to `width` mm and returns an SVG <text> with one <tspan> per line, top-left at (x, y), plus its height.
 * Sizes are mm, so the sheet prints at true size.
 */
export function svgTextBlock(text: string, x: number, y: number, width: number, size: number, weight = 400): { svg: string; height: number } {
  const perLine = Math.max(8, Math.floor(width / (size * GLYPH)));
  const lines: string[] = [];
  for (const word of text.split(/\s+/)) {
    const last = lines[lines.length - 1];
    if (last !== undefined && (last + " " + word).length <= perLine) lines[lines.length - 1] = last + " " + word;
    else lines.push(word);
  }
  const lead = size * 1.35;
  const spans = lines.map((line, i) => `<tspan x="${x}" y="${(y + size + i * lead).toFixed(1)}">${xmlEscape(line)}</tspan>`).join("");
  return {
    svg: `<text font-size="${size}" font-weight="${weight}" fill="#1c1917">${spans}</text>`,
    height: lines.length * lead,
  };
}
