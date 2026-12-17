import type { Page } from "playwright/test";
import { edgePoint } from "./edgePoint";
import { sheetSettled } from "./sheetSettled";

/** One edge of a seam's side: the piece, its edge, and the end (0 or 1) the seam starts at. */
export type SeamEdge = { piece: string; edge: number; from: 0 | 1 };

const pointOf = (page: Page, { piece, edge, from }: SeamEdge) => edgePoint(page, piece, edge, from === 0 ? 0.15 : 0.85);

/**
 * Where to click an edge, made clickable first: while it is under the tool's panel (which grows as a side is clicked), the 2D
 * window's own Zoom out button is pressed; once it cannot zoom out further, the 2D window is shown alone (header › View ›
 * Pattern), wider. No menu and no Esc: Esc would drop a half-made seam. Each step that sews shows both windows again.
 */
async function clickable(page: Page, edge: SeamEdge) {
  const window2d = page.locator("section[aria-label='Pattern']");
  for (let tries = 0; tries < 5; tries++) {
    const at = await pointOf(page, edge);
    if (at) return at;
    const zoomOut = window2d.getByRole("button", { name: "Zoom out", exact: true });
    if (await zoomOut.isEnabled()) await zoomOut.click();
    else await page.getByRole("radiogroup", { name: "View" }).getByRole("radio", { name: "Pattern", exact: true }).click();
    await sheetSettled(page);
  }
  throw new Error(`edge ${edge.edge} of ${edge.piece} stays under the tool panel`);
}

/**
 * Sews one seam with Segment sewing on (C1, C2): each side clicked near the end it starts at. A side of several edges (M:N) is
 * Shift + clicked edge by edge, its last edge with a plain click, as the tool's hint says.
 */
export async function sewSeam(page: Page, a: SeamEdge[], b: SeamEdge[]) {
  for (const side of [a, b]) {
    for (const [k, edge] of side.entries()) {
      const at = await clickable(page, edge);
      const isLast = k === side.length - 1;
      if (!isLast) await page.keyboard.down("Shift");
      await page.mouse.click(at.x, at.y);
      if (!isLast) await page.keyboard.up("Shift");
    }
  }
}
