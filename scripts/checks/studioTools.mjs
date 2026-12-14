import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
const base = process.argv[2] ?? "http://localhost:3001";
await mkdir("shots/clo-step1", { recursive: true });
const browser = await chromium.launch({ channel: "chromium", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
for (const locale of ["en", "mn"]) {
  const context = await browser.newContext({ viewport: { width: 1600, height: 1000 } });
  await context.addCookies([{ name: "locale", value: locale, url: base }]);
  await context.addInitScript(() => localStorage.setItem("uran.studio.body.v1", JSON.stringify({ wearer: null })));
  const page = await context.newPage(), errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${base}/studio`);
  const toolbar = page.getByRole("toolbar", { name: locale === "en" ? "Pattern tools" : "Эсгүүрийн хэрэгсэл", exact: true });
  await toolbar.waitFor();
  await page.keyboard.press("i");
  const piece = page.locator('g[data-piece="front"]');
  const linePoints = await piece.evaluate((element) => {
    const matrix = element.getScreenCTM();
    return [new DOMPoint(8, 30), new DOMPoint(15, 40)].map((p) => { const q = p.matrixTransform(matrix); return { x: q.x, y: q.y }; });
  });
  for (const point of linePoints) await page.mouse.click(point.x, point.y);
  await page.waitForTimeout(1800);
  const saved = await page.evaluate(() => Object.entries(localStorage).find(([key]) => key.includes("design")));
  if (!saved || JSON.parse(saved[1]).internalLines?.length !== 1) throw Error(`Internal line did not autosave: ${locale}`);
  await page.screenshot({ path: `shots/clo-step1/${locale}-internal.png` });
  await page.reload();
  await toolbar.waitFor();
  await page.keyboard.press("s");
  const edge = page.locator('svg g[data-ui="true"] polyline').first();
  await edge.evaluate((element) => element.dispatchEvent(new MouseEvent("click", { bubbles: true })));
  await page.screenshot({ path: `shots/clo-step1/${locale}-sewing.png` });
  await page.keyboard.press("Escape");
  if (await toolbar.getByRole("button").first().getAttribute("aria-pressed") !== "true") throw Error("Escape did not select");
  await page.keyboard.press("i");
  const restored = await page.locator('g[data-piece="front"]').evaluate((element) => {
    const p = new DOMPoint(11.5, 35).matrixTransform(element.getScreenCTM()); return { x: p.x, y: p.y };
  });
  await page.mouse.click(restored.x, restored.y);
  await page.waitForTimeout(1800);
  const count = await page.evaluate(() => JSON.parse(Object.entries(localStorage).find(([key]) => key.includes("design"))[1]).internalLines.length);
  if (count !== 0) throw Error("Line removal did not persist");
  if (errors.length) throw Error(errors.join("\n"));
  process.stdout.write(`${locale}: line creation, restore, removal, seams and Escape passed\n`);
  await context.close();
}
await browser.close();
