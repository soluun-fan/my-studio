import { expect, type Page } from "playwright/test";
import { sheetPoint } from "./sheetPoint";
import { studioMenu } from "./studioMenu";
import { FRONT_HALF } from "./videoTop";

/**
 * Video step 3, its first half: with the 3D simulating, drag the front's hem corner down 4 cm with Edit pattern (Z). The piece is
 * reshaped in 2D (its mirror follows) and the 3D keeps simulating. Splitting a piece is a `test.fixme` of its own.
 */
export async function videoStep3(page: Page) {
  const stop = page.getByRole("button", { name: /^Stop/ });
  if (!(await stop.isVisible())) await (await studioMenu(page, "3D Garment", "Simulate / stop")).click();
  await expect(stop).toBeVisible();
  const front = page.locator('[data-piece="free-1"]'), mirror = page.locator('[data-piece="free-3"]');
  const [frontHeight, mirrorHeight] = [(await front.boundingBox())!.height, (await mirror.boundingBox())!.height];
  await (await studioMenu(page, "2D Pattern", "Edit pattern")).click();
  const corner = FRONT_HALF[5], from = await sheetPoint(page, corner.x, corner.y, "free-1"), to = await sheetPoint(page, corner.x, corner.y + 4, "free-1");
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 8 });
  await page.mouse.up();
  await expect.poll(async () => (await front.boundingBox())!.height).toBeGreaterThan(frontHeight + 5);
  await expect.poll(async () => (await mirror.boundingBox())!.height).toBeGreaterThan(mirrorHeight + 5);
  await expect(stop).toBeVisible();
}
