// E3 calibration probe (photo-accuracy-plan E3): run MediaPipe pose + selfie_multiclass segmenter on images, save landmarks + category mask as JSON.
//   node scripts/evals/maskProbe.mjs <outDir> <img...>   (then PROBE_DIR=<outDir> npx vitest run tests/photo/maskProbe.test.ts)
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(path.resolve("package.json"));
const { chromium } = require("playwright");

const [outDir, ...images] = process.argv.slice(2);
const vision = path.resolve("node_modules/@mediapipe/tasks-vision");
const browser = await chromium.launch({ channel: "chromium" });
const page = await browser.newPage();
await page.route("http://probe.local/**", async (route) => {
  const url = new URL(route.request().url());
  if (url.pathname === "/") return route.fulfill({ contentType: "text/html", body: "<html><body></body></html>" });
  if (url.pathname.startsWith("/v/")) {
    const file = path.join(vision, url.pathname.slice(3));
    const type = file.endsWith(".mjs") || file.endsWith(".js") ? "text/javascript" : file.endsWith(".wasm") ? "application/wasm" : "application/octet-stream";
    return route.fulfill({ contentType: type, body: await readFile(file) });
  }
  if (url.pathname.startsWith("/img/")) return route.fulfill({ contentType: url.pathname.endsWith(".jpg") ? "image/jpeg" : "image/png", body: await readFile(decodeURIComponent(url.pathname.slice(5))) });
  return route.abort();
});
await page.goto("http://probe.local/");
page.on("console", (m) => process.stderr.write(`[page] ${m.text()}\n`));
for (const image of images) {
  const result = await page.evaluate(async (src) => {
    const { FilesetResolver, PoseLandmarker, ImageSegmenter } = await import("http://probe.local/v/vision_bundle.mjs");
    const files = await FilesetResolver.forVisionTasks("http://probe.local/v/wasm");
    window.pose ??= await PoseLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task", delegate: "CPU" }, runningMode: "IMAGE", numPoses: 1 });
    window.seg ??= await ImageSegmenter.createFromOptions(files, { baseOptions: { modelAssetPath: "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/1/selfie_multiclass_256x256.tflite", delegate: "CPU" }, runningMode: "IMAGE", outputCategoryMask: true, outputConfidenceMasks: false });
    const blob = await (await fetch(src)).blob();
    const bitmap = await createImageBitmap(blob);
    const { width, height } = bitmap;
    const lm = window.pose.detect(bitmap).landmarks[0] ?? [];
    const out = window.seg.segment(bitmap);
    const mask = out.categoryMask;
    const data = Array.from(mask.getAsUint8Array());
    const res = { width, height, labels: window.seg.getLabels(), maskWidth: mask.width, maskHeight: mask.height, mask: data, landmarks: lm.map((p) => ({ x: p.x * width, y: p.y * height, visibility: p.visibility ?? 0 })) };
    const canvas = new OffscreenCanvas(width * 2, height);
    const ctx = canvas.getContext("2d");
    ctx.drawImage(bitmap, 0, 0);
    ctx.drawImage(bitmap, width, 0);
    const img = ctx.getImageData(width, 0, width, height);
    const colours = [null, [255, 200, 0], [255, 0, 0], [255, 120, 120], [0, 200, 255], [0, 255, 0]];
    for (let k = 0; k < data.length; k++) { const c = colours[data[k]]; if (!c) continue; for (let j = 0; j < 3; j++) img.data[k * 4 + j] = img.data[k * 4 + j] * 0.3 + c[j] * 0.7; }
    ctx.putImageData(img, width, 0);
    for (const p of lm) { ctx.fillStyle = "#f0f"; ctx.fillRect(p.x * width + width - 3, p.y * height - 3, 6, 6); }
    const png = await canvas.convertToBlob({ type: "image/png" });
    res.overlay = await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(png); });
    out.close();
    bitmap.close();
    return res;
  }, `http://probe.local/img/${encodeURIComponent(path.resolve(image))}`);
  const name = path.basename(image).replace(/\.\w+$/, "");
  await writeFile(path.join(outDir, `${name}.overlay.png`), Buffer.from(result.overlay.split(",")[1], "base64"));
  delete result.overlay;
  await writeFile(path.join(outDir, `${name}.json`), JSON.stringify(result));
  const counts = {};
  for (const v of result.mask) counts[v] = (counts[v] ?? 0) + 1;
  process.stdout.write(`${name} ${result.width}x${result.height} mask ${result.maskWidth}x${result.maskHeight} labels=${result.labels.join(",")} counts=${JSON.stringify(counts)} lm=${result.landmarks.length}\n`);
}
await browser.close();
