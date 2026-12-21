// Screenshots of the tee studio's whole matrix (fabrics × mannequins × views) for before/after comparison.
//   npm run shots -- <label> [baseUrl]     needs the app running; writes shots/<label>/ and one sheet per mannequin
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const [label = "latest", base = "http://localhost:3000"] = process.argv.slice(2);
const FABRICS = ["jersey", "poplin", "linen", "denim", "wool", "silk", "satin"];
const MANNEQUINS = [
  { name: "form", kind: "form", gender: "male", display: "shoulders" },
  { name: "torso", kind: "form", gender: "male", display: "torso" },
  { name: "body", kind: "body", gender: "female", display: "full" },
];
const VIEWS = ["Front", "Side", "Back"];
/** Time (ms) for the camera to glide to a view, and the longest a drape may take. */
const GLIDE = 1500;
const LONGEST_DRAPE = 90_000;
/** How long a ready garment takes to replace its stand-in on screen (it took up to 10 s; 15 s was always right). */
const SHOWN_MS = 15_000;

const folder = path.resolve("shots", label);
await mkdir(folder, { recursive: true });
const browser = await chromium.launch({ channel: "chromium", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
const context = await browser.newContext({ viewport: { width: 1180, height: 860 } });
await context.addCookies([{ name: "locale", value: "en", url: base }]);
// A browser that has already answered "who is it for", so the first-visit dialog does not cover the studio.
await context.addInitScript(() => window.localStorage.setItem("uran.studio.body.v1", JSON.stringify({ wearer: null })));
// Pro mode (the full workspace with its tabs): /studio opens in the guided steps since 2026-12-17, which have no tabs.
await context.addInitScript(() => window.localStorage.setItem("uran.studio.step.v1", JSON.stringify({ step: "style", isGuided: false })));
const page = await context.newPage();
await page.goto(`${base}/studio`);
await page.getByRole("radio", { name: "3D", exact: true }).click();
await page.getByRole("tab", { name: "Style", exact: true }).click();
const stage = page.locator('section[aria-label="3D preview"]');
await stage.locator("canvas").waitFor();

/** The stage says when the garment on screen is the one asked for. SETTLE_MS is for versions that do not say. */
const settled = async () => {
  await page.waitForTimeout(150);
  if (process.env.SETTLE_MS) return page.waitForTimeout(Number(process.env.SETTLE_MS));
  await page.locator('section[aria-label="3D preview"][aria-busy="false"]').waitFor({ timeout: LONGEST_DRAPE });
  // A garment draped ahead is "not busy" at once, but a white stand-in shows for a few seconds before it (seen 2026-12-21).
  await page.waitForTimeout(SHOWN_MS);
};

// The fabric: a Material select in the Style tab before the Property Editor's swatches (a "Material" radiogroup) replaced it.
const FABRIC_NAMES = { jersey: "Cotton jersey", poplin: "Cotton poplin", linen: "Linen", denim: "Denim", wool: "Wool", silk: "Silk", satin: "Polyester satin" };
const pickFabric = async (fabric) => {
  const select = page.getByRole("combobox", { name: "Material", exact: true });
  if ((await select.count()) > 0) return select.selectOption(fabric);
  await page.getByRole("radiogroup", { name: "Material" }).getByRole("radio", { name: FABRIC_NAMES[fabric], exact: true }).click();
};
// Pro mode starts the browser's live cloth; the shots judge the server's drape, which shows once it is stopped.
const stopLiveCloth = async () => {
  await page.waitForTimeout(300);
  const stop = page.getByRole("button", { name: /^Stop/ });
  if ((await stop.count()) > 0 && (await stop.first().isVisible())) await stop.first().click();
};

// The mannequin is picked in the Avatar tab where there is one (2026-12-14), in the Style tab before.
const avatarTab = page.getByRole("tab", { name: "Avatar", exact: true });
const hasAvatarTab = (await avatarTab.count()) > 0;
for (const { name, kind, gender, display } of MANNEQUINS) {
  if (hasAvatarTab) await avatarTab.click();
  await page.locator('select[id$="-kind"]').selectOption(kind);
  await page.locator('select[id$="-gender"]').selectOption(gender);
  await page.locator('select[id$="-display"]').selectOption(display);
  if (hasAvatarTab) await page.getByRole("tab", { name: "Style", exact: true }).click();
  const files = [];
  // The first fabric after a mannequin change kept the white stand-in past SHOWN_MS: start each mannequin on the last one.
  await pickFabric(FABRICS.at(-1));
  await stopLiveCloth();
  await settled();
  for (const fabric of FABRICS) {
    await pickFabric(fabric);
    await stopLiveCloth();
    await settled();
    for (const view of VIEWS) {
      await stage.getByRole("button", { name: view, exact: true }).click();
      await page.waitForTimeout(GLIDE);
      const file = `${name}-${fabric}-${view.toLowerCase()}.png`;
      await stage.screenshot({ path: path.join(folder, file) });
      files.push(file);
    }
  }
  const images = await Promise.all(files.map(async (file) => `<figure><img src="data:image/png;base64,${(await readFile(path.join(folder, file))).toString("base64")}"><figcaption>${file}</figcaption></figure>`));
  const sheet = await context.newPage();
  await sheet.setViewportSize({ width: 1890, height: 800 });
  await sheet.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(6,1fr);font:12px sans-serif}figure{margin:2px}img{width:100%}</style>${images.join("")}`);
  await sheet.screenshot({ path: path.join(folder, `sheet-${name}.png`), fullPage: true });
  await sheet.close();
}
await writeFile(path.join(folder, "taken.txt"), `${base}\n${new Date().toISOString()}\n`);
await browser.close();
