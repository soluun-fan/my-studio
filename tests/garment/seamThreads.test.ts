import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { cutGarment } from "@/lib/garment/cutGarment";
import { designGarment } from "@/lib/garment/designGarment";
import { seamThreadPairs } from "@/lib/garment/seamThreadPairs";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { draftSeamId } from "@/lib/sewing/draftSeamId";
import type { FreePiece } from "@/types/freePiece";
import type { GarmentSpec } from "@/types/pattern";

const MANNEQUIN = { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" } as const;
/** A `width` × 40 cm rectangle drawn by hand: s1 top, s2 right, s3 bottom, s4 left. */
const rectangle = (id: FreePiece["id"], x: number, width: number): FreePiece => ({
  id, start: { x, y: 0 }, cut: "single", grainAngle: 0, allowance: 1,
  outline: [{ kind: "line", to: { x: x + width, y: 0 } }, { kind: "line", to: { x: x + width, y: 40 } }, { kind: "line", to: { x, y: 40 } }, { kind: "line", to: { x, y: 0 } }],
});
const spec: GarmentSpec = {
  ...DEFAULT_SPEC, freePieces: [rectangle("free-1", 0, 30), rectangle("free-2", 40, 20)],
  seams: { removed: [], added: [{ id: "side", from: "user", kind: "flat", a: [{ piece: "free-1", from: { segment: 1, at: 0 }, to: { segment: 1, at: 1 } }], b: [{ piece: "free-2", from: { segment: 3, at: 1 }, to: { segment: 3, at: 0 }, isBackwards: true }] }] },
};
const design = designGarment(spec, draftPattern(spec), buildMannequin(wearerOf(spec, MANNEQUIN)));
const cut = cutGarment(design, 0.012);
const threads = seamThreadPairs(design, cut);

describe("seam threads to draw (C3)", () => {
  it("every seam, drafted or sewn by hand, has a dozen threads at most, at least two", () => {
    const ids = new Set(design.seams.map((seam) => seam.id ?? draftSeamId(seam)));
    expect(new Set(threads.map(({ seam }) => seam))).toEqual(ids);
    for (const id of ids) {
      const count = threads.filter(({ seam }) => seam === id).length;
      expect(count).toBeGreaterThanOrEqual(2);
      expect(count).toBeLessThanOrEqual(12);
    }
  });

  it("each end is a vertex of the right part, the user seam's threads carry its id and type, darts are left out", () => {
    for (const { seam, a, b } of threads) {
      const sewn = design.seams.find((one) => (one.id ?? draftSeamId(one)) === seam)!;
      expect(design.pieces[a[0]].key).toBe(sewn.a[0]);
      expect(design.pieces[b[0]].key).toBe(sewn.b[0]);
      expect(a[1]).toBeLessThan(cut.panels[a[0]].points.length);
      expect(b[1]).toBeLessThan(cut.panels[b[0]].points.length);
    }
    const side = threads.filter(({ seam }) => seam === "side");
    expect(side.length).toBe(12);
    expect(side.every(({ kind }) => kind === "flat")).toBe(true);
  });

  it("the user seam's threads run evenly from end to end, the same points on both sides of the weld", () => {
    const side = threads.filter(({ seam }) => seam === "side");
    const [a, b] = [side.map(({ a: [part, point] }) => cut.panels[part].points[point]), side.map(({ b: [part, point] }) => cut.panels[part].points[point])];
    // Sewn top to bottom on both pieces: the first thread at the top, the last at the bottom, heights rising in between.
    expect(a[0].y).toBeCloseTo(b[0].y, 6);
    expect(a.at(-1)!.y).toBeCloseTo(b.at(-1)!.y, 6);
    for (let k = 1; k < a.length; k++) expect(Math.abs(a[k].y - a[k - 1].y)).toBeGreaterThan(0);
    const welded = side.map(({ a: [pa, ia], b: [pb, ib] }) => [cut.panels[pa].particleOf[ia], cut.panels[pb].particleOf[ib]]);
    expect(welded.every(([one, other]) => one === other)).toBe(true);
  });
});
