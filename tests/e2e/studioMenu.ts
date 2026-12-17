import type { Locator, Page } from "playwright/test";

/** A command in the studio's menu bar (`MenuBar`): opens the menu and gives back the command's row, to click or check. */
export async function studioMenu(page: Page, menu: string, command: string): Promise<Locator> {
  const open = page.getByRole("menu");
  if (await open.isVisible()) await page.keyboard.press("Escape");
  await page.locator("button[aria-haspopup=menu]", { hasText: new RegExp(`^${menu}$`) }).first().click();
  return page.getByRole("menuitem", { name: new RegExp(`^${command.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`) });
}
