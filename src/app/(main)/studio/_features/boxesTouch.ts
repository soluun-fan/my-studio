import type { SheetBox } from "./buildTiledPrintHtml";

/** Whether two boxes on the sheet overlap (touching edges alone do not). */
export function boxesTouch(a: SheetBox, b: SheetBox): boolean {
  return a.minX < b.minX + b.width && b.minX < a.minX + a.width && a.minY < b.minY + b.height && b.minY < a.minY + a.height;
}
