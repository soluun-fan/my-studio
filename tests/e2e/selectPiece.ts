import type { Page } from "playwright/test";
import { sheetSettled } from "./sheetSettled";
import { studioMenu } from "./studioMenu";

/** Selects pieces on the 2D sheet with the Select tool: a click on the first, Shift + click on the rest. */
export async function selectPiece(page: Page, ...pieces: string[]) {
  await page.keyboard.press("Escape");
  await (await studioMenu(page, "2D Pattern", "Select piece")).click();
  await sheetSettled(page);
  for (const [k, piece] of pieces.entries()) {
    await page.locator(`[data-piece="${piece}"]`).click({ modifiers: k ? ["Shift"] : [] });
  }
}
