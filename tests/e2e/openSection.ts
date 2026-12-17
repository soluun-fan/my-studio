import type { Page } from "playwright/test";

/** Opens a section of the right column (Object Browser / Property Editor) by its title, if it is closed; gives the section. */
export async function openSection(page: Page, title: string) {
  const column = page.getByRole("complementary", { name: "Objects and properties" });
  const section = column.locator("details", { has: page.locator("summary", { hasText: new RegExp(`^.?${title}`, "i") }) }).filter({ visible: true }).first();
  if (await section.getAttribute("open") === null) await section.locator("summary").click();
  return section;
}
