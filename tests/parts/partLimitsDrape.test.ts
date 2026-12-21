import { describe, expect, it } from "vitest";
import type { AddedPart } from "@/types/addedPart";
import type { MannequinSettings } from "@/types/garment3d";
import type { GarmentKind, GarmentSpec } from "@/types/pattern";
import { drapedWithParts } from "./drapedWithParts";
import { partGarment } from "./partGarments";

const BODY: MannequinSettings = { kind: "body", gender: "female", display: "full", pose: "relaxed" };
const edge = (on: Exclude<AddedPart["on"], "front" | "back">, depth: number, gather: number, flare: number) => ({ kind: "edge" as const, on, depth, gather, flare });
const on = (kind: GarmentKind) => (kind === "tee" || kind === "dress" ? undefined : BODY);

/** As far as the handles can be dragged (`ADDED_PART_LIMITS`): it must stay a garment, whatever it looks like. */
const LIMITS: [string, GarmentSpec][] = [
  ["the fullest hem ruffle", partGarment("tee", [edge("hem", 25, 3, 1)])],
  ["the widest and deepest flounce at a waist", partGarment("dress", [edge("waist", 60, 1, 3)])],
  ["everything at its most", partGarment("skirt", [edge("hem", 60, 3, 3)])],
  ["the shallowest ruffle", partGarment("tee", [edge("hem", 2, 2, 1)])],
  ["a deep cape collar", partGarment("tee", [edge("neckline", 40, 1, 3)])],
  ["the fullest sleeve ruffles", partGarment("tee", [edge("sleeveHem", 30, 3, 1)])],
  ["ruffles on both trouser legs", partGarment("pants", [edge("hem", 15, 2, 1)])],
];

describe("generated parts at their limits", () => {
  it.each(LIMITS)("%s: does not break the garment", (_, spec) => {
    const { crossings, stretch, isFinite } = drapedWithParts(spec, "jersey", on(spec.kind!));
    expect(isFinite).toBe(true);
    expect(stretch).toBeLessThan(1.5);
    expect(crossings).toBe(0);
  }, 1_800_000);
});
