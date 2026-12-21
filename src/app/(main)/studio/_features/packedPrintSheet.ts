import type { SheetBox } from "./buildTiledPrintHtml";
import { cleanSvgClone } from "./cleanSvgClone";
import { packPrintPieces } from "./packPrintPieces";
import { svgPieceBoxes } from "./svgPieceBoxes";

/** Room (cm) round each piece's drawing (outline, labels and measurements included) on the print: 2 cm between pieces to cut along. */
const PRINT_ROOM_CM = 1;

/** The top-level drawing of a piece: the ancestor of its `[data-piece]` group that sits right in the sheet's SVG. */
const topOf = (element: Element, root: Element): Element => {
  let top = element;
  while (top.parentElement && top.parentElement !== root) top = top.parentElement;
  return top;
};

/**
 * The 2D window's pieces laid out again for print on the fewest A4 pages (`packPrintPieces`): each piece's drawing moved, and a
 * long one turned a quarter, so a strip runs down beside the tall pieces instead of across its own row of pages. Only the pieces
 * are printed (no grid or scale bar: the cover page has the test square).
 */
export function packedPrintSheet(svg: SVGSVGElement): { svgInner: string; sheet: SheetBox; pieces: SheetBox[] } {
  const boxes = svgPieceBoxes(svg, PRINT_ROOM_CM);
  const clone = cleanSvgClone(svg);
  const drawings = [...clone.querySelectorAll("[data-piece]")].map((piece) => topOf(piece, clone));
  const { placements, sheet } = packPrintPieces(boxes);
  const pieces: SheetBox[] = [];
  const svgInner = drawings.map((drawing, index) => {
    const box = boxes[index], { x, y, isTurned } = placements[index];
    // A quarter turn takes (x, y) to (−y, x): the box's corner (minX, minY + height) then lands on (x, y).
    const transform = isTurned ? `translate(${x + box.minY + box.height} ${y - box.minX}) rotate(90)` : `translate(${x - box.minX} ${y - box.minY})`;
    pieces.push({ minX: x, minY: y, width: isTurned ? box.height : box.width, height: isTurned ? box.width : box.height });
    return `<g transform="${transform}">${drawing.outerHTML}</g>`;
  }).join("");
  return { svgInner, sheet, pieces };
}
