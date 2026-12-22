import { describe, expect, it } from "vitest";
import type { GarmentKind, GarmentSpec } from "@/types/pattern";
import type { MannequinSettings } from "@/types/garment3d";
import { drapedWithParts } from "./drapedWithParts";
import { partGarment } from "./partGarments";

const edge = (on: "neckline" | "sleeveHem" | "waist" | "hem" | `part-${number}`, depth: number, gather = 1, flare = 1) => ({ kind: "edge" as const, on, depth, gather, flare });
const BODY: MannequinSettings = { kind: "body", gender: "female", display: "full", pose: "relaxed" };
const wearerOf = (kind: GarmentKind = "tee") => (kind === "tee" || kind === "dress" ? undefined : BODY);

/** `above`: the piece the part hangs from or lies over; its middle hangs above the part's. `lies`: a neckline part this deep (m) lies out over the shoulders. */
const CASES: [string, GarmentSpec, { above?: string; lies?: number }][] = [
  ["a hem ruffle on a tee", partGarment("tee", [edge("hem", 12, 1.8)]), { above: "front" }],
  ["a two-tier skirt", partGarment("skirt", [edge("hem", 15, 1.6), edge("part-1", 15, 1.6)]), { above: "skirtFront" }],
  ["a waist flounce on a dress", partGarment("dress", [edge("waist", 18, 1, 1.8)]), { above: "front" }],
  ["a neckline ruffle on a tee", partGarment("tee", [edge("neckline", 8, 1.6)]), { lies: 0.08 }],
  ["bell cuffs on a tee", partGarment("tee", [edge("sleeveHem", 12, 1, 1.8)]), { above: "sleeve" }],
  ["a patch on a tee's front", partGarment("tee", [{ kind: "patch", on: "front", at: { x: 0.35, y: 0.6 }, width: 12, depth: 14 }]), {}],
];

describe("generated parts draped", () => {
  it.each(CASES)("%s: sewn on, hanging where it should, no cloth through cloth", (_, spec, { above, lies }) => {
    // A dress is woven. In jersey a waist-seamed dress, with a sash as with a part, has had one crossing at its armhole band (2026-12-21).
    const { crossings, crossed, heights, reach, stretch, isFinite } = drapedWithParts(spec, spec.kind === "dress" ? "poplin" : "jersey", wearerOf(spec.kind));
    expect(isFinite).toBe(true);
    expect(crossings, JSON.stringify(crossed)).toBe(0);
    expect(stretch).toBeLessThan(1.3);
    if (above) expect(heights("part-1").middle).toBeLessThan(heights(above).middle);
    // Rolled up on itself, it reached half its depth and stood level with the band's top.
    if (lies) {
      expect(reach("part-1") - reach("neckband")).toBeGreaterThan(lies * 0.65);
      expect(heights("part-1").high).toBeLessThan(heights("neckband").high - 0.005);
    }
    if (spec.addedParts!.length > 1) expect(heights("part-2").middle).toBeLessThan(heights("part-1").middle);
  }, 900_000);
  it("bell cuffs leave the tee itself hanging as it does without them", () => {
    // Stopped mid-spring, its front hem hung 1.6 cm higher, bunched at the hip.
    const front = (addedParts: Parameters<typeof partGarment>[1]) => drapedWithParts(partGarment("tee", addedParts)).heights("front").low;
    expect(Math.abs(front([edge("sleeveHem", 12, 1, 1.8)]) - front([]))).toBeLessThan(0.01);
  }, 900_000);
});
