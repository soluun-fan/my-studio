import { expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { LiveCloth } from "@/lib/garment/LiveCloth";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { meshOfMannequin } from "@/lib/mannequin/meshOfMannequin";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import type { StyleOptions } from "@/types/pattern";
import { garmentCrossings } from "./garmentCrossings";

/** More than the cloth ever needs to settle (substeps). */
const PLENTY = 360 * 8;

// D-60: Simulate on a jacket: sewn from its separate pieces in the browser's coarser cloth, it closes every seam and settles free of itself.
// Not the folded shirt collar: in the live cloth its fall lies through the shoulders on a tee as well (77 crossings in poplin, a jacket's 47;
// the server's cloth has none on either, `jacketDrape`, `shirtCollar`).
it.each<[string, Partial<StyleOptions>]>([["zip", { closure: "zip" }], ["zip, stand collar", { closure: "zip", collar: "mandarin" }], ["buttoned", {}]])("a live %s jacket sews itself together and settles", (_, style) => {
  const base = applyGarmentKind(DEFAULT_SPEC, "jacket"), spec = { ...base, style: { ...base.style, ...style } };
  const wearer = wearerOf(spec, { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" });
  const body = meshOfMannequin(buildMannequin(wearer)), cloth = new LiveCloth({ spec, fabric: "denim", wearer, body, relaxed: body });
  for (let step = 0; step < PLENTY && cloth.phase !== "still"; step++) cloth.step();
  const { positions } = cloth.frame(), { a, b } = cloth.threads;
  expect(positions.every(Number.isFinite)).toBe(true);
  expect(Math.max(...Array.from(a, (from, i) => Math.hypot(...[0, 1, 2].map((axis) => positions[from * 3 + axis] - positions[b[i] * 3 + axis]))))).toBeLessThan(0.001);
  // Points sewn together lie in the same spot, and count as one.
  const spots = new Map<string, number>();
  const sewn = Array.from({ length: positions.length / 3 }, (_unused, v) => { const spot = positions.subarray(v * 3, v * 3 + 3).join(); if (!spots.has(spot)) spots.set(spot, v); return spots.get(spot)!; });
  expect(garmentCrossings(Float64Array.from(positions), cloth.parts.flatMap(({ first, index }) => index.map((v) => sewn[first + v])))).toBe(0);
}, 600_000);
