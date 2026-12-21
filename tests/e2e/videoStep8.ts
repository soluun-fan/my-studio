import { expect, type Page } from "playwright/test";
import { studioMenu } from "./studioMenu";

/**
 * Video step 8, as far as the studio goes: Sewing › Belt › Leather belt adds a belt piece (one click, one belt), dressed over the
 * finished garment at the waist (Claude PA's belt types, ee71e59). Belt loops and pins holding it are a `test.fixme`.
 */
export async function videoStep8(page: Page) {
  // A submenu opens as the mouse comes onto its row (a click would close it again).
  await (await studioMenu(page, "Sewing", "Belt")).hover();
  await page.getByRole("menuitemcheckbox", { name: "Leather belt" }).click();
  await expect(page.getByRole("button", { name: /^Leather belt/ })).toBeVisible();
}
