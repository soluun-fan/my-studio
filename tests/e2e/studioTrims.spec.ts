import { expect, test } from "playwright/test";
import { openProStudio } from "./openProStudio";

test("visible trims add real belt pieces and undo them", async ({ page, baseURL }) => {
  await openProStudio(page, baseURL!);
  await page.getByRole("button", { name: "Belts, ties & zippers", exact: true }).first().click();
  for (const kind of ["Leather", "Suede", "Webbing", "Elastic"]) {
    await page.getByRole("button", { name: `Add ${kind} belt`, exact: true }).click();
    const piece = page.locator('[data-piece="free-1"]');
    await expect(piece).toBeVisible();
    await expect(piece).toContainText(`${kind} belt`);
    await page.getByRole("button", { name: /^Undo/ }).click();
    await expect(piece).toHaveCount(0);
  }
  await expect(page.getByRole("button", { name: "Add tie to selected edge" })).toBeDisabled();
  await expect(page.getByText("Select an edge at least 3 cm long.", { exact: false })).toBeVisible();
  await expect(page.getByRole("button", { name: "Add zipper to selected seam" })).toBeDisabled();
  await expect(page.getByText("No eligible seams yet.", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Create a sewn seam in 2D" }).click();
  await expect(page.getByRole("toolbar", { name: "2D tools" }).getByRole("button", { name: /Segment sewing/ }))
    .toHaveAttribute("aria-pressed", "true");
});

test("the tie edge picker selects a valid edge and attaches a strip", async ({ page, baseURL }) => {
  await openProStudio(page, baseURL!);
  await page.getByRole("button", { name: "Belts, ties & zippers", exact: true }).first().click();
  const edgePicker = page.getByRole("combobox", { name: "Choose an edge", exact: true });
  await edgePicker.selectOption({ index: 1 });
  const add = page.getByRole("button", { name: "Add tie to selected edge" });
  await expect(add).toBeEnabled();
  await add.click();
  await expect(page.locator('[data-piece="free-1"]')).toContainText("Tie");
  await page.getByRole("button", { name: /^Undo/ }).click();
  await expect(page.locator('[data-piece="free-1"]')).toHaveCount(0);
});

test("trims remain reachable on a phone and reveal the pattern tools", async ({ page, baseURL }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openProStudio(page, baseURL!);
  await page.getByRole("button", { name: "Belts, ties & zippers", exact: true }).first().click();
  await page.getByRole("button", { name: "Add Leather belt", exact: true }).click();
  await expect(page.locator('[data-piece="free-1"]')).toBeVisible();
  await expect(page.getByRole("toolbar", { name: "2D tools" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
