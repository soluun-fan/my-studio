import { expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { LiveCloth } from "@/lib/garment/LiveCloth";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { meshOfMannequin } from "@/lib/mannequin/meshOfMannequin";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import type { MannequinSettings } from "@/types/garment3d";
import { garmentCrossings } from "./garmentCrossings";

/** More than the cloth ever needs to settle (substeps). */
const PLENTY = 360 * 10;
const FORM: MannequinSettings = { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" };
// The owner's saved avatar on demo day (2026-12-23): its right hand on the hip, under the vest's right side.
const POSED: MannequinSettings = {
  kind: "body", gender: "male", display: "full", pose: "hands_on_hips", height: 177, girths: { bust: 84, waist: 62, hip: 89 }, muscle: 0.5,
  armPose: { left: { raise: 32, swing: 0, elbow: 15 }, right: { raise: 56, swing: 4, elbow: 74 } }, details: { inseam: 84, neck: 31, upperArm: 25, thigh: 50 },
};
const vest = applyGarmentKind(DEFAULT_SPEC, "vest");

// D-77: Simulate on a хантааз. At 2 cm the inner front slipped out through the outer front's lap at the right hem and the right side was seen
// hanging open (30–105 crossings); cut at 1.6 cm with the side buttons sewn, it closes and settles free of itself, as the server's cloth does.
it.each<[string, MannequinSettings, number]>([["dress form", FORM, 96], ["posed body", POSED, 84]])("a live хантааз on the %s closes its right side and settles", (_, mannequin, chest) => {
  const spec = { ...vest, measurements: { ...vest.measurements, chest } };
  const wearer = wearerOf(spec, mannequin);
  const body = meshOfMannequin(buildMannequin(wearer));
  const relaxed = meshOfMannequin(buildMannequin({ ...wearer, mannequin: { ...wearer.mannequin, pose: "relaxed", armPose: undefined } }));
  const cloth = new LiveCloth({ spec, fabric: "brocade", wearer, body, relaxed });
  for (let step = 0; step < PLENTY && cloth.phase !== "still"; step++) cloth.step();
  const { positions } = cloth.frame(), { a, b } = cloth.threads;
  expect(positions.every(Number.isFinite)).toBe(true);
  // Every seam and button tack closed.
  expect(Math.max(...Array.from(a, (from, i) => Math.hypot(...[0, 1, 2].map((axis) => positions[from * 3 + axis] - positions[b[i] * 3 + axis]))))).toBeLessThan(0.001);
  const spots = new Map<string, number>();
  const sewn = Array.from({ length: positions.length / 3 }, (_unused, v) => { const spot = positions.subarray(v * 3, v * 3 + 3).join(); if (!spots.has(spot)) spots.set(spot, v); return spots.get(spot)!; });
  expect(garmentCrossings(Float64Array.from(positions), cloth.parts.flatMap(({ first, index }) => index.map((v) => sewn[first + v])))).toBe(0);
  // The inner front stays under the lap: never further out to the wearer's right than the back's side seam.
  const reach = (key: string) => { const part = cloth.parts.find((one) => one.key === key)!; return Math.min(...Array.from({ length: part.count }, (_unused, v) => positions[(part.first + v) * 3])); };
  expect(reach("vestInnerFront")).toBeGreaterThan(reach("back") - 0.01);
}, 600_000);
