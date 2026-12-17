import type { Page } from "playwright/test";

/**
 * Where a point of the 2D pattern sheet (cm) is on screen. With `piece`, the point is in that piece's own outline coordinates
 * (its `data-piece` group); without, in the sheet's. Uses the SVG's own transform, so zoom and panning don't matter.
 */
export async function sheetPoint(page: Page, x: number, y: number, piece?: string) {
  return page.evaluate(({ x, y, piece }) => {
    const sheet = document.querySelector<SVGSVGElement>("svg[aria-label^='Sewing pattern pieces']");
    const frame = piece ? sheet?.querySelector<SVGGraphicsElement>(`[data-piece="${piece}"]`) : sheet;
    const toScreen = frame?.getScreenCTM();
    if (!sheet || !toScreen) throw new Error(`no ${piece ?? "sheet"} on the 2D window`);
    const point = new DOMPoint(x, y).matrixTransform(toScreen);
    return { x: point.x, y: point.y };
  }, { x, y, piece });
}
