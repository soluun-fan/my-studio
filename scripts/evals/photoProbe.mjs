// Pose (photo pixels) and the clothes mask at the 480-px sample size `scanPhoto` uses, saved per picture with its sampled pixels, for
// the offline photo eval (tests/photoEval/probeEval.test.ts).   node scripts/evals/photoProbe.mjs <outDir> <picture...>
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
const root = process.cwd();
const require = createRequire(path.join(root, "package.json"));
const { chromium } = require("playwright");
const [outDir, ...images] = process.argv.slice(2);
const vision = path.join(root, "node_modules/@mediapipe/tasks-vision");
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
  if (url.pathname.startsWith("/img/")) return route.fulfill({ contentType: /\.jpe?g$/i.test(url.pathname) ? "image/jpeg" : "image/png", body: await readFile(decodeURIComponent(url.pathname.slice(5))) });
  return route.abort();
});
await page.goto("http://probe.local/");
for (const image of images) {
  const result = await page.evaluate(async (src) => {
    const { FilesetResolver, PoseLandmarker, ImageSegmenter } = await import("http://probe.local/v/vision_bundle.mjs");
    const files = await FilesetResolver.forVisionTasks("http://probe.local/v/wasm");
    window.pose ??= await PoseLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task", delegate: "CPU" }, runningMode: "IMAGE", numPoses: 1 });
    window.seg ??= await ImageSegmenter.createFromOptions(files, { baseOptions: { modelAssetPath: "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/1/selfie_multiclass_256x256.tflite", delegate: "CPU" }, runningMode: "IMAGE", outputCategoryMask: true, outputConfidenceMasks: false });
    const bitmap = await createImageBitmap(await (await fetch(src)).blob());
    const { width, height } = bitmap;
    const lm = window.pose.detect(bitmap).landmarks[0] ?? [];
    const scale = Math.min(1, 480 / Math.max(width, height));
    const w = Math.max(1, Math.round(width * scale)), h = Math.max(1, Math.round(height * scale));
    const ctx = new OffscreenCanvas(w, h).getContext("2d");
    ctx.drawImage(bitmap, 0, 0, w, h);
    const pixels = ctx.getImageData(0, 0, w, h);
    const out = window.seg.segment(pixels);
    const mask = Array.from(out.categoryMask.getAsUint8Array());
    out.close();
    return { width, height, scale, maskWidth: w, maskHeight: h, mask, pixels: Array.from(pixels.data), landmarks: lm.map((p) => ({ x: p.x * width, y: p.y * height, visibility: p.visibility ?? 0 })) };
  }, `http://probe.local/img/${encodeURIComponent(path.resolve(image))}`);
  const name = path.basename(image).replace(/\.\w+$/, "");
  await writeFile(path.join(outDir, `${name}.json`), JSON.stringify(result));
  process.stdout.write(`${name} lm=${result.landmarks.length}\n`);
}
await browser.close();
