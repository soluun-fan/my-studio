// Offline belt / edging / knot-button eval (opt-in): runs the browser's belt and edging colour finders on pose + clothes-mask probes
// (scripts/evals/photoProbe.mjs) and scores them, with the photo reader's answers when given, against hand labels.
// TRIM_PROBE_DIR=<probes> TRIM_LABELS=<trim-labels.txt> TRIM_LIST=<list.txt> [TRIM_READ_DIR=<readings>] npx vitest run tests/photoEval/trimEval
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { maskBeltColour } from "@/lib/photo/maskBeltColour";
import { maskTrimColour } from "@/lib/photo/maskTrimColour";
import type { PhotoPose } from "@/types/photo";

const probes = process.env.TRIM_PROBE_DIR, labels = process.env.TRIM_LABELS, list = process.env.TRIM_LIST, reads = process.env.TRIM_READ_DIR;
const INDEX = { shoulderL: 11, shoulderR: 12, elbowL: 13, elbowR: 14, wristL: 15, wristR: 16, hipL: 23, hipR: 24, kneeL: 25, kneeR: 26, ankleL: 27, ankleR: 28 };
type Probe = { scale: number; maskWidth: number; maskHeight: number; mask: number[]; pixels: number[]; landmarks: { x: number; y: number; visibility: number }[] };
type Field = { value: string };
type Reading = { garment: string; details: string[]; beltWidth: Field; trimColour?: Field; knotButtons?: Field };

const tally = () => ({ right: 0, of: 0 });
const add = (score: { right: number; of: number }, isRight: boolean) => { score.of++; if (isRight) score.right++; };

describe.runIf(probes && labels && list)("trim probes", () => {
  it("scores belt colour, edging and knot buttons", () => {
    const files = readFileSync(list!, "utf8").split("\n");
    const score = { beltSeen: tally(), beltWidth: tally(), beltColour: tally(), edgingPixels: tally(), edgingReader: tally(), edgingBoth: tally(), buttons: tally(), buttonsSeen: tally() };
    const rows: string[] = [];
    for (const line of readFileSync(labels!, "utf8").split("\n")) {
      if (!/^\d/.test(line)) continue;
      const [n, garment, belt, beltWidth, colour, edging, buttons] = line.split(/\s+/);
      if (garment === "multi") continue;
      const file = files[Number(n) - 1], name = file.replace(/\.\w+$/, "");
      const probeFile = path.join(probes!, `${name}.json`);
      if (!existsSync(probeFile)) { rows.push(`${n} no probe`); continue; }
      const probe: Probe = JSON.parse(readFileSync(probeFile, "utf8"));
      if (probe.landmarks.length < 33) { rows.push(`${n} no pose`); continue; }
      const { scale, maskWidth: width, maskHeight: height } = probe;
      const mask = { isClothes: Uint8Array.from(probe.mask, (c) => (c === 4 ? 1 : 0)), width, height };
      const pixels = { data: Uint8ClampedArray.from(probe.pixels), width, height };
      const pose = Object.fromEntries(Object.entries(INDEX).map(([key, at]) => [key, { ...probe.landmarks[at], x: probe.landmarks[at].x * scale, y: probe.landmarks[at].y * scale }])) as PhotoPose;
      const beltHex = maskBeltColour(pixels, mask, pose), trimHex = maskTrimColour(pixels, mask, pose);
      const readFile = reads && path.join(reads, `${file}.json`);
      const text = readFile && existsSync(readFile) ? readFileSync(readFile, "utf8") : "";
      const reading: Reading | null = text.includes('"reading"') ? JSON.parse(text).reading : null;
      const isDeel = garment === "deel";
      if (belt === "yes") add(score.beltColour, colour.startsWith("same") ? beltHex === null : beltHex !== null);
      add(score.edgingPixels, (trimHex !== null) === (edging === "yes"));
      if (reading) {
        const hasBelt = reading.details.includes("belt");
        add(score.beltSeen, hasBelt === (belt === "yes"));
        if (belt === "yes" && hasBelt) add(score.beltWidth, reading.beltWidth.value === beltWidth);
        if (reading.trimColour) {
          add(score.edgingReader, (reading.trimColour.value === "contrast") === (edging === "yes"));
          add(score.edgingBoth, (reading.trimColour.value === "contrast" && trimHex !== null) === (edging === "yes"));
        }
        if (isDeel && reading.knotButtons) add(score.buttons, reading.knotButtons.value === buttons);
        if (isDeel) add(score.buttonsSeen, (reading.knotButtons ? reading.knotButtons.value !== "none" : reading.details.includes("buttons")) === (buttons !== "none"));
      }
      rows.push(`${n} ${garment} belt=${belt}/${beltWidth}/${colour} → ${beltHex ?? "-"} ${reading ? `${reading.details.includes("belt") ? "belt" : "-"}/${reading.beltWidth.value}` : ""} | edging=${edging} → px ${trimHex ?? "-"} ai ${reading?.trimColour?.value ?? "?"} | knots=${buttons} → ${reading?.knotButtons?.value ?? (reading?.details.includes("buttons") ? "buttons" : "?")}`);
    }
    process.stdout.write(`${rows.join("\n")}\n${JSON.stringify(score)}\n`);
    expect(rows.length).toBeGreaterThan(0);
  });
});
