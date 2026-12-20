import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { it } from "vitest";
import { garmentShape } from "@/lib/photo/garmentShape";
import { maskOfCategories } from "@/lib/photo/maskOfCategories";
import { maskHemY } from "@/lib/photo/maskHemY";
import { maskSleeveEnd } from "@/lib/photo/maskSleeveEnd";
import { photoRegions } from "@/lib/photo/photoRegions";
import type { PhotoPose } from "@/types/photo";

const DIR = process.env.PROBE_DIR ?? "";
const INDEX = { shoulderL: 11, shoulderR: 12, elbowL: 13, elbowR: 14, wristL: 15, wristR: 16, hipL: 23, hipR: 24, kneeL: 25, kneeR: 26, ankleL: 27, ankleR: 28 };
/** Prints what the mask reads on probed pictures (`scripts/evals/maskProbe.mjs`) into <PROBE_DIR>/shape.txt; skipped without it. */
it.skipIf(!DIR)("probe", () => {
  const lines: string[] = [];
  for (const file of readdirSync(DIR).filter((f) => f.endsWith(".json"))) {
    const probe = JSON.parse(readFileSync(`${DIR}/${file}`, "utf8"));
    if (!probe.landmarks.length) { lines.push(file + " no pose"); continue; }
    const pose = Object.fromEntries(Object.entries(INDEX).map(([n, k]) => [n, probe.landmarks[k]])) as PhotoPose;
    const mask = maskOfCategories(Uint8Array.from(probe.mask), probe.maskWidth, probe.maskHeight, probe.labels)!;
    const kind = file.startsWith("pants") ? "pants" : file.startsWith("skirt") ? "skirt" : file.startsWith("dress") ? "dress" : "tee";
    const hems = photoRegions(pose, kind, mask.width).columns.map((c) => maskHemY(mask, c));
    const hem = hems.every((h) => h !== null) ? hems.reduce((a, b) => a! + b!, 0)! / hems.length : null;
    const shape = garmentShape(mask, pose, hem);
    const r = (v: number | null) => (v === null ? "-" : v.toFixed(2));
    lines.push([file.padEnd(60), "hemY", hem?.toFixed(0), "sleeve", r(maskSleeveEnd(mask, pose)), Object.entries(shape).map(([k, v]) => `${k} ${r(v)}`).join("  ")].join(" "));
  }
  writeFileSync(`${DIR}/shape.txt`, lines.join("\n") + "\n");
});
