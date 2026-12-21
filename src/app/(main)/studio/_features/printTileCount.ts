import { A4_MM } from "@/lib/constants";
import { boxesTouch } from "./boxesTouch";
import type { SheetBox } from "./buildTiledPrintHtml";

/** The A4 tiles of `sheet` (cm, 1 cm overlap, as `buildTiledPrintHtml` cuts it) that a piece touches: the pages printed. */
export function printTileCount(sheet: SheetBox, pieces: SheetBox[]): number {
  const width = (A4_MM.width - A4_MM.margin * 2) / 10, height = (A4_MM.height - A4_MM.margin * 2) / 10, overlap = A4_MM.overlap / 10;
  const columns = Math.max(1, Math.ceil((sheet.width - overlap) / (width - overlap)));
  const rows = Math.max(1, Math.ceil((sheet.height - overlap) / (height - overlap)));
  let count = 0;
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const tile = { minX: sheet.minX + column * (width - overlap), minY: sheet.minY + row * (height - overlap), width, height };
      if (pieces.some((piece) => boxesTouch(piece, tile))) count++;
    }
  }
  return count;
}
