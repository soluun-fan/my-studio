import { describe, expect, it } from "vitest";
import { liveClothOf } from "@/lib/garment/liveClothOf";
import { LiveDressedCloth } from "@/lib/garment/LiveDressedCloth";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { meshOfMannequin } from "@/lib/mannequin/meshOfMannequin";
import { garmentCrossings } from "./garmentCrossings";
import { VIDEO_TOP } from "./videoTop";
import type { LivePart } from "@/types/live";

/** More than either garment ever needs to settle (substeps). */
const PLENTY = 360 * 8;

// Live cloth for pieces dressed last (item 4 in the browser): the tee sewn and settled first, then the drawn top sewn over it.
describe("live cloth with a top dressed over the tee", () => {
  const spec = { ...VIDEO_TOP, freePieces: VIDEO_TOP.freePieces!.map((piece) => ({ ...piece, dressedLast: !piece.mirror })) };
  const wearer = wearerOf(spec, { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" });
  const body = meshOfMannequin(buildMannequin(wearer));
  const cloth = liveClothOf({ spec, fabric: "jersey", wearer, body, relaxed: body });

  it("drapes the tee alone first, then adds the top's pieces once it rests", () => {
    expect(cloth).toBeInstanceOf(LiveDressedCloth);
    const dressed = cloth as LiveDressedCloth;
    expect(dressed.parts.map(({ key }) => key)).not.toContain("free-1");
    for (let step = 0; step < PLENTY && dressed.partsVersion === 0; step++) dressed.step();
    expect(dressed.partsVersion).toBe(1);
    expect(dressed.parts.map(({ key }) => key)).toEqual(expect.arrayContaining(["front", "back", "free-1", "free-2", "free-3", "free-4"]));
  }, 600000);

  it("settles with every point finite, far less of the top through the tee than when sewn with it", () => {
    for (let step = 0; step < PLENTY && cloth.phase !== "still"; step++) cloth.step();
    const { positions } = cloth.frame();
    expect(positions.length).toBe(cloth.parts.reduce((sum, part) => sum + part.count, 0) * 3);
    expect(Array.from(positions).every(Number.isFinite)).toBe(true);
    // The same top sewn together with the tee, as live cloth did before.
    const together = liveClothOf({ spec: VIDEO_TOP, fabric: "jersey", wearer, body, relaxed: body });
    for (let step = 0; step < PLENTY && together.phase !== "still"; step++) together.step();
    const dressed = between(positions, cloth.parts), sewn = between(together.frame().positions, together.parts);
    expect(dressed, JSON.stringify({ dressed, sewn })).toBeLessThan(sewn / 4);
  }, 900000);
});

/**
 * Crossings between the tee and the drawn top: all of them less each garment's own (the live cloth's loose seam points cross a
 * little, so a garment alone is never quite 0 on its coarse cloth).
 */
function between(positions: Float32Array, parts: LivePart[]): number {
  const p = Float64Array.from(positions), trianglesOf = (some: LivePart[]) => some.flatMap((part) => part.index.map((local) => local + part.first));
  const tee = trianglesOf(parts.filter(({ key }) => !key.startsWith("free-"))), top = trianglesOf(parts.filter(({ key }) => key.startsWith("free-")));
  return garmentCrossings(p, [...tee, ...top]) - garmentCrossings(p, tee) - garmentCrossings(p, top);
}
