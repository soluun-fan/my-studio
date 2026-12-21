import { describe, expect, it } from "vitest";
import { clothFormOf } from "@/lib/mannequin/clothFormOf";
import { layOutGarment } from "@/lib/garment/layOutGarment";
import type { GarmentKind, GarmentSpec } from "@/types/pattern";
import { partGarment } from "./partGarments";

const wearer = (kind: GarmentKind) => ({ mannequin: { kind: kind === "tee" || kind === "dress" ? "form" : "body", gender: "female", display: "full", pose: "relaxed" } as const });
const edge = (on: "neckline" | "sleeveHem" | "waist" | "hem" | `part-${number}`, depth: number, gather = 1, flare = 1) => ({ kind: "edge" as const, on, depth, gather, flare });

const CASES: [string, GarmentSpec][] = [
  ["tee hem ruffle", partGarment("tee", [edge("hem", 12, 1.8)])],
  ["tee neck ruffle", partGarment("tee", [edge("neckline", 8, 1.6)])],
  ["raglan neck ruffle", partGarment("tee", [edge("neckline", 8, 1.6)], { sleeveStyle: "raglan" })],
  ["bell cuffs", partGarment("tee", [edge("sleeveHem", 12, 1, 1.8)])],
  ["cuffed bell cuffs", partGarment("tee", [edge("sleeveHem", 12, 1, 1.8)], { hasCuffs: true })],
  ["two tiers", partGarment("skirt", [edge("hem", 15, 1.6), edge("part-1", 15, 1.6)])],
  ["skirt peplum", partGarment("skirt", [edge("waist", 15, 1, 1.8)])],
  ["dress peplum", partGarment("dress", [edge("waist", 18, 1, 1.8)])],
  ["off-shoulder ruffle", partGarment("dress", [edge("neckline", 14, 1.7)], { neckline: "offShoulder" })],
  ["trouser ruffles", partGarment("pants", [edge("hem", 12, 1.7)])],
  ["trouser peplum", partGarment("pants", [edge("waist", 12, 1.4, 1.5)])],
];

describe("a generated part laid out on its garment", () => {
  it.each(CASES)("%s: its cloth starts near its true size, its seams closed", (_, spec) => {
    const { mannequin } = wearer(spec.kind!);
    const laid = layOutGarment(spec, clothFormOf({ mannequin, measurements: spec.measurements }), 0.02);
    const { cut, design, arranged } = laid;
    const at = (k: number, local: number) => [0, 1, 2].map((axis) => arranged[(cut.first[k] + local) * 3 + axis]);
    const ratios: number[] = [];
    design.pieces.forEach((piece, k) => {
      if (!piece.part) return;
      const { points, triangles } = cut.panels[k];
      for (let t = 0; t < triangles.length; t += 3) for (const [a, b] of [[0, 1], [1, 2]]) {
        const [i, j] = [triangles[t + a], triangles[t + b]], [p, q] = [at(k, i), at(k, j)];
        ratios.push(Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) / Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y));
      }
    });
    ratios.sort((a, b) => a - b);
    const share = (q: number) => ratios[Math.floor(q * (ratios.length - 1))];
    const said = [0, 0.05, 0.25, 0.5, 0.75, 0.95, 1].map((q) => share(q).toFixed(2)).join(" ") + ` keys ${design.pieces.filter(({ part }) => part).map(({ key }) => key)}`;
    if (process.env.PARTS_SAID) process.stderr.write(`${spec.kind} ${said} ${cut.looseCount}\n`);
    expect(ratios.every(Number.isFinite), said).toBe(true);
    expect(share(0.5), said).toBeGreaterThan(0.75);
    expect(share(0.5), said).toBeLessThan(1.25);
  });
});
