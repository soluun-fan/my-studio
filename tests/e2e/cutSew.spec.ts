import { expect, test } from "playwright/test";
import { drawPolygon } from "./drawPolygon";
import { openProStudio } from "./openProStudio";
import { sheetPoint } from "./sheetPoint";
import { sheetSettled } from "./sheetSettled";
import { studioMenu } from "./studioMenu";

/** A drawn piece and a cut line across it, corner to corner in the piece's own cm. */
const PIECE = [{ x: 5, y: 5 }, { x: 35, y: 5 }, { x: 35, y: 45 }, { x: 5, y: 45 }];
const ACROSS = [{ x: 5.2, y: 25 }, { x: 34.8, y: 25 }];

/** 2D Pattern › Cut and sew (B9, video step 3): greyed until a cut line is picked, then splits the piece in two, sewn back together. */
test("2D Pattern › Cut and sew splits a drawn piece along its picked cut line", async ({ page, baseURL }) => {
  await openProStudio(page, baseURL!);
  await (await studioMenu(page, "2D Pattern", "Start from nothing")).click();
  await drawPolygon(page, PIECE);
  await expect(await studioMenu(page, "2D Pattern", "Cut and sew")).toBeDisabled();
  await (await studioMenu(page, "2D Pattern", "Internal line / shape")).click();
  for (const end of ACROSS) {
    const at = await sheetPoint(page, end.x, end.y, "free-1");
    await page.mouse.click(at.x, at.y);
  }
  await page.keyboard.press("Enter");
  await sheetSettled(page);
  const middle = await sheetPoint(page, 20, 25, "free-1");
  await page.mouse.click(middle.x, middle.y);
  await page.getByRole("group", { name: "Use" }).getByRole("button", { name: "Cut line" }).click();
  const cutSew = await studioMenu(page, "2D Pattern", "Cut and sew");
  await expect(cutSew).toBeEnabled();
  await cutSew.click();
  await expect(page.locator('[data-piece="free-1"]')).toHaveCount(1);
  await expect(page.locator('[data-piece="free-2"]')).toHaveCount(1);
  await expect(page.getByRole("status").filter({ hasText: "Cut into two pieces." })).toBeVisible();
});
