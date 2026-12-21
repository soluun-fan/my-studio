import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { drapedParts } from "@/lib/garment/drapedParts";
import { requestWearer } from "@/lib/garment/requestWearer";
import { settleGarment } from "@/lib/garment/settleGarment";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import type { DrapeRequest } from "@/types/drape";
import type { FreePiece } from "@/types/freePiece";
import type { GarmentSpec } from "@/types/pattern";
import { garmentCrossings } from "./garmentCrossings";

// Handover item 8 (the owner's CLO video, step 8): a belt through belt loops, held with pins, on a higher layer so it sits
// outside the garment (D3, D8). The tee is layer 0, the belt 1, the loops 2; the belt and loops are drawn strips put at the
// waist with arrangement points (C6, D9 offsets). Nothing sews them, so their pins (tacks to the avatar) hold from the start.
const MANNEQUIN = { kind: "form", gender: "female", display: "torso", pose: "relaxed" } as const;
const strip = (id: FreePiece["id"], name: string, width: number, height: number): FreePiece => ({
  id, name, cut: "single", grainAngle: 0, allowance: 0, start: { x: 0, y: 0 },
  outline: [{ kind: "line", to: { x: width, y: 0 } }, { kind: "line", to: { x: width, y: height } }, { kind: "line", to: { x: 0, y: height } }, { kind: "line", to: { x: 0, y: 0 } }],
});
const BELT = strip("free-1", "Belt", 60, 4), LOOPS = [strip("free-2", "Loop", 1.5, 7), strip("free-3", "Loop", 1.5, 7)];
/** Round the waist (radians from the front, towards the body's left) where each loop sits. */
const LOOP_TURNS = [0.6, -0.6];
const SPEC: GarmentSpec = {
  ...DEFAULT_SPEC, freePieces: [BELT, ...LOOPS],
  arrangement: { "free-1": "trunk.front.waist", "free-2": { point: "trunk.front.waist", around: LOOP_TURNS[0] }, "free-3": { point: "trunk.front.waist", around: LOOP_TURNS[1] } },
};
const pin = (at: { x: number; y: number }) => ({ at, to: { avatar: true as const }, strength: 1 });
const REQUEST: DrapeRequest = {
  spec: SPEC, fabric: "jersey", mannequin: MANNEQUIN,
  pieceContacts: {
    "free-1": { layer: 1, tacks: [5, 15, 25, 35, 45, 55].map((x) => pin({ x, y: 2 })) },
    "free-2": { layer: 2, tacks: [pin({ x: 0.75, y: 0 }), pin({ x: 0.75, y: 7 })] },
    "free-3": { layer: 2, tacks: [pin({ x: 0.75, y: 0 }), pin({ x: 0.75, y: 7 })] },
  },
};

describe("a belt through belt loops", () => {
  const { design, cut, mesh, positions: p } = settleGarment(REQUEST);
  const { landmarks } = buildMannequin(requestWearer(REQUEST));
  const parts = new Map(drapedParts(design, cut, p).map((part) => [part.key, part.position]));
  /** Mean height and distance out from the body's axis (m) of a part's points within `width` radians of `turn` round the trunk. */
  const ringOf = (key: string, turn: number, width = 0.12) => {
    const at = parts.get(key)!;
    let y = 0, out = 0, count = 0;
    for (let v = 0; v < at.length; v += 3) {
      const angle = Math.atan2(at[v], at[v + 2]);
      if (Math.abs(angle - turn) > width || Math.abs(at[v + 1] - landmarks.waistY) > 0.08) continue;
      y += at[v + 1]; out += Math.hypot(at[v], at[v + 2]); count++;
    }
    return { y: y / count, out: out / count, count };
  };

  it("settles: every position finite", () => {
    expect(Array.from(p).every(Number.isFinite)).toBe(true);
  });

  it("the belt sits at the waist, outside the tee", () => {
    const belt = ringOf("free-1", 0, 0.5), tee = ringOf("front", 0, 0.5);
    expect(belt.count, "belt points at the front waist").toBeGreaterThan(10);
    expect(Math.abs(belt.y - landmarks.waistY), JSON.stringify({ belt, waistY: landmarks.waistY })).toBeLessThan(0.04);
    expect(belt.out, JSON.stringify({ belt, tee })).toBeGreaterThan(tee.out);
  });

  it("at each loop, the belt runs between the loop and the tee", () => {
    LOOP_TURNS.forEach((turn, k) => {
      const loop = ringOf(`free-${k + 2}`, turn), belt = ringOf("free-1", turn), said = JSON.stringify({ loop, belt });
      expect(loop.count, said).toBeGreaterThan(0);
      expect(belt.count, said).toBeGreaterThan(0);
      expect(loop.out, said).toBeGreaterThan(belt.out);
    });
  });

  it("nothing passes through anything", () => {
    const ownerOf = new Map<number, string>(), where = new Map<string, number>();
    design.pieces.forEach(({ key }, k) => cut.panels[k].particleOf.forEach((v) => { if (!ownerOf.has(v)) ownerOf.set(v, key); }));
    const count = garmentCrossings(p, mesh.triangles, ([a], t) => {
      const pair = [ownerOf.get(a), ownerOf.get(mesh.triangles[t])].sort().join(" through ");
      where.set(pair, (where.get(pair) ?? 0) + 1);
    });
    expect(count, JSON.stringify([...where])).toBe(0);
  });
}, 600000);
