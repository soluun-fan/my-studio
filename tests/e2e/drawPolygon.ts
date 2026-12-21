import { expect, type Page } from "playwright/test";
import { sheetPoint } from "./sheetPoint";
import { sheetSettled } from "./sheetSettled";
import { studioMenu } from "./studioMenu";

type Corner = { x: number; y: number };

/**
 * Draws a piece with the Polygon tool (B3), corner by corner at sheet coordinates (cm), closed with Enter: edge n runs from corner
 * n to n + 1. If a corner would land outside the 2D window, the sheet is zoomed out first; if under the tool help, that is
 * folded away while drawing; as a user would.
 */
export async function drawPolygon(page: Page, corners: Corner[]) {
  const window2d = page.locator("section[aria-label='Pattern']");
  for (let zoomOuts = 0; ; zoomOuts++) {
    await sheetSettled(page);
    const frame = (await window2d.boundingBox())!;
    const points = await Promise.all(corners.map(({ x, y }) => sheetPoint(page, x, y)));
    const isInside = points.every(({ x, y }) => x > frame.x + 20 && x < frame.x + frame.width - 20 && y > frame.y + 60 && y < frame.y + frame.height - 80);
    if (isInside) break;
    expect(zoomOuts, "the piece fits the 2D window after zooming out").toBeLessThan(4);
    await (await studioMenu(page, "2D Pattern", "Zoom out")).click();
  }
  await (await studioMenu(page, "2D Pattern", "Polygon")).click();
  // The tool help sits over the sheet's top left; a user folds it away to click under it, and opens it again after.
  const sheet = "svg[aria-label^='Sewing pattern pieces']", corners2d = await Promise.all(corners.map(({ x, y }) => sheetPoint(page, x, y)));
  const isCovered = await page.evaluate(({ all, sheet }) => all.some(({ x, y }) => !document.elementFromPoint(x, y)?.closest(sheet)), { all: corners2d, sheet });
  const help = page.getByRole("toolbar", { name: "2D tools" }).getByRole("button", { name: /^Tool panel/ });
  if (isCovered) await help.click();
  for (const corner of corners) {
    const at = await sheetPoint(page, corner.x, corner.y);
    await page.mouse.click(at.x, at.y);
  }
  await page.keyboard.press("Enter");
  if (isCovered) await help.click();
  await sheetSettled(page);
}
