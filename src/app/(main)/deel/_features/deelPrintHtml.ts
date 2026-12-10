import type { DeelSheet } from "@/lib/deel/sheet/deelPatternSheet";
import { DEEL_PATTERN_SETTINGS } from "@/lib/deel/deelPatternSettings";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { xmlEscape } from "@/lib/deel/sheet/xmlEscape";
import type { Dictionary } from "@/types/i18n";
import { deelTileGrid } from "./deelTileGrid";

const PRINT_ON_LOAD = `<script>addEventListener("load",()=>setTimeout(()=>print(),400));</script>`;

/**
 * A print page for the browser's "Save as PDF": `full` is one page the size of the sheet (1:1, for a plotter), `tiles`
 * cuts it into A4 portrait pages (10 mm margins) with a frame to trim to and the tile's grid name (row letter, column).
 */
export function deelPrintHtml(sheet: DeelSheet, mode: "full" | "tiles", title: string, text: Dictionary["deelSheet"]): string {
  const head = (page: string) =>
    `<!doctype html><html><head><meta charset="utf-8"><title>${xmlEscape(title)}</title><style>@page{size:${page};margin:0}html,body{margin:0;padding:0}svg{display:block}` +
    `.tile{width:210mm;height:297mm;box-sizing:border-box;padding:10mm;position:relative;break-after:page;font:8pt Arial,sans-serif}` +
    `.frame{width:190mm;height:277mm;outline:0.2mm solid #999}.name{position:absolute;top:3mm;left:10mm;color:#555}</style></head><body>`;

  if (mode === "full") return `${head(`${sheet.width}mm ${sheet.height}mm`)}${sheet.svg}${PRINT_ON_LOAD}</body></html>`;

  const { tileWidth, tileHeight } = DEEL_PATTERN_SETTINGS;
  const { columns, rows, count } = deelTileGrid(sheet.width, sheet.height);
  const content = sheet.svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
  const tiles: string[] = [];
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const name = `${String.fromCharCode(65 + row)}${column + 1}`;
      const page = row * columns + column + 1;
      const label = fillTemplate(text.tile, { name, page, pages: count });
      tiles.push(
        `<div class="tile"><div class="name">${xmlEscape(label)}</div><div class="frame">` +
          `<svg xmlns="http://www.w3.org/2000/svg" width="${tileWidth}mm" height="${tileHeight}mm" viewBox="${column * tileWidth} ${row * tileHeight} ${tileWidth} ${tileHeight}" font-family="Inter, Arial, sans-serif">${content}</svg>` +
          `</div></div>`,
      );
    }
  }
  return `${head("A4 portrait")}${tiles.join("")}${PRINT_ON_LOAD}</body></html>`;
}
