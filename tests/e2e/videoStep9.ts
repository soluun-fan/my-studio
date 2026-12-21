import { expect, type Page } from "playwright/test";
import { studioMenu } from "./studioMenu";

/**
 * Video step 9: the final simulation at "Fitting" quality (D1). Simulate stopped, the studio drapes the garment on the server
 * at the finest particle distance and shows it when done: the "fitting" notice goes, with no "could not fit".
 */
export async function videoStep9(page: Page) {
  // A submenu opens as the mouse comes onto its row (a click would close it again).
  await (await studioMenu(page, "3D Garment", "Simulation quality")).hover();
  const fitting = page.getByRole("menuitemcheckbox", { name: "Fitting (final look)" });
  await fitting.click();
  await (await studioMenu(page, "3D Garment", "Simulation quality")).hover();
  await expect(page.getByRole("menuitemcheckbox", { name: "Fitting (final look)" })).toHaveAttribute("aria-checked", "true");
  await page.keyboard.press("Escape");
  const stop = page.getByRole("button", { name: /^Stop/ });
  if (await stop.isVisible()) await stop.click();
  await expect(page.getByText("Fitting the garment…")).toBeHidden({ timeout: 10 * 60_000 });
  await expect(page.getByText("Could not fit the garment.")).toBeHidden();
}
