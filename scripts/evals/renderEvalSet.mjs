// Renders of the studio's own garments on the woman's body, each with the lengths it was drafted at, for the photo eval
// (docs/photo-to-3d.md §7.4, D-35). The whole figure is kept in frame, as in a photo of someone wearing the garment.
// The body wears the Avatar tab's "Natural" look (skin and hair): on the white shop figure a segmenter cannot tell skin from cloth.
//   npm run eval:render -- [baseUrl]     COUNT=<n> cases (default 120); ONLY=<k,k> renders only those; LOOK=<shop|natural|…>;     needs the app running; writes evals/renders/<id>.png + <id>.json (not in git)
import { access, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";
import { evalCases } from "./evalCases.mjs";

const [base = "http://localhost:3000"] = process.argv.slice(2);
/** Each case is a studio link (`evalCases`: a seeded spread over every option); `sleeve` only for garments that have one. */
const CASES = evalCases();
/** Mouse-wheel steps that move the camera back to its farthest (the viewer stops at 5.5 m), and the longest a drape may take. */
const ZOOM_OUT = 30;
const LONGEST_DRAPE = 240_000;
/** The body's look, by its English label in the Style tab (the look is not saved, so it is picked on every page). */
const LOOK = process.env.LOOK ?? "natural";
const LOOK_LABELS = { gloss: "Gloss black", sculpted: "Sculpted white", shop: "Shop mannequin", chrome: "Chrome", natural: "Natural" };

const folder = path.resolve("evals", "renders");
await mkdir(folder, { recursive: true });
const browser = await chromium.launch({ channel: "chromium", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
const context = await browser.newContext({ viewport: { width: 1180, height: 960 } });
await context.addCookies([{ name: "locale", value: "en", url: base }]);
// Pro mode (the full workspace, where the avatar choices are), with no wearer saved so no first-visit dialog.
await context.addInitScript(() => {
  window.localStorage.setItem("uran.studio.body.v1", JSON.stringify({ wearer: null }));
  window.localStorage.setItem("uran.studio.step.v1", JSON.stringify({ step: "style", isGuided: false }));
});
const page = await context.newPage();

for (const { garment, fit, neckline, skirt, length, sleeve, fabric, print } of CASES.filter((_, k) => (!process.env.ONLY || process.env.ONLY.split(",").includes(String(k))) && k >= Number(process.env.FROM ?? 0))) {
  const id = `${garment}-${fit}-${neckline}${skirt ? `-${skirt}` : ""}-${length}${sleeve ? `-s${sleeve}` : ""}-${fabric}-${print}`;
  // A case already rendered (a crashed run being resumed) is kept; REDO=1 renders every case again.
  if (!process.env.REDO && (await access(path.join(folder, `${id}.png`)).then(() => true, () => false))) continue;
  // Every studio link carries a sleeve (a skirt's is ignored); one the studio cannot read restores the last saved design instead.
  const params = new URLSearchParams({ garment, fit, neckline, sleeve: String(sleeve ?? 22), length: String(length), fabric, print, ...(skirt ? { skirt } : {}) });
  await page.goto(`${base}/studio?${params}`);
  await page.getByRole("radio", { name: "3D", exact: true }).click();
  // The body's type, figure and look are in the Avatar tab.
  await page.getByRole("tab", { name: "Avatar", exact: true }).click();
  // A choice the studio locks for this garment keeps the one made for an earlier case on this page.
  for (const [select, value] of [["kind", "body"], ["gender", "female"], ["display", "full"]]) {
    await page.locator(`select[id$="-${select}"]`).selectOption(value, { timeout: 5000 }).catch(() => undefined);
  }
  await page.getByRole("radio", { name: LOOK_LABELS[LOOK], exact: true }).click({ timeout: 5000 });
  const stage = page.locator('section[aria-label="3D preview"]');
  await page.waitForTimeout(150);
  const isDraped = await page.locator('section[aria-label="3D preview"][aria-busy="false"]').waitFor({ timeout: LONGEST_DRAPE }).then(() => true, () => false);
  // A drape slower than LONGEST_DRAPE is noted (an option the engine finds hard) and skipped; the run goes on.
  if (!isDraped) { process.stdout.write(`${id} TIMEOUT, skipped\n`); continue; }
  // A drape that failed (cold server, busy pool) shows a bare body: try once more, and never save it as a labelled picture.
  const failed = page.getByText("Could not fit the garment");
  if (await failed.isVisible()) {
    await page.getByRole("button", { name: "Try again" }).click().catch(() => undefined);
    await page.waitForTimeout(150);
    await page.locator('section[aria-label="3D preview"][aria-busy="false"]').waitFor({ timeout: LONGEST_DRAPE }).catch(() => undefined);
    if (await failed.isVisible()) { process.stdout.write(`${id} FAILED, skipped\n`); continue; }
  }
  await stage.getByRole("button", { name: "Front", exact: true }).click();
  await page.waitForTimeout(1500);
  await stage.locator("canvas").hover();
  for (let step = 0; step < ZOOM_OUT; step++) {
    await page.mouse.wheel(0, 300);
    await page.waitForTimeout(40);
  }
  await page.waitForTimeout(1500);
  await stage.locator("canvas").screenshot({ path: path.join(folder, `${id}.png`) });
  const label = { garment, fit, neckline, skirt: skirt ?? null, isWorn: true, view: "front", fabric, print, lengthCm: length, sleeveCm: sleeve ?? null, wearer: "woman", look: LOOK, source: "render" };
  await writeFile(path.join(folder, `${id}.json`), `${JSON.stringify(label, null, 2)}\n`);
  process.stdout.write(`${id}\n`);
}
await browser.close();
