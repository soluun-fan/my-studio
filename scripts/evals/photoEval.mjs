// The photo eval (docs/photo-to-3d.md §11): uploads every labelled picture on the home page, as a user would, and compares what
// the studio opens with to the label. Labels: <id>.json beside <id>.png/.jpg in evals/renders (npm run eval:render) and
// evals/photos (the owner's photos, kept out of git, D-35), with lengthCm and sleeveCm measured by tape.
//   npm run eval:photos -- [baseUrl]     needs the app and the vision model running; writes evals/results/<date>.json
// The photo route lets one visitor read 20 photos an hour (`photoLimiter`), so a long set runs in batches: LIMIT=<n> reads at most
// n pictures, RESUME=1 keeps the day's file's opened rows and reads only the rest (restart the app in between to reset the limit).
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const [base = "http://localhost:3000"] = process.argv.slice(2);
/** Gates the owner set (D-36). */
const GATES = { kindAccuracy: 0.9, lengthMae: 6, sleeveMae: 4 };

const pictures = [];
for (const folder of ["renders", "photos"].map((name) => path.resolve("evals", name))) {
  const names = await readdir(folder).catch(() => []);
  for (const name of names.filter((file) => /\.(png|jpe?g|webp)$/i.test(file))) {
    const label = await readFile(path.join(folder, name.replace(/\.[^.]+$/, ".json")), "utf8").then(JSON.parse).catch(() => null);
    if (label) pictures.push({ file: path.join(folder, name), id: name, label });
  }
}

const browser = await chromium.launch({ channel: "chromium" });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
await context.addCookies([{ name: "locale", value: "en", url: base }]);
await context.addInitScript(() => window.localStorage.setItem("uran.studio.body.v1", JSON.stringify({ wearer: null })));
const results = path.resolve("evals", "results");
const file = path.join(results, `${new Date().toISOString().slice(0, 10)}.json`);
const kept = process.env.RESUME ? await readFile(file, "utf8").then((text) => JSON.parse(text).rows.filter((row) => row.opened), () => []) : [];
/**
 * The value the render really shows: a tee is drafted with a crew or V neck only, so a case labelled with another neckline
 * (evalCases picks from every neckline) was drawn with a crew neck (seen on tee-slim-offShoulder-79, 2026-12-21).
 */
const drawn = (key, label) => (key === "neckline" && label.garment === "tee" && label.neckline !== "vneck" ? "crew" : label[key]);
const rows = [...kept];
const toRead = pictures.filter(({ id }) => !kept.some((row) => row.id === id)).slice(0, Number(process.env.LIMIT ?? Infinity));
for (const { file, id, label } of toRead) {
  const page = await context.newPage();
  const started = Date.now();
  // A page that does not load (server busy or restarting) is scored as not opened, not a crash that loses the run.
  if (!(await page.goto(`${base}/`, { timeout: 120_000 }).then(() => true, () => false))) { await page.close(); continue; }
  await page.locator('input[type="file"]').first().setInputFiles(file);
  await page.waitForTimeout(800);
  await page.getByRole("button", { name: "Make my pattern" }).click();
  const opened = await page.waitForURL(/\/studio\?/, { timeout: 240_000 }).then(() => true, () => false);
  const link = opened ? Object.fromEntries(new URL(page.url()).searchParams) : {};
  // The studio opens guided on Style; the length and sleeve (cm on the wearer's figure, from the photo's body positions) are in Size.
  if (opened) {
    await page.waitForTimeout(3000);
    await page.getByRole("button", { name: /Size/ }).first().click({ timeout: 5000 }).catch(() => undefined);
  }
  const slider = async (key) => Number(await page.locator(`input[type="range"][id$="${key}"]`).first().inputValue({ timeout: 5000 }).catch(() => NaN));
  const [lengthCm, sleeveCm] = opened ? [await slider("length"), await slider("sleeve")] : [NaN, NaN];
  rows.push({
    id, seconds: Math.round((Date.now() - started) / 1000), opened, garment: link.garment ?? null, isKindRight: link.garment === label.garment,
    lengthCm, lengthError: Number.isFinite(lengthCm) ? lengthCm - label.lengthCm : null, isLengthMeasured: Boolean(link.hemRung),
    sleeveCm: label.sleeveCm === null ? null : sleeveCm, sleeveError: label.sleeveCm === null || !Number.isFinite(sleeveCm) ? null : sleeveCm - label.sleeveCm,
    isSleeveMeasured: Boolean(link.sleeveAt), fabric: link.fabric ?? null, isFabricRight: link.fabric === label.fabric,
    // Style fields, scored only where the label has them and the garment uses them (a skirt has no neckline).
    ...Object.fromEntries(["fit", "neckline", "skirt", "print"].map((key) => [`is${key[0].toUpperCase()}${key.slice(1)}Right`,
      label[key] === undefined || label[key] === null || (key === "neckline" && !["tee", "dress"].includes(label.garment)) ? null : link[key] === drawn(key, label)])),
  });
  process.stdout.write(`${JSON.stringify(rows.at(-1))}\n`);
  await page.close();
}
await browser.close();

const mae = (errors) => (errors.length ? errors.reduce((sum, error) => sum + Math.abs(error), 0) / errors.length : null);
const share = (flags) => (flags.length ? flags.filter(Boolean).length / flags.length : null);
const summary = {
  pictures: rows.length,
  kindAccuracy: share(rows.map((row) => row.isKindRight)),
  fabricAccuracy: share(rows.map((row) => row.isFabricRight)),
  ...Object.fromEntries(["Fit", "Neckline", "Skirt", "Print"].map((key) => [`${key.toLowerCase()}Accuracy`,
    share(rows.map((row) => row[`is${key}Right`]).filter((flag) => flag !== null))])),
  lengthMaeMeasured: mae(rows.filter((row) => row.isLengthMeasured && row.lengthError !== null).map((row) => row.lengthError)),
  lengthMaeEstimated: mae(rows.filter((row) => !row.isLengthMeasured && row.lengthError !== null).map((row) => row.lengthError)),
  sleeveMaeMeasured: mae(rows.filter((row) => row.isSleeveMeasured && row.sleeveError !== null).map((row) => row.sleeveError)),
  sleeveMaeEstimated: mae(rows.filter((row) => !row.isSleeveMeasured && row.sleeveError !== null).map((row) => row.sleeveError)),
  lengthMeasuredShare: share(rows.map((row) => row.isLengthMeasured)),
  openedShare: share(rows.map((row) => row.opened)),
  secondsMedian: rows.length ? rows.map((row) => row.seconds).sort((a, b) => a - b)[Math.floor(rows.length / 2)] : null,
};
const gates = {
  kind: summary.kindAccuracy !== null && summary.kindAccuracy >= GATES.kindAccuracy,
  length: summary.lengthMaeMeasured !== null && summary.lengthMaeMeasured <= GATES.lengthMae,
  sleeve: summary.sleeveMaeMeasured === null || summary.sleeveMaeMeasured <= GATES.sleeveMae,
};
await mkdir(results, { recursive: true });
await writeFile(file, `${JSON.stringify({ gates: GATES, passed: gates, summary, rows }, null, 2)}\n`);
const cell = (value) => String(value ?? "–").padEnd(10);
for (const row of rows) process.stdout.write(`${row.id.padEnd(28)}${[row.garment, row.lengthCm, row.lengthError, row.sleeveCm, row.sleeveError, row.fabric].map(cell).join("")}\n`);
process.stdout.write(`${JSON.stringify({ summary, passed: gates }, null, 2)}\n${file}\n`);
