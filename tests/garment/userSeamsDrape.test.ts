import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { drapedParts } from "@/lib/garment/drapedParts";
import { settleGarment } from "@/lib/garment/settleGarment";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { DrapeRequest } from "@/types/drape";
import type { FreePiece } from "@/types/freePiece";
import type { GarmentSpec } from "@/types/pattern";

/** A 16 × 10 cm strip drawn by hand: s1 its top. */
const STRIP: FreePiece = {
  id: "free-1", start: { x: 0, y: 0 }, cut: "single", grainAngle: 0, allowance: 1,
  outline: [{ kind: "line", to: { x: 16, y: 0 } }, { kind: "line", to: { x: 16, y: 10 } }, { kind: "line", to: { x: 0, y: 10 } }, { kind: "line", to: { x: 0, y: 0 } }],
};
const MANNEQUIN = { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" } as const;
const averageY = (values: ArrayLike<number>) => {
  let sum = 0;
  for (let i = 1; i < values.length; i += 3) sum += values[i];
  return sum / (values.length / 3);
};

describe("a piece drawn by hand and sewn by hand hangs from its seam (C1)", () => {
  it("a strip sewn along the front's hem stays at the hem, where an unsewn one falls", () => {
    const plain: GarmentSpec = { ...DEFAULT_SPEC, freePieces: [STRIP] };
    const hem = draftPattern(plain).pieces.find(({ id }) => id === "front")!.outline.findIndex((segment) => segment.edge === "hem");
    const spec: GarmentSpec = { ...plain, seams: { removed: [], added: [{
      id: "strip", from: "user",
      a: [{ piece: "front", from: { segment: hem, at: 0.3 }, to: { segment: hem, at: 0.7 } }],
      b: [{ piece: "free-1", from: { segment: 0, at: 0 }, to: { segment: 0, at: 1 } }],
    }] } };
    const request = (wanted: GarmentSpec): DrapeRequest => ({ spec: wanted, fabric: "jersey", mannequin: MANNEQUIN });
    const settle = (wanted: GarmentSpec) => {
      const { design, cut, positions } = settleGarment(request(wanted));
      const parts = drapedParts(design, cut, positions);
      return { strip: parts.find(({ key }) => key === "free-1")!, front: parts.find(({ key }) => key === "front")! };
    };
    const sewn = settle(spec), loose = settle(plain);
    for (const { position } of [sewn.strip, sewn.front]) expect(Array.from(position).every(Number.isFinite)).toBe(true);
    const hemY = Math.min(...Array.from(sewn.front.position).filter((_, i) => i % 3 === 1));
    // Sewn: its middle is no more than its own height (10 cm) under the hem, give or take the fold; loose: well below it.
    expect(averageY(sewn.strip.position)).toBeGreaterThan(hemY - 0.15);
    expect(averageY(loose.strip.position)).toBeLessThan(averageY(sewn.strip.position) - 0.1);
  }, 400000);
});
