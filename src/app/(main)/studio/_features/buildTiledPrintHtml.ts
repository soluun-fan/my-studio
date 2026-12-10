import { A4_MM } from "@/lib/constants";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { Dictionary } from "@/types/i18n";
import type { DraftedPattern } from "@/types/pattern";

const CM = (mm: number) => mm / 10;

/**
 * Builds a print document: a cover page with the tile map and a 5 cm test square,
 * then one A4 page per tile at 100% scale with 1 cm overlap and row/column labels.
 */
export function buildTiledPrintHtml(svgInner: string, pattern: Pick<DraftedPattern, "width" | "height">, text: Dictionary["pattern"]["print"]): string {
  const viewWidth = CM(A4_MM.width - A4_MM.margin * 2);
  const viewHeight = CM(A4_MM.height - A4_MM.margin * 2);
  const stepX = viewWidth - CM(A4_MM.overlap);
  const stepY = viewHeight - CM(A4_MM.overlap);
  const columns = Math.max(1, Math.ceil((pattern.width - CM(A4_MM.overlap)) / stepX));
  const rows = Math.max(1, Math.ceil((pattern.height - CM(A4_MM.overlap)) / stepY));

  const tileName = (row: number, column: number) => `${String.fromCharCode(65 + column)}${row + 1}`;
  const pages: string[] = [];
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const x = column * stepX;
      const y = row * stepY;
      pages.push(`<section class="page">
  <svg class="tile" viewBox="${x} ${y} ${viewWidth} ${viewHeight}" width="${viewWidth}cm" height="${viewHeight}cm">
    ${svgInner}
    <rect x="${x}" y="${y}" width="${viewWidth}" height="${viewHeight}" fill="none" stroke="#94a3b8" stroke-width="0.03" stroke-dasharray="0.3 0.3"/>
  </svg>
  <div class="tag">${fillTemplate(text.tile, { name: tileName(row, column), row: row + 1, rows, column: column + 1, columns })}</div>
</section>`);
    }
  }

  const map = Array.from({ length: rows }, (_, row) =>
    `<tr>${Array.from({ length: columns }, (_, column) => `<td>${tileName(row, column)}</td>`).join("")}</tr>`,
  ).join("");

  return `<!doctype html><html><head><meta name="viewport" content="width=device-width"><meta charset="utf-8"><title>${text.title}</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Helvetica, Arial, sans-serif; color: #0f172a; }
  .tile text { font-family: Helvetica, Arial, sans-serif; }
  .page { width: 210mm; height: 297mm; padding: ${A4_MM.margin}mm; position: relative; page-break-after: always; overflow: hidden; }
  .tile { display: block; color: #0f172a; }
  .tag { position: absolute; bottom: 3mm; left: ${A4_MM.margin}mm; font-size: 8pt; color: #475569; }
  table { border-collapse: collapse; margin: 6mm 0; }
  td { border: 1px solid #94a3b8; width: 14mm; height: 10mm; text-align: center; font-size: 9pt; }
  .square { width: 50mm; height: 50mm; border: 0.5mm solid #0f172a; display: flex; align-items: center; justify-content: center; font-size: 9pt; }
</style></head><body>
<section class="page">
  <h1 style="font-size:18pt;margin:0 0 4mm">${text.title}</h1>
  <p style="font-size:10pt;line-height:1.5">${text.intro}</p>
  <div class="square">${text.square}</div>
  <p style="font-size:10pt;margin-top:6mm">${fillTemplate(text.map, { columns, rows })}</p>
  <table>${map}</table>
</section>
${pages.join("\n")}
<script>window.addEventListener("load", () => setTimeout(() => window.print(), 300));</script>
</body></html>`;
}
