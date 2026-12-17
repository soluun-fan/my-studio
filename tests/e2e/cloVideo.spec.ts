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
});

/**
 * Not passing yet (2026-12-18, PA-T3). Each runs on top of steps 1–7, so they are switched on by moving them back into the test above.
 * - 2 in 3D: the sewn top slides to the hips. Drawn pieces are wrapped round the body in the order they were drawn (mirrors last),
 *   and an arrangement point centres a piece on itself, so halves cannot be laid beside each other. A seam-based ring order is
 *   in progress (uncommitted `freeRingOrder` in the main folder).
 * - 3, split a piece: 2D Pattern › Cut and sew is not built (greyed).
 * - 4, arrangement points (C6) and the 3D threads: WebGL only, no DOM to drive; Sewing › Show sewing lines is not built.
 * - 5, pins at the collar tips; 8, belt loops and pins: they need clicks on the cloth in 3D.
 * - 8: Sewing › Belt › Leather belt ran, but its row was not ticked afterwards: check whether it is a one-shot command.
 * - 9 and 10: not reached yet in a run (they wait on step 8).
 */
test.fixme("8–10: belt, Fitting simulation, final render", async ({ page }) => {
  await videoStep8(page);
  await videoStep9(page);
  await videoStep10(page);
});
