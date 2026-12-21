import { expect, type Page } from "playwright/test";
import { openSection } from "./openSection";
import { selectPiece } from "./selectPiece";
import { VIDEO_PARTS } from "./videoParts";

/** Video step 6: a finer particle distance on the sleeve and the collar only (D1); more collision thickness on the front (D3). */
export async function videoStep6(page: Page) {
  for (const piece of [VIDEO_PARTS.sleeve.id, VIDEO_PARTS.collar.id]) {
    await selectPiece(page, piece);
    const settings = await openSection(page, "Simulation properties");
    const field = settings.getByLabel("Particle distance (mm)");
    const finest = await field.getAttribute("min");
    await field.fill(finest!);
    await expect(field).toHaveValue(finest!);
  }
  await selectPiece(page, "free-1");
  const settings = await openSection(page, "Simulation properties");
  await settings.getByLabel("Additional thickness – collision (mm)").fill("2");
  await expect(settings.getByLabel("Additional thickness – collision (mm)")).toHaveValue("2");
}
