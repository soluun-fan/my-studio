import { expect, test } from "playwright/test";
import { openProStudio } from "./openProStudio";
import { videoStep2 } from "./videoStep2";
import { videoStep3 } from "./videoStep3";
import { videoStep4 } from "./videoStep4";
import { videoStep5 } from "./videoStep5";
import { videoStep6 } from "./videoStep6";
import { videoStep7 } from "./videoStep7";
import { videoStep8 } from "./videoStep8";
import { videoStep9 } from "./videoStep9";
import { videoStep10 } from "./videoStep10";

/**
 * The owner's CLO video (`docs/research/clo-master-plan.md`, "The owner's CLO video"), walked in /studio as a user would, one
 * `test.step` per video step. What the studio cannot do yet is a `test.fixme` below, with the reason.
 */
test("the CLO video, start to finish", async ({ page, baseURL }) => {
  await openProStudio(page, baseURL!);

  await test.step("1. the CLO screen: menu bar, 3D and 2D windows with toolbars, Object Browser and Property Editor", async () => {
    for (const menu of ["2D Pattern", "3D Garment", "Sewing", "Render"]) await expect(page.locator("button[aria-haspopup=menu]", { hasText: menu }).first()).toBeVisible();
    await expect(page.locator("section[aria-label='Pattern'] svg[aria-label^='Sewing pattern pieces']")).toBeVisible();
    await expect(page.locator("canvas").first()).toBeVisible();
    const right = page.getByRole("complementary", { name: "Objects and properties" });
    await expect(right.getByText("Object browser", { exact: true })).toBeVisible();
    await expect(right.getByText("Property editor", { exact: true })).toBeVisible();
  });
  await test.step("2. draw two halves, mirror them with Symmetric pattern (with sewing), sew a sleeveless top", () => videoStep2(page));
  await test.step("3. edit in 2D while the 3D keeps simulating", () => videoStep3(page));
  await test.step("4. set in sleeves (M:N cap), show the sewing threads", () => videoStep4(page));
  await test.step("5. stand collar: sewn round the neck, starched, folded, solidified", () => videoStep5(page));
  await test.step("6. finer particles on the sleeve and collar, more collision thickness on a piece", () => videoStep6(page));
  await test.step("7. a sleeve wider than its cuff gathers into it", () => videoStep7(page));
  await test.step("8. a leather belt over the garment", () => videoStep8(page));
});

/**
 * Step 9 passed once (2026-12-18), but in two other runs the server's Fitting drape of the drawn top failed ("Could not fit
 * the garment.") or didn't finish in 10 minutes. Step 10 needs that drape, and it hasn't yet run to the end.
 */
test.fixme("the CLO video, steps 9–10: Fitting drape, then the final render", async ({ page, baseURL }) => {
  await openProStudio(page, baseURL!);
  for (const step of [videoStep2, videoStep3, videoStep4, videoStep5, videoStep6, videoStep7, videoStep8]) await step(page);
  await test.step("9. final simulation at Fitting quality", () => videoStep9(page));
  await test.step("10. final render: colour, texture, graphic, button, red topstitch", () => videoStep10(page));
});
