import { outlineToPath } from "@/lib/pattern/outlineToPath";
import { pointsToPath } from "@/lib/pattern/pointsToPath";
import { escapeXml } from "@/lib/projects/escapeXml";
import type { DressPattern } from "@/types/dressPattern";
import type { Dictionary } from "@/types/i18n";
import { layoutPieces } from "./layoutPieces";

/** Export all pieces independently of canvas selection, hidden layers, theme, and screen zoom. 1 unit = 1 mm. */
export function exportPatternSvg(pattern: DressPattern, text: Dictionary["dress"], title: string, disclaimer?: string) {
  const layout = layoutPieces(pattern.pieces);
  const groups = layout.placed.map(({ piece: p, offset }) => {
    const { from, to } = p.grainline;
    const notches = pattern.notches.filter((n) => n.pieceId === p.id).map((n) => {
      const a = n.allowance_mm;
      return Array.from({ length: n.count ?? 1 }, (_, i) => `<path d="M ${n.at.x - i * 3 * n.normal.y + n.normal.x * a} ${n.at.y + i * 3 * n.normal.x + n.normal.y * a} l ${-n.normal.x * 6} ${-n.normal.y * 6}"/>`).join("");
    }).join("");
    const qty = text.pattern.cutQty.replace("{qty}", String(p.cutQty));
    return `<g transform="translate(${offset.x} ${offset.y})" data-piece-id="${p.id}">
      <path d="${pointsToPath(p.cutLine)}" fill="white" stroke="black" stroke-width="0.5"/>
      <path d="${outlineToPath(p.start, p.outline)}" fill="none" stroke="black" stroke-width="0.3" stroke-dasharray="3 2"/>
      <g stroke="black" stroke-width="0.5">${notches}<path d="M ${from.x} ${from.y} L ${to.x} ${to.y}" marker-start="url(#grain)" marker-end="url(#grain)"/></g>
      ${p.id === "waistband" ? `<path d="M 0 35 H ${p.outline[0].to.x}" stroke="black" stroke-width="0.3" stroke-dasharray="5 3"/>` : ""}
      <text x="${from.x + 8}" y="${(from.y + to.y) / 2}" font-size="4">${escapeXml(text.pattern.pieces[p.id])}</text>
      <text x="${from.x + 8}" y="${(from.y + to.y) / 2 + 7}" font-size="3.5">${escapeXml(`${qty}${p.cutOnFold ? ` · ${text.pattern.onFold}` : ""}`)}</text>
      <text x="${from.x + 8}" y="${(from.y + to.y) / 2 + 14}" font-size="3">${escapeXml(title)}</text>
    </g>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${layout.width}mm" height="${layout.height}mm" viewBox="0 0 ${layout.width} ${layout.height}" font-family="Arial, sans-serif">
    <title>${escapeXml(title)}</title>${disclaimer ? `<desc>${escapeXml(disclaimer)}</desc>` : ""}<defs><marker id="grain" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto-start-reverse"><path d="M 8 4 L 0 0 L 0 8 Z" fill="black"/></marker></defs>
    ${groups}<rect x="${layout.testSquare.at.x}" y="${layout.testSquare.at.y}" width="100" height="100" fill="none" stroke="black" stroke-width="0.5"/>
    <text x="${layout.testSquare.at.x + 5}" y="${layout.testSquare.at.y + 12}" font-size="5">100 × 100 mm</text></svg>`;
}
