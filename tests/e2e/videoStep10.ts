import { expect, type Page } from "playwright/test";
import { edgePoint } from "./edgePoint";
import { selectPiece } from "./selectPiece";
import { studioMenu } from "./studioMenu";

/** A 2 × 2 PNG (red and white squares): stands in for a fabric scan and for a printed graphic. */
const PICTURE = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAE0lEQVR4nGO4pGDw//9/BiAGsgA7BAg/iE/jQQAAAABJRU5ErkJggg==", "base64");
const file = (name: string) => ({ name, mimeType: "image/png", buffer: PICTURE });

/**
 * Video step 10: the final look. Fabric colour (F2's colour), a texture upload, a printed graphic on the front (F4), a button
 * (G1), a red topstitch along the front's hem (G3), then a 2K render downloaded (I1).
 */
export async function videoStep10(page: Page) {
  await page.getByRole("button", { name: "Style", exact: true }).click();
  await page.getByLabel("Choose your own colour").first().fill("#2a4b8d");
  await selectPiece(page, "free-1");
  const upload = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Upload texture…" }).first().click();
  await (await upload).setFiles(file("weave.png"));
  await expect(page.getByRole("button", { name: "Remove texture" }).first()).toBeVisible();
  const graphic = page.waitForEvent("filechooser");
  await (await studioMenu(page, "Materials", "Graphic / print")).click();
  await (await graphic).setFiles(file("print.png"));
  await expect(page.getByRole("button", { name: "Remove graphic" }).first()).toBeVisible();
  await (await studioMenu(page, "Sewing", "Buttons and buttonholes")).click();
  const front = (await page.locator('[data-piece="free-1"]').boundingBox())!;
  await page.mouse.click(front.x + front.width * 0.2, front.y + front.height * 0.4);
  await expect(page.getByText("Button 1")).toBeVisible();
  await page.keyboard.press("Escape");
  await (await studioMenu(page, "Sewing", "Topstitch")).click();
  await page.getByLabel("Thread colour").fill("#d22030");
  const hem = await edgePoint(page, "free-1", 4, 0.5, "topstitch");
  expect(hem, "the front's hem can be clicked").not.toBeNull();
  await page.mouse.click(hem!.x, hem!.y);
  await expect(page.getByText("1 topstitches on this garment")).toBeVisible();
  await page.keyboard.press("Escape");
  await (await studioMenu(page, "Render", "High-quality render")).click();
  const download = page.waitForEvent("download", { timeout: 5 * 60_000 });
  await page.getByRole("button", { name: "Render and download" }).click();
  expect((await download).suggestedFilename()).toMatch(/\.png$/);
}
