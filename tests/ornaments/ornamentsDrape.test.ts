import { describe, expect, it } from "vitest";
import { settleGarment } from "@/lib/garment/settleGarment";
import type { FabricId } from "@/types/fabric";
import type { MannequinSettings } from "@/types/garment3d";
import { garmentCrossings } from "../garment/garmentCrossings";
import { drapedWithParts } from "../parts/drapedWithParts";
import { ornamentGarment, type DrawnPart } from "./ornamentGarment";

// As the deel drape tests: the woman's dress form (D-73).
const FORM: MannequinSettings = { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" };
const ALL_EDGES: DrawnPart[] = (["opening", "collarEdge", "sleeveHem", "hem"] as const).map((on) => ({ kind: "binding", on, width: 1 }));
const KNOTS: DrawnPart = { kind: "knots", on: "opening", count: 5 };

const CASES: [string, DrawnPart[], FabricId][] = [
  ["bound all round with knot buttons, in wool", [...ALL_EDGES, KNOTS], "wool"],
  ["bound all round with knot buttons, in linen", [...ALL_EDGES, KNOTS], "linen"],
  ["bound all round with knot buttons, in jersey", [...ALL_EDGES, KNOTS], "jersey"],
  ["a wide hem binding, in wool", [{ kind: "binding", on: "hem", width: 3 }], "wool"],
];

describe("ornaments on a deel draped", () => {
  it.each(CASES)("%s: no cloth through cloth", (_, parts, fabric) => {
    const spec = ornamentGarment("deel", parts);
    const { mesh, positions } = settleGarment({ spec, fabric, mannequin: FORM });
    expect(Array.from(positions).every(Number.isFinite)).toBe(true);
    expect(garmentCrossings(positions, mesh.triangles)).toBe(0);
  }, 900_000);
});

const PATCHES: [string, DrawnPart][] = [
  ["a bow at a tee's neckline", { kind: "patch", on: "front", at: { x: 0.5, y: 0.2 }, width: 11, depth: 8, look: "bow" }],
  ["a ribbon tie on a tee's front", { kind: "patch", on: "front", at: { x: 0.5, y: 0.2 }, width: 6, depth: 12, look: "ribbonTie" }],
  ["a round appliqué on a tee's back", { kind: "patch", on: "back", at: { x: 0.5, y: 0.45 }, width: 8, depth: 8, look: "circle" }],
  ["a diamond appliqué on a tee's front", { kind: "patch", on: "front", at: { x: 0.35, y: 0.6 }, width: 8, depth: 9, look: "diamond" }],
];

describe("bows and appliqués draped, as the parts tests drape a patch", () => {
  it.each(PATCHES)("%s: no cloth through cloth", (_, part) => {
    const { crossings, crossed, isFinite, stretch } = drapedWithParts(ornamentGarment("tee", [part]), "jersey");
    expect(isFinite).toBe(true);
    expect(crossings, JSON.stringify(crossed)).toBe(0);
    expect(stretch).toBeLessThan(1.3);
  }, 900_000);
});
