import { expect, type Page } from "playwright/test";
import { sheetPoint } from "./sheetPoint";

/** Waits until the 2D sheet stops moving (it zooms to fit after a piece is drawn), so clicks land where they are aimed. */
export async function sheetSettled(page: Page) {
  let last = "";
  await expect.poll(async () => {
    await page.waitForTimeout(250);
    const at = JSON.stringify(await sheetPoint(page, 0, 0));
    const isSteady = at === last;
    last = at;
    return isSteady;
  }, { timeout: 10_000 }).toBe(true);
}
