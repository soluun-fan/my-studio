import type { Dictionary } from "@/types/i18n";
import { buildTiledPrintHtml } from "./buildTiledPrintHtml";
import { cleanSvgClone } from "./cleanSvgClone";
import { svgPieceBoxes } from "./svgPieceBoxes";
import { svgSheetBox } from "./svgSheetBox";

/**
 * Opens the A4 tiled print layout in a new tab and starts the print dialog ("Save as PDF").
 * Returns false when the browser blocked the new tab.
 */
export function exportTiledPdf(svg: SVGSVGElement, text: Dictionary["pattern"]["print"]): boolean {
  const html = buildTiledPrintHtml(cleanSvgClone(svg).innerHTML, svgSheetBox(svg), svgPieceBoxes(svg), text);
  const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
  const printTab = window.open(url, "_blank");
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return printTab !== null;
}
