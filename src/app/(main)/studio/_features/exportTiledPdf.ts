import type { Dictionary } from "@/types/i18n";
import { buildTiledPrintHtml } from "./buildTiledPrintHtml";
import { packedPrintSheet } from "./packedPrintSheet";

/**
 * Opens the A4 tiled print layout (the pieces packed onto the fewest pages) in a new tab and starts the print dialog ("Save as PDF").
 * Returns false when the browser blocked the new tab.
 */
export function exportTiledPdf(svg: SVGSVGElement, text: Dictionary["pattern"]["print"]): boolean {
  const { svgInner, sheet, pieces } = packedPrintSheet(svg);
  const html = buildTiledPrintHtml(svgInner, sheet, pieces, text);
  const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
  const printTab = window.open(url, "_blank");
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return printTab !== null;
}
