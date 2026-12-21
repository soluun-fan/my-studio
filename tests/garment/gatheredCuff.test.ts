import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { settleGarment } from "@/lib/garment/settleGarment";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { outlineVertices } from "@/lib/pattern/outlineVertices";
import type { FreePiece } from "@/types/freePiece";
import type { GarmentSpec } from "@/types/pattern";

/** A cuff drawn by hand, cut as a pair: `width` cm round (its top, s1, sewn to the sleeve's hem) and 5 cm deep. */
const cuff = (width: number): FreePiece => ({
  id: "free-1", start: { x: 0, y: 0 }, cut: "pair", grainAngle: 0, allowance: 1,
  outline: [{ kind: "line", to: { x: width, y: 0 } }, { kind: "line", to: { x: width, y: 5 } }, { kind: "line", to: { x: 0, y: 5 } }, { kind: "line", to: { x: 0, y: 0 } }],
});
/** The tee's sleeve hem (its segment 3, 32.3 cm; `wider` cm more at each end) sewn to the cuff's top; the cuff's ends sewn into a ring. */
const cuffed = (width: number, wider = 0): GarmentSpec => ({ ...DEFAULT_SPEC, pointMoves: wider ? { sleeve: widerHem(wider) } : undefined, freePieces: [cuff(width)], seams: { removed: [], added: [
  { id: "cuff", from: "user", a: [{ piece: "sleeve", from: { segment: 3, at: 0 }, to: { segment: 3, at: 1 } }], b: [{ piece: "free-1", from: { segment: 0, at: 0 }, to: { segment: 0, at: 1 } }] },
  { id: "cuffEnds", from: "user", a: [{ piece: "free-1", from: { segment: 1, at: 0 }, to: { segment: 1, at: 1 } }], b: [{ piece: "free-1", from: { segment: 3, at: 0 }, to: { segment: 3, at: 1 } }], flip: true },
] } });

/** The sleeve's hem corners moved `cm` outwards each, by their names (`outlineVertices`): a wider, puffed sleeve. */
function widerHem(cm: number) {
  const corners = outlineVertices(draftPattern(DEFAULT_SPEC).pieces.find(({ id }) => id === "sleeve")!);
  const end = (segment: number) => corners.find(({ incoming }) => incoming === segment)!;
  return { [end(2).name]: { x: cm, y: 0 }, [end(3).name]: { x: -cm, y: 0 } };
}

/** An edge's length (m) as it hangs: through its points in order. */
function hangingLength({ design, cut, positions }: ReturnType<typeof settleGarment>, key: string, edge: string) {
  const k = design.pieces.findIndex((piece) => piece.key === key);
  const points = cut.edges[k][edge].map((local) => cut.panels[k].particleOf[local]);
  let length = 0;
  for (let i = 1; i < points.length; i++) length += Math.hypot(...[0, 1, 2].map((axis) => positions[points[i] * 3 + axis] - positions[points[i - 1] * 3 + axis]) as [number, number, number]);
  return length;
}

/** The piece's cloth within `band` (m, as cut) of an edge: its area as cut and as it hangs (m²). Folded it keeps its area; squashed it loses it. */
function areaNear({ design, cut, positions }: ReturnType<typeof settleGarment>, key: string, edge: string, band: number) {
  const k = design.pieces.findIndex((piece) => piece.key === key), { points, triangles, particleOf } = cut.panels[k];
  const along = cut.edges[k][edge].map((local) => points[local]);
  const isNear = (local: number) => along.some((point) => Math.hypot(point.x - points[local].x, point.y - points[local].y) < band);
  let flat = 0, hanging = 0;
  for (let t = 0; t < triangles.length; t += 3) {
    const [a, b, c] = [triangles[t], triangles[t + 1], triangles[t + 2]];
    if (![a, b, c].every(isNear)) continue;
    flat += Math.abs((points[b].x - points[a].x) * (points[c].y - points[a].y) - (points[c].x - points[a].x) * (points[b].y - points[a].y)) / 2;
    const at = (local: number) => [0, 1, 2].map((axis) => positions[particleOf[local] * 3 + axis]);
    const [p, q, r] = [at(a), at(b), at(c)], u = [0, 1, 2].map((i) => q[i] - p[i]), v = [0, 1, 2].map((i) => r[i] - p[i]);
    hanging += Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2;
  }
  return { flat, hanging };
}

// Video first, step 7 (C2 M:N): a sleeve wider than its cuff gathers into puffed folds when sewn to it. The pairing is
// `sewUserSeams`'; `cutGarment` gives both edges one number of points, so the longer edge's cloth must fold to meet the shorter.
describe.each([
  { name: "on a form without arms, a 32.3 cm short sleeve hem into a 20 cm cuff", width: 20, wider: 0, display: "torso" as const },
  { name: "on the arm, a puffed sleeve (52.3 cm hem) into a 36 cm cuff, wider than the arm", width: 36, wider: 10, display: "full" as const },
])("poplin, $name", ({ width, wider, display }) => {
  let settled: ReturnType<typeof settleGarment>;

  it("hangs finite, the cuff near its own length", () => {
    settled = settleGarment({ spec: cuffed(width, wider), fabric: "poplin", mannequin: { kind: "form", gender: "female", display, pose: "relaxed" } });
    expect(settled.positions.every(Number.isFinite)).toBe(true);
    expect(hangingLength(settled, "free-1", "s1")).toBeLessThan((width / 100) * 1.15);
  }, 400000);

  it("the sleeve gathers: folded, its cloth above the seam keeps its area", () => {
    // Welded, the hem and the cuff's top share their points, so the gathers show in the cloth just above the seam.
    const { flat, hanging } = areaNear(settled, "sleeveRight", "hem", 0.04);
    expect(flat).toBeGreaterThan(0.008);
    expect(hanging / flat).toBeGreaterThan(0.85);
  });
});
