import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { LiveCloth } from "@/lib/garment/LiveCloth";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { meshOfMannequin } from "@/lib/mannequin/meshOfMannequin";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import type { MannequinSettings } from "@/types/garment3d";
import type { CarriedCloth } from "@/types/live";
import type { GarmentSpec } from "@/types/pattern";
import { garmentCrossings } from "./garmentCrossings";

/** More than the cloth ever needs to settle (substeps). */
const PLENTY = 360 * 8;
const MANNEQUIN: MannequinSettings = { kind: "body", gender: "male", display: "full", pose: "relaxed" };

/** A live garment on the man, run until it rests (or for `steps` substeps); how many substeps that took. */
function runLive(spec: GarmentSpec, carried?: CarriedCloth, steps = PLENTY) {
  const wearer = wearerOf(spec, MANNEQUIN), body = meshOfMannequin(buildMannequin(wearer));
  const cloth = new LiveCloth({ spec, fabric: "jersey", wearer, body, relaxed: body, carried });
  const startsSewing = cloth.phase === "sewing";
  let taken = 0;
  for (; taken < steps && cloth.phase !== "still"; taken++) cloth.step();
  const { positions } = cloth.frame();
  return { cloth, positions, taken, startsSewing, hanging: { parts: cloth.parts, positions } };
}
const lowest = (positions: Float32Array, { first, count }: { first: number; count: number }) => {
  let low = Infinity;
  for (let v = first; v < first + count; v++) low = Math.min(low, positions[v * 3 + 1]);
  return low;
};
/** Points of a piece furthest from the body's centre line, sideways (m). */
const widest = (positions: Float32Array, { first, count }: { first: number; count: number }) => {
  let most = 0;
  for (let v = first; v < first + count; v++) most = Math.max(most, Math.abs(positions[v * 3]));
  return most;
};
const crossingsOf = ({ cloth, positions }: ReturnType<typeof runLive>) => {
  const spots = new Map<string, number>();
  const sewn = Array.from({ length: positions.length / 3 }, (_, v) => { const spot = positions.subarray(v * 3, v * 3 + 3).join(); if (!spots.has(spot)) spots.set(spot, v); return spots.get(spot)!; });
  return garmentCrossings(Float64Array.from(positions), cloth.parts.flatMap(({ first, index }) => index.map((v) => sewn[first + v])));
};

// The CLO plan, item 4: a pattern edit shows on the garment as it hangs, instead of the garment being sewn again.
describe("pattern edits on live cloth", () => {
  const before = runLive(DEFAULT_SPEC);
  const piece = (run: ReturnType<typeof runLive>, key: string) => run.cloth.parts.find((part) => part.key === key)!;

  it("a longer body starts where the cloth hung, without sewing, and comes to rest longer", () => {
    const longer = runLive({ ...DEFAULT_SPEC, measurements: { ...DEFAULT_SPEC.measurements, length: DEFAULT_SPEC.measurements.length + 8 } }, before.hanging);
    expect(longer.startsSewing).toBe(false);
    expect(longer.cloth.phase).toBe("still");
    expect(longer.taken).toBeLessThan(before.taken);
    const drop = lowest(before.positions, piece(before, "front")) - lowest(longer.positions, piece(longer, "front"));
    expect(drop).toBeGreaterThan(0.05);
    expect(drop).toBeLessThan(0.11);
    expect(crossingsOf(longer)).toBe(0);
  }, 120000);

  it("longer sleeves and a V-neck settle from the cloth as it hung", () => {
    const spec: GarmentSpec = { measurements: { ...DEFAULT_SPEC.measurements, sleeve: DEFAULT_SPEC.measurements.sleeve + 10 }, style: { ...DEFAULT_SPEC.style, neckline: "vneck" } };
    const edited = runLive(spec, before.hanging);
    expect(edited.startsSewing).toBe(false);
    expect(edited.cloth.phase).toBe("still");
    const sleeve = edited.cloth.parts.find((part) => part.key.startsWith("sleeve"))!;
    expect(widest(edited.positions, sleeve) - widest(before.positions, piece(before, sleeve.key))).toBeGreaterThan(0.03);
    expect(edited.positions.every(Number.isFinite)).toBe(true);
    expect(crossingsOf(edited)).toBe(0);
  }, 120000);

  it("another garment is sewn from the start", () => {
    expect(runLive(applyGarmentKind(DEFAULT_SPEC, "dress"), before.hanging, 1).startsSewing).toBe(true);
  }, 60000);
});
