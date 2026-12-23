import type { Page } from "playwright/test";

/**
 * Opens /studio as a returning English user on the Style step (the studio has one mode since D-102; Pro mode's tools are under
 * each step's "Advanced"): the `locale` cookie, the stored step, and the first-visit body dialog skipped if it shows.
 */
export async function openProStudio(page: Page, baseURL: string) {
  const base = new URL(baseURL);
  await page.context().addCookies([{ name: "locale", value: "en", domain: base.hostname, path: "/" }]);
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("e2e.opened")) {
      localStorage.clear();
      localStorage.setItem("uran.studio.step.v1", JSON.stringify({ step: "style" }));
      sessionStorage.setItem("e2e.opened", "1");
    }
  });
  await page.goto("/studio", { waitUntil: "load" });
  // The dialog's Close button also skips setup and stays clear of Next's mobile dev indicator.
  const close = page.getByRole("dialog").getByRole("button", { name: "Close", exact: true });
  await close.click({ timeout: 20_000 }).catch(() => undefined);
}
