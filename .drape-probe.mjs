import { chromium } from "playwright";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.addCookies([{ name: "locale", value: "en", url: "http://localhost:3000" }]);
await ctx.addInitScript(() => window.localStorage.setItem("uran.studio.body.v1", JSON.stringify({ wearer: null })));
const page = await ctx.newPage();
page.on("response", async (r) => {
  if (!r.url().includes("/studio/drape")) return;
  const body = r.ok() ? "" : await r.text().catch(() => "");
  console.log("drape", r.status(), body.slice(0, 160));
});
page.on("pageerror", (e) => console.log("pageerror", e.message.slice(0, 200)));
for (const garment of ["tee", "dress", "skirt", "pants"]) {
  await page.goto(`http://localhost:3000/studio?model=${garment === "tee" ? "" : ""}`);
  await page.waitForTimeout(3000);
  const skip = page.getByRole("button", { name: "Skip" }); if (await skip.count()) await skip.first().click();
  const pick = page.getByRole("button", { name: { tee: "T-shirt", dress: "Dress", skirt: "Skirt", pants: "Trousers" }[garment], exact: true });
  if (await pick.count()) await pick.first().click();
  const status = await page.getByText(/Could not fit|took too long|Fitting the garment/).first().innerText({ timeout: 150000 }).catch(() => "none");
  await page.waitForTimeout(90000);
  const after = await page.getByText(/Could not fit|took too long/).count();
  console.log(garment, "status seen:", status, "| failed shown at end:", after > 0);
  await page.screenshot({ path: `/private/tmp/claude-501/s/493963428298/scratchpad/probe-${garment}.png` });
}
await browser.close();
