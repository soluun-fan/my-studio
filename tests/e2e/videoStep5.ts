import { expect, type Page } from "playwright/test";
import { showBothWindows } from "./showBothWindows";
import { drawPolygon } from "./drawPolygon";
import { openSection } from "./openSection";
import { selectPiece } from "./selectPiece";
import { sewSeam } from "./sewSeam";
import { studioMenu } from "./studioMenu";
import { VIDEO_PARTS } from "./videoParts";

/**
 * Video step 5: a stand collar. Drawn, its neck edge sewn M:N round the four neck edges (back, front, front mirror, back mirror,
 * from the centre back round), then made to stand: Strengthen ×4 as temporary starch, the seam picked and given a variable fold
 * angle (D4), then Solidify (D2). Pins at the tips (3D only) are a `test.fixme`.
 */
export async function videoStep5(page: Page) {
  const { collar } = VIDEO_PARTS;
  await drawPolygon(page, [...collar.corners]);
  await (await studioMenu(page, "Sewing", "Segment sewing")).click();
  const neck = [{ piece: "free-2", edge: 5, from: 1 }, { piece: "free-1", edge: 0, from: 1 }, { piece: "free-3", edge: 5, from: 1 }, { piece: "free-4", edge: 0, from: 1 }] as const;
  await sewSeam(page, [{ piece: collar.id, edge: 2, from: 0 }], [...neck]);
  await expect(page.getByText("Seams sewn by hand: 7")).toBeVisible();
  // The seam just sewn is picked: make it fold, its angle fading along the line.
  await page.getByRole("button", { name: "Fold angle", exact: true }).click();
  await page.getByRole("button", { name: "Variable", exact: true }).click();
  await page.getByRole("slider", { name: "Fold angle", exact: true }).fill("90");
  await page.keyboard.press("Escape");
  await showBothWindows(page);
  await selectPiece(page, collar.id);
  const settings = await openSection(page, "Simulation properties");
  await settings.getByLabel("Strengthen (×)").fill("4");
  await expect(settings.locator("output", { hasText: /^4$/ }).first()).toBeVisible();
  await settings.getByRole("radio", { name: "Solidify" }).click();
  await expect(settings.getByRole("radio", { name: "Solidify" })).toHaveAttribute("aria-checked", "true");
}
