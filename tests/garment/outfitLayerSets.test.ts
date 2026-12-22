import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import type { DrapedPart, DrapeRequest } from "@/types/drape";
import type { GarmentSpec } from "@/types/pattern";
import { layerGaps } from "./layerGaps";
import { outfitLayersOf } from "./outfitLayersOf";

// Layering (D-65, owner 2026-12-23: "a jacket over a shirt, a shirt over a shirt, a skirt over trousers"): each set as the studio
// drapes it, the outer garment over the inner's finished cloth on one body. Every layer finite, through neither itself nor the
// cloth under it, and the outer one outside the inner all round the body. Heavy: run through scripts/heavy.sh.
const BODY = { kind: "body", gender: "female", display: "full", pose: "relaxed" } as const;
const tee = DEFAULT_SPEC;
const longSleeve: GarmentSpec = { ...tee, measurements: { ...tee.measurements, sleeve: 58 }, style: { ...tee.style, fit: "slim" } };
const jacket = applyGarmentKind(tee, "jacket"), skirt = applyGarmentKind(tee, "skirt"), pants = applyGarmentKind(tee, "pants");
const deel = applyGarmentKind(tee, "deel");

/** Each set: the edited (outer) garment's request, worn over the outfit's one garment. */
const SETS: [string, DrapeRequest][] = [
  ["a jacket over a tee", { spec: jacket, fabric: "denim", mannequin: BODY, outfit: [{ spec: tee, fabric: "jersey" }] }],
  ["a tee over a long-sleeved tee", { spec: tee, fabric: "jersey", mannequin: BODY, outfit: [{ spec: longSleeve, fabric: "jersey" }] }],
  ["a skirt over trousers", { spec: skirt, fabric: "wool", mannequin: BODY, outfit: [{ spec: pants, fabric: "denim" }] }],
  ["a deel over trousers", { spec: deel, fabric: "wool", mannequin: BODY, outfit: [{ spec: pants, fabric: "denim" }] }],
  ["a jacket worn over the edited tee", { spec: tee, fabric: "jersey", mannequin: BODY, outfit: [{ spec: jacket, fabric: "denim", isOver: true }] }],
];
/** Layer (innermost first) → why it still crosses. Take a set off once it is clean. */
const KNOWN: Record<string, Record<number, string>> = {};
/** The body's cloth without the sleeves (arms hang beside it at the heights compared). */
const trunk = (parts: DrapedPart[]) => parts.filter((part) => part.pieceId !== "sleeve" && part.pieceId !== "cuff").flatMap((part) => Array.from(part.position));
const heights = (points: number[]) => { const ys = points.filter((_, v) => v % 3 === 1); return [Math.min(...ys), Math.max(...ys)]; };

describe("layering sets (D-65)", () => {
  it.each(SETS)("%s: no cloth through cloth, the outer outside the inner all round", (name, request) => {
    const layers = outfitLayersOf(request);
    expect(layers).toHaveLength(2);
    layers.forEach((layer, k) => {
      expect(layer.isFinite, `${name}, layer ${k}`).toBe(true);
      const known = KNOWN[name]?.[k];
      if (known) expect(layer.own + layer.through, `${name}, layer ${k} no longer crosses: take it off KNOWN`).toBeGreaterThan(0);
      else expect([layer.own, layer.through], `${name}, layer ${k}`).toEqual([0, 0]);
    });
    const [inner, outer] = layers.map((layer) => trunk(layer.parts));
    const [innerLow, innerHigh] = heights(inner), [outerLow, outerHigh] = heights(outer);
    const [low, high] = [Math.max(innerLow, outerLow) + 0.05, Math.min(innerHigh, outerHigh) - 0.08];
    expect(high, `${name}: the layers overlap`).toBeGreaterThan(low);
    for (const share of [0.25, 0.5, 0.75]) {
      const y = low + (high - low) * share, gaps = layerGaps(inner, outer, y);
      expect(gaps.length, `${name} at ${y.toFixed(2)} m`).toBeGreaterThan(12);
      // Medians in each direction: the outer cloth never lies more than 5 mm inside the inner.
      expect(Math.min(...gaps), `${name} at ${y.toFixed(2)} m`).toBeGreaterThan(-0.005);
    }
  }, 1800000);
});
