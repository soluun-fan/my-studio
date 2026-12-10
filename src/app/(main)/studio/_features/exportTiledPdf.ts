import type { Dictionary } from "@/types/i18n";
import type { DraftedPattern } from "@/types/pattern";
import { buildTiledPrintHtml } from "./buildTiledPrintHtml";
import { cleanSvgClone } from "./cleanSvgClone";

/**
 * Opens the A4 tiled print layout in a new tab and starts the print dialog ("Save as PDF").
 * Returns false when the browser blocked the new tab.
 */
export function exportTiledPdf(svg: SVGSVGElement, pattern: Pick<DraftedPattern, "width" | "height">, text: Dictionary["pattern"]["print"]): boolean {
  const html = buildTiledPrintHtml(cleanSvgClone(svg).innerHTML, pattern, text);
  const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
  const printTab = window.open(url, "_blank");
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return printTab !== null;
}
