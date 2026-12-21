import { describe, expect, it } from "vitest";
import { dressedLastSplit } from "@/lib/garment/dressedLastSplit";
import type { Seam } from "@/types/sewing";
import { VIDEO_TOP } from "./videoTop";

const flagged = (ids: string[]) => ({ ...VIDEO_TOP, freePieces: VIDEO_TOP.freePieces!.map((piece) => ({ ...piece, dressedLast: ids.includes(piece.id) })) });
const idsOf = (spec: { freePieces?: { id: string }[] }) => (spec.freePieces ?? []).map(({ id }) => id).sort();

describe("dressedLastSplit", () => {
  it("leaves a garment with nothing dressed last alone", () => {
    expect(dressedLastSplit(VIDEO_TOP)).toBeUndefined();
  });

  it("puts the flagged pieces, their linked mirrors and the seams between them outside; the drafted tee inside", () => {
    const { inner, outer } = dressedLastSplit(flagged(["free-1", "free-3"]))!;
    expect(idsOf(outer)).toEqual(["free-1", "free-2", "free-3", "free-4"]);
    expect(outer.isDrawnOnly).toBe(true);
    expect(outer.seams?.added).toHaveLength(4);
    expect(outer.freePieces!.every((piece) => !piece.dressedLast)).toBe(true);
    expect(idsOf(inner)).toEqual([]);
    expect(inner.isDrawnOnly).toBeFalsy();
    expect(inner.seams?.added).toEqual([]);
  });

  it("keeps a flagged piece sewn to an inner one inside, with what is sewn to it", () => {
    // The front half sewn to the tee's front: it, and the back sewn to it, stay in the tee.
    const toTee: Seam = { id: "toTee", from: "user", a: [{ piece: "front", from: { segment: 0, at: 0 }, to: { segment: 0, at: 1 } }], b: [{ piece: "free-1", from: { segment: 4, at: 0 }, to: { segment: 4, at: 1 } }] };
    const spec = flagged(["free-1", "free-3"]);
    expect(dressedLastSplit({ ...spec, seams: { added: [...spec.seams!.added, toTee], removed: [] } })).toBeUndefined();
  });

  it("does not split a garment of drawn pieces that are all dressed last: nothing would be under them", () => {
    expect(dressedLastSplit({ ...flagged(["free-1", "free-3"]), isDrawnOnly: true })).toBeUndefined();
  });
});
