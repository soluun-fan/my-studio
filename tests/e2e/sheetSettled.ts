import { expect, type Page } from "playwright/test";
import { sheetPoint } from "./sheetPoint";

/**
 * Waits until the 2D sheet stops moving (it zooms to fit after a piece is drawn), so clicks land where they are aimed.
 * A shift under a pixel counts as still: while the cloth simulates, the layout can jitter by fractions of a pixel.
 */
export async function sheetSettled(page: Page) {
  let last = { x: Number.NaN, y: Number.NaN };
  await expect.poll(async () => {
    await page.waitForTimeout(250);
    const at = await sheetPoint(page, 0, 0);
    const isSteady = Math.abs(at.x - last.x) < 1 && Math.abs(at.y - last.y) < 1;
    last = at;
    return isSteady;
  }, { timeout: 10_000 }).toBe(true);
}
