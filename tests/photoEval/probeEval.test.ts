// Offline photo-length eval (opt-in): reads pose + clothes-mask probes of labelled pictures (scripts/evals/photoProbe.mjs) and runs
// the browser's mask measuring and the studio's cm conversion on them, without the app or an AI reader (the label gives the kind
// and style). PHOTO_PROBE_DIR=<probes> PHOTO_LABEL_DIR=<labels> npx vitest run tests/photoEval  → prints rows and a summary JSON.
import { readdirSync, readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { measuredSpec } from "@/app/(main)/studio/_features/measuredSpec";
import { readSpecParams } from "@/app/(main)/studio/_features/readSpecParams";
import { fitFromWidth } from "@/lib/photo/fitFromWidth";
import { photoMeasures } from "@/lib/photo/photoMeasures";
import { probeScan } from "./probeScan";
import type { PhotoPose } from "@/types/photo";

const probes = process.env.PHOTO_PROBE_DIR, labels = process.env.PHOTO_LABEL_DIR;
const INDEX = { shoulderL: 11, shoulderR: 12, elbowL: 13, elbowR: 14, wristL: 15, wristR: 16, hipL: 23, hipR: 24, kneeL: 25, kneeR: 26, ankleL: 27, ankleR: 28 };
type Probe = { width: number; height: number; scale: number; maskWidth: number; maskHeight: number; mask: number[]; pixels: number[]; landmarks: { x: number; y: number; visibility: number }[] };

describe.runIf(probes && labels)("photo probes", () => {
  it("measures every labelled probe", () => {
    const rows = [];
    for (const name of readdirSync(probes!).filter((file) => file.endsWith(".json"))) {
      const labelFile = path.join(labels!, name);
      if (!existsSync(labelFile)) continue;
      const label = JSON.parse(readFileSync(labelFile, "utf8"));
      const probe: Probe = JSON.parse(readFileSync(path.join(probes!, name), "utf8"));
      if (probe.landmarks.length < 33) { rows.push({ name, error: "no pose" }); continue; }
      const pose = Object.fromEntries(Object.entries(INDEX).map(([key, at]) => [key, probe.landmarks[at]])) as PhotoPose;
      const scan = probeScan(probe, pose, label.garment);
      const seen = photoMeasures(pose, scan.hemY, scan.sleeveAt, probe.height, scan.topY ?? null);
      const params = { garment: label.garment, fit: label.fit, neckline: label.neckline, sleeve: String(label.sleeveCm ?? 22), length: String(label.lengthCm), fabric: label.fabric, print: label.print, ...(label.skirt ? { skirt: label.skirt } : {}) };
      const spec = readSpecParams(params)!;
      const sleeveAt = label.garment === "dress" && !spec.style.dressSleeve ? null : seen.sleeveAt;
      const out = measuredSpec(spec, seen.hem, sleeveAt, seen.top ?? null);
      const lengthCm = seen.hem ? out.measurements.length : null, sleeveCm = sleeveAt === null || label.sleeveCm === null ? null : out.measurements.sleeve;
      rows.push({ name, kind: label.garment, quality: seen.quality, fitWidth: scan.fitWidth?.ratio ?? null, isFitRight: label.garment === "tee" || label.garment === "dress" ? fitFromWidth(label.garment, scan.fitWidth ?? null) === label.fit : null, lengthError: lengthCm === null ? null : lengthCm - label.lengthCm, sleeveError: sleeveCm === null ? null : sleeveCm - label.sleeveCm, label: label.lengthCm, sleeveLabel: label.sleeveCm, sleeveAt });
    }
    const mae = (values: (number | null)[]) => { const kept = values.filter((v): v is number => v !== null); return kept.length ? +(kept.reduce((s, v) => s + Math.abs(v), 0) / kept.length).toFixed(2) : null; };
    const median = (values: (number | null)[]) => { const kept = values.filter((v): v is number => v !== null).sort((a, b) => a - b); return kept.length ? kept[Math.floor(kept.length / 2)] : null; };
    const fits = rows.map((r) => r.isFitRight).filter((f) => f === true || f === false);
    const summary: Record<string, unknown> = { pictures: rows.length, fitAccuracy: fits.length ? +(fits.filter(Boolean).length / fits.length).toFixed(3) : null, lengthMae: mae(rows.map((r) => r.lengthError ?? null)), sleeveMae: mae(rows.map((r) => r.sleeveError ?? null)) };
    for (const kind of ["tee", "dress", "skirt", "pants"]) {
      const of = rows.filter((r) => r.kind === kind);
      summary[kind] = { n: of.length, lengthMae: mae(of.map((r) => r.lengthError ?? null)), lengthBias: median(of.map((r) => r.lengthError ?? null)), sleeveMae: mae(of.map((r) => r.sleeveError ?? null)), sleeveBias: median(of.map((r) => r.sleeveError ?? null)) };
    }
    process.stdout.write(`${rows.map((row) => JSON.stringify(row)).join("\n")}\nSUMMARY ${JSON.stringify(summary)}\n`);
    expect(rows.length).toBeGreaterThan(0);
  }, 600000);
});
