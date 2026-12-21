import type { SheetBox } from "./buildTiledPrintHtml";

/** Room (cm) kept round each piece for what is drawn beside it: notches, measurements, labels. */
const ROOM_CM = 3;

/** Where each piece lies on the sheet (cm), as the 2D window draws it: moved, turned and flipped by hand included. */
export function svgPieceBoxes(svg: SVGSVGElement): SheetBox[] {
  const toSheet = svg.getScreenCTM()?.inverse();
  if (!toSheet) return [];
  return [...svg.querySelectorAll<SVGGraphicsElement>("[data-piece]")].map((piece) => {
    const box = piece.getBBox(), matrix = toSheet.multiply(piece.getScreenCTM() ?? new DOMMatrix());
    const corners = [[box.x, box.y], [box.x + box.width, box.y], [box.x, box.y + box.height], [box.x + box.width, box.y + box.height]]
      .map(([x, y]) => new DOMPoint(x, y).matrixTransform(matrix));
    const xs = corners.map(({ x }) => x), ys = corners.map(({ y }) => y);
    const minX = Math.min(...xs) - ROOM_CM, minY = Math.min(...ys) - ROOM_CM;
    return { minX, minY, width: Math.max(...xs) + ROOM_CM - minX, height: Math.max(...ys) + ROOM_CM - minY };
  });
}
