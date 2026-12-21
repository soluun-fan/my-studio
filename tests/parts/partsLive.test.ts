import { describe, expect, it } from "vitest";
import { LiveCloth } from "@/lib/garment/LiveCloth";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { meshOfMannequin } from "@/lib/mannequin/meshOfMannequin";
import { partGarment } from "./partGarments";

const PLENTY = 360 * 8;

describe("generated parts in the live cloth (Simulate)", () => {
  it.each([
    ["a tee's hem ruffle and patch", partGarment("tee", [{ kind: "edge", on: "hem", depth: 12, gather: 1.8, flare: 1 }, { kind: "patch", on: "front", at: { x: 0.35, y: 0.6 }, width: 12, depth: 14 }])],
    ["a dress's waist flounce", partGarment("dress", [{ kind: "edge", on: "waist", depth: 18, gather: 1, flare: 1.8 }])],
  ])("%s: sewn on by the same steps, then hangs still", (_, spec) => {
    const wearer = wearerOf(spec, { kind: "body", gender: "female", display: "full", pose: "relaxed" });
    const body = meshOfMannequin(buildMannequin(wearer));
    const cloth = new LiveCloth({ spec, fabric: "jersey", wearer, body, relaxed: body });
    for (let step = 0; step < PLENTY && cloth.phase !== "still"; step++) cloth.step();
    const { positions } = cloth.frame();
    expect(cloth.phase).toBe("still");
    expect(positions.every(Number.isFinite)).toBe(true);
    const middle = (id: string) => {
      const ys = cloth.parts.filter((part) => part.pieceId === id).flatMap(({ first, count }) => Array.from({ length: count }, (_, k) => positions[(first + k) * 3 + 1])).sort((a, b) => a - b);
      return ys[Math.floor(ys.length / 2)];
    };
    expect(middle("part-1")).toBeLessThan(middle("front"));
    // Sewn cloth, not blown apart: nothing far from the wearer.
    for (let v = 0; v < positions.length; v += 3) expect(Math.hypot(positions[v], positions[v + 2])).toBeLessThan(1);
  }, 600_000);
});
