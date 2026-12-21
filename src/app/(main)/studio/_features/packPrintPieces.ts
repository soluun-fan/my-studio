import { A4_MM } from "@/lib/constants";
import type { SheetBox } from "./buildTiledPrintHtml";
import { printTileCount } from "./printTileCount";

/** Where a piece goes on the print sheet (cm): its box's corner, and whether it is turned a quarter. */
export type PrintPlacement = { x: number; y: number; isTurned: boolean };
type Size = { width: number; height: number };
type Packing = { placements: PrintPlacement[]; sheet: SheetBox; pages: number };

const MAX_COLUMNS = 12;
const turn = ({ width, height }: Size): Size => ({ width: height, height: width });

/** Shelf packing, tallest first: each piece goes on the first shelf with room, else opens a shelf (snapped to a page row or not). */
function shelfPack(sizes: Size[], turned: boolean[], sheetWidth: number, snapRows: boolean): Packing {
  const rowStep = (A4_MM.height - A4_MM.margin * 2 - A4_MM.overlap) / 10;
  const order = sizes.map((_, index) => index).sort((a, b) => sizes[b].height - sizes[a].height);
  const shelves: { y: number; height: number; used: number }[] = [];
  const placements: PrintPlacement[] = sizes.map(() => ({ x: 0, y: 0, isTurned: false }));
  for (const index of order) {
    const { width, height } = sizes[index];
    let shelf = shelves.find((each) => height <= each.height && each.used + width <= sheetWidth);
    if (!shelf) {
      const last = shelves.at(-1), bottom = last ? last.y + last.height : 0;
      shelf = { y: snapRows && bottom > 0 ? Math.ceil(bottom / rowStep - 0.05) * rowStep : bottom, height, used: 0 };
      shelves.push(shelf);
    }
    placements[index] = { x: shelf.used, y: shelf.y, isTurned: turned[index] };
    shelf.used += width;
  }
  const boxes = placements.map(({ x, y }, index) => ({ minX: x, minY: y, ...sizes[index] }));
  const sheet = { minX: 0, minY: 0, width: Math.max(...boxes.map((box) => box.minX + box.width)), height: Math.max(...boxes.map((box) => box.minY + box.height)) };
  return { placements, sheet, pages: printTileCount(sheet, boxes) };
}

/**
 * Lays the pieces (their boxes on the 2D sheet, cm) out again for print on the fewest A4 pages: as they lie, all upright (a long
 * strip runs down beside the tall pieces) or all lying, shelf-packed for sheets from the widest piece's width to 11 pages wider; the layout printing least wins.
 */
export function packPrintPieces(boxes: Size[]): Packing {
  const policies: boolean[][] = [boxes.map(() => false), boxes.map(({ width, height }) => width > height), boxes.map(({ width, height }) => height > width)];
  const columnStep = (A4_MM.width - A4_MM.margin * 2 - A4_MM.overlap) / 10, overlap = A4_MM.overlap / 10;
  let best: Packing | undefined;
  for (const turned of policies) {
    const sizes = boxes.map((box, index) => (turned[index] ? turn(box) : { width: box.width, height: box.height }));
    const widest = Math.max(...sizes.map(({ width }) => width));
    const fewest = Math.max(1, Math.ceil((widest - overlap) / columnStep));
    for (let columns = fewest; columns < fewest + MAX_COLUMNS; columns++) {
      const sheetWidth = columns * columnStep + overlap;
      for (const snapRows of [false, true]) {
        const packing = shelfPack(sizes, turned, sheetWidth, snapRows);
        if (!best || packing.pages < best.pages || (packing.pages === best.pages && packing.sheet.height * packing.sheet.width < best.sheet.height * best.sheet.width)) best = packing;
      }
    }
  }
  return best ?? { placements: [], sheet: { minX: 0, minY: 0, width: 0, height: 0 }, pages: 0 };
}
