import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { drapeOutfit } from "@/lib/garment/drapeOutfit";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { withBelt } from "@/lib/trims/withBelt";
import type { DrapeRequest } from "@/types/drape";
import type { GarmentSpec } from "@/types/pattern";
import { outfitLayersOf } from "./outfitLayersOf";

// The common sets worn in layers (D-65), on a whole woman's body as the studio's outfit: each garment finite, through neither itself
// nor the cloth under it, unless listed as known (a cloth-contact fault, for the engine). Heavy: run through scripts/heavy.sh.
const BODY = { kind: "body", gender: "female", display: "full", pose: "relaxed" } as const;
const tee = DEFAULT_SPEC, dress = applyGarmentKind(tee, "dress"), skirt = applyGarmentKind(tee, "skirt"), pants = applyGarmentKind(tee, "pants");
const belted = (spec: GarmentSpec) => {
  const added = withBelt(spec, "leather", { x: 200, y: 10 }, "Belt")!;
  return { spec: added.spec, pieceContacts: { [added.piece]: added.contact }, ...(added.fabric ? { pieceFabrics: { [added.piece]: added.fabric } } : {}) };
};

const SETS: [string, DrapeRequest][] = [
  ["tee over a skirt", { spec: tee, fabric: "jersey", mannequin: BODY, outfit: [{ spec: skirt, fabric: "wool" }] }],
  ["tee over trousers", { spec: tee, fabric: "jersey", mannequin: BODY, outfit: [{ spec: pants, fabric: "denim" }] }],
  ["a belt over a tee over trousers", { ...belted(tee), fabric: "jersey", mannequin: BODY, outfit: [{ spec: pants, fabric: "denim" }] }],
  ["tee under a dress", { spec: tee, fabric: "jersey", mannequin: BODY, outfit: [{ spec: dress, fabric: "poplin", isOver: true }] }],
];
/** Layer (innermost first) → why it still crosses. Take a set off once it is clean. */
const KNOWN: Record<string, Record<number, string>> = {
  "tee under a dress": { 1: "the poplin dress folds through itself round the underarm (124–127 cm) over the tee's sleeves; alone it is clean" },
};

describe("layer sets (D-65)", () => {
  it.each(SETS)("%s: every layer finite, not through itself or the cloth under it", (name, request) => {
    const layers = outfitLayersOf(request);
    layers.forEach((layer, k) => {
      expect(layer.isFinite, `${name}, layer ${k}`).toBe(true);
      const known = KNOWN[name]?.[k];
      if (known) expect(layer.own + layer.through, `${name}, layer ${k} no longer crosses: take it off KNOWN`).toBeGreaterThan(0);
      else expect([layer.own, layer.through], `${name}, layer ${k}`).toEqual([0, 0]);
    });
  }, 1800000);

  it("drapes a garment worn over the edited one after it, and gives the layers back in the request's order", () => {
    const request: DrapeRequest = { spec: tee, fabric: "jersey", mannequin: BODY, quality: "fast", outfit: [{ spec: pants, fabric: "denim" }, { spec: dress, fabric: "poplin", isOver: true }] };
    const { parts, outfit } = drapeOutfit(request);
    expect(outfit).toHaveLength(2);
    const ids = (pieces: { pieceId: string }[]) => pieces.map((part) => part.pieceId);
    expect(ids(parts)).toContain("sleeve");
    expect(ids(outfit![0])).not.toEqual(ids(outfit![1]));
    // The dress over the tee reaches below the trousers' waist: its lowest point is far under the tee's.
    const lowest = (pieces: { position: number[] }[]) => Math.min(...pieces.flatMap((part) => part.position.filter((_, v) => v % 3 === 1)));
    expect(lowest(outfit![1])).toBeLessThan(lowest(parts) - 0.1);
  }, 1800000);
});
