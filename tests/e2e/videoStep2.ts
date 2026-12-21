import { expect, type Page } from "playwright/test";
import { drawPolygon } from "./drawPolygon";
import { sewSeam } from "./sewSeam";
import { sheetSettled } from "./sheetSettled";
import { studioMenu } from "./studioMenu";
import { BACK_HALF, FRONT_HALF, VIDEO_SEAMS } from "./videoTop";

/** Video step 2: start from nothing, draw the half front and half back, mirror both with Symmetric pattern, sew four seams. */
export async function videoStep2(page: Page) {
  await (await studioMenu(page, "2D Pattern", "Start from nothing")).click();
  await drawPolygon(page, FRONT_HALF);
  await drawPolygon(page, BACK_HALF);
  for (const piece of ["free-1", "free-2"]) await expect(page.locator(`path[data-sew-piece="${piece}"]`)).toHaveCount(0);
  await (await studioMenu(page, "2D Pattern", "Select all")).click();
  await (await studioMenu(page, "2D Pattern", "Symmetric pattern")).click();
  await expect(page.getByRole("button", { name: "Piece 2 mirror" })).toBeVisible();
  await (await studioMenu(page, "2D Pattern", "Fit to window")).click();
  await sheetSettled(page);
  await (await studioMenu(page, "Sewing", "Segment sewing")).click();
  for (const piece of ["free-1", "free-2", "free-3", "free-4"]) await expect(page.locator(`path[data-sew-piece="${piece}"]`)).toHaveCount(6);
  for (const { a, b } of VIDEO_SEAMS) await sewSeam(page, [a], [b]);
  await expect(page.getByText("Seams sewn by hand: 4")).toBeVisible();
  await page.keyboard.press("Escape");
}
