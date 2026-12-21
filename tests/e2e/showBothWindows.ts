import { expect, type Page } from "playwright/test";
import { sheetSettled } from "./sheetSettled";
import { studioMenu } from "./studioMenu";

/** Shows the 3D and 2D windows side by side again (header › Both), the 2D sheet fitted, after sewing in the 2D window alone. */
export async function showBothWindows(page: Page) {
  await page.getByRole("radiogroup", { name: "View" }).getByRole("radio", { name: "Both", exact: true }).click();
  await expect(page.locator("canvas").first()).toBeVisible();
  await (await studioMenu(page, "2D Pattern", "Fit to window")).click();
  await sheetSettled(page);
}
