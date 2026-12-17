import { expect, type Page } from "playwright/test";
import { sheetPoint } from "./sheetPoint";
import { sheetSettled } from "./sheetSettled";
import { studioMenu } from "./studioMenu";

type Corner = { x: number; y: number };

/**
 * Draws a piece with the Polygon tool (B3), corner by corner at sheet coordinates (cm), closed with Enter: edge n runs from corner
 * n to n + 1. If a corner would land outside the 2D window, the sheet is zoomed out first, as a user would.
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
  for (const corner of corners) {
    const at = await sheetPoint(page, corner.x, corner.y);
    await page.mouse.click(at.x, at.y);
  }
  await page.keyboard.press("Enter");
  await sheetSettled(page);
}
