import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { drapeGarment } from "@/lib/garment/drapeGarment";
import { drapeOn } from "@/lib/garment/drapeOn";
import { joinWornCloth } from "@/lib/garment/joinWornCloth";
import { LiveCloth } from "@/lib/garment/LiveCloth";
import { outfitWearer } from "@/lib/garment/outfitWearer";
import { wornOfParts } from "@/lib/garment/wornOfParts";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { meshOfMannequin } from "@/lib/mannequin/meshOfMannequin";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { drapeRequestSchema } from "@/app/(main)/studio/_features/drapeRequestSchema";
import type { DrapedPart, DrapeRequest, WornCloth } from "@/types/drape";
import type { GarmentSpec } from "@/types/pattern";
import { garmentCrossings } from "./garmentCrossings";

const BODY = { kind: "body", gender: "male", display: "full", pose: "relaxed" } as const;
const slimTee: GarmentSpec = { ...DEFAULT_SPEC, style: { ...DEFAULT_SPEC.style, fit: "slim" } };
const looseTee: GarmentSpec = { ...DEFAULT_SPEC, style: { ...DEFAULT_SPEC.style, fit: "oversized" } };
const pants = applyGarmentKind(DEFAULT_SPEC, "pants");

/** Distance from the body's upright axis of the trunk pieces' points in a band round the chest, in 24 directions (median each). */
function chestRadii(parts: DrapedPart[], centre: { x: number; z: number }) {
  const buckets: number[][] = Array.from({ length: 24 }, () => []);
  for (const part of parts) {
    if (part.pieceId !== "front" && part.pieceId !== "back") continue;
    for (let v = 0; v < part.position.length; v += 3) {
      const [x, y, z] = [part.position[v] - centre.x, part.position[v + 1], part.position[v + 2] - centre.z];
      if (y < 1.18 || y > 1.3) continue;
      buckets[Math.floor(((Math.atan2(z, x) + Math.PI) / (2 * Math.PI)) * 24) % 24].push(Math.hypot(x, z));
    }
  }
  return buckets.map((radii) => (radii.length ? radii.sort((a, b) => a - b)[radii.length >> 1] : NaN));
}

describe("outfits (plan D12)", () => {
  it("wears every garment on one body: a whole body if any are trousers, as long as the longest", () => {
    const request: DrapeRequest = { spec: DEFAULT_SPEC, fabric: "jersey", mannequin: { ...BODY, kind: "form", display: "torso" }, outfit: [{ spec: pants, fabric: "denim" }] };
    const wearer = outfitWearer(request);
    expect(wearer.mannequin.kind).toBe("body");
    expect(wearer.measurements.length).toBeGreaterThanOrEqual(outfitWearer({ ...request, outfit: [] }).measurements.length);
  });

  it("joins worn cloth: points after points, triangles renumbered", () => {
    const one = joinWornCloth(undefined, "a", [0, 0, 0, 1, 0, 0, 0, 1, 0], [0, 1, 2]);
    const two = joinWornCloth(one, "b", [0, 0, 1, 1, 0, 1, 0, 1, 1], [0, 2, 1]);
    expect(Array.from(two.triangles)).toEqual([0, 1, 2, 3, 5, 4]);
    expect(two.positions.length).toBe(18);
    expect(two.key).toBe("b");
  });

  it("checks an outfit in a drape request: at most three garments underneath", () => {
    const garment = { spec: pants, fabric: "denim" as const };
    expect(drapeRequestSchema.safeParse({ spec: DEFAULT_SPEC, fabric: "jersey", mannequin: BODY, outfit: [garment] }).success).toBe(true);
    expect(drapeRequestSchema.safeParse({ spec: DEFAULT_SPEC, fabric: "jersey", mannequin: BODY, outfit: [garment, garment, garment, garment] }).success).toBe(false);
  });

  it("drapes trousers, a slim tee over them and a loose tee over that: no cloth through cloth, each outside the one under it", () => {
    const request: DrapeRequest = { spec: looseTee, fabric: "jersey", mannequin: BODY, outfit: [{ spec: pants, fabric: "denim" }, { spec: slimTee, fabric: "jersey" }] };
    const wearer = outfitWearer(request);
    let worn: WornCloth | undefined;
    const layers: DrapedPart[][] = [];
    // As `drapeOutfit` does, step by step, to look at each garment's cloth with what it met.
    for (const [k, garment] of request.outfit!.entries()) {
      const { parts, state } = drapeOn({ ...garment, mannequin: wearer.mannequin }, wearer, worn);
      expect(garmentCrossings(state.positions, state.contact.triangles)).toBe(0);
      layers.push(parts);
      worn = joinWornCloth(worn, `layer-${k}`, state.positions.subarray(0, state.contact.own * 3), state.grain.triangles);
    }
    const { parts, state } = drapeOn({ ...request, mannequin: wearer.mannequin }, wearer, worn);
    expect(garmentCrossings(state.positions, state.contact.triangles)).toBe(0);
    const inner = layers[1];
    const points = inner.filter((p) => p.pieceId === "front" || p.pieceId === "back").flatMap((p) => p.position);
    const centre = { x: 0, z: 0 };
    let count = 0;
    for (let v = 0; v < points.length; v += 3) if (points[v + 1] > 1.18 && points[v + 1] < 1.3) { centre.x += points[v]; centre.z += points[v + 2]; count++; }
    centre.x /= count; centre.z /= count;
    const under = chestRadii(inner, centre), over = chestRadii(parts, centre);
    const gaps = under.map((radius, k) => over[k] - radius).filter(Number.isFinite);
    expect(gaps.length).toBeGreaterThan(18);
    // Round the chest the loose tee lies outside the slim one in every direction.
    expect(Math.min(...gaps)).toBeGreaterThan(0);
  }, 900000);

  it("lets the live cloth meet the outfit underneath", () => {
    const request: DrapeRequest = { spec: DEFAULT_SPEC, fabric: "jersey", mannequin: BODY, outfit: [{ spec: slimTee, fabric: "jersey" }] };
    const { outfit } = drapeGarment(request);
    const worn = wornOfParts(outfit!, "outfit")!;
    const wearer = outfitWearer(request);
    const body = meshOfMannequin(buildMannequin(wearer));
    const cloth = new LiveCloth({ spec: DEFAULT_SPEC, fabric: "jersey", wearer, body, relaxed: body, worn });
    for (let step = 0; step < 360 * 4 && cloth.phase !== "still"; step++) cloth.step();
    const { positions } = cloth.frame();
    expect(Array.from(positions).every(Number.isFinite)).toBe(true);
    expect(worn.positions.length).toBe(outfit![0].reduce((sum, part) => sum + part.position.length, 0));
  }, 600000);
});
