import type { SheetBox } from "./buildTiledPrintHtml";

/** The sheet (cm) the 2D window's SVG shows, from its viewBox: grown to take in pieces moved or turned by hand (`sheetBoxOf`). */
export function svgSheetBox(svg: SVGSVGElement): SheetBox {
  const [minX, minY, width, height] = (svg.getAttribute("viewBox") ?? "").split(/[\s,]+/).map(Number);
  return { minX: minX || 0, minY: minY || 0, width: width || 0, height: height || 0 };
}
