import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { designGarment } from "@/lib/garment/designGarment";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { addedPointMoved } from "@/lib/pattern/addedPointMoved";
import { addedPointPlaced } from "@/lib/pattern/addedPointPlaced";
import { addedPointRemoved } from "@/lib/pattern/addedPointRemoved";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { flattenOutline } from "@/lib/pattern/flattenOutline";
import { outlineEditsSchema } from "@/lib/pattern/outlineEditsSchema";
import { outlineSegments } from "@/lib/pattern/outlineSegments";
import { outlineVertices } from "@/lib/pattern/outlineVertices";
import { polylineLength } from "@/lib/pattern/polylineLength";
import type { GarmentSpec, PieceId } from "@/types/pattern";
import type { PieceOutlineEdits } from "@/types/outlineEdits";

const pieceOf = (spec: GarmentSpec, id: PieceId) => draftPattern(spec).pieces.find((piece) => piece.id === id)!;
const withEdits = (id: PieceId, edits: PieceOutlineEdits | undefined): GarmentSpec => ({ ...DEFAULT_SPEC, outlineEdits: edits ? { [id]: edits } : undefined });
const around = (spec: GarmentSpec, id: PieceId) => { const piece = pieceOf(spec, id); return polylineLength(flattenOutline(piece.start, piece.outline).points); };
const MANNEQUIN = { kind: "body", gender: "female", display: "full", pose: "relaxed" } as const;
const edgesOf = (spec: GarmentSpec) => designGarment(spec, draftPattern(spec), buildMannequin(wearerOf(spec, MANNEQUIN))).pieces
  .map((piece) => [piece.key, piece.edges.map((edge) => edge.name).join(",")]);

describe("outline edits (B2: add, delete, bend, straighten)", () => {
  const sleeve = pieceOf(DEFAULT_SPEC, "sleeve");
  const cap = outlineSegments(sleeve)[1];
  const capKey = `${cap.start.name}/0`;

  it("adding a point keeps the outline exactly where it was, and names the new corner", () => {
    const edits = addedPointPlaced(sleeve, undefined, capKey, 0.4)!;
    const edited = pieceOf(withEdits("sleeve", edits), "sleeve");
    expect(edited.outline).toHaveLength(sleeve.outline.length + 1);
    expect(around(withEdits("sleeve", edits), "sleeve")).toBeCloseTo(around(DEFAULT_SPEC, "sleeve"), 2);
    expect(outlineVertices(edited).map((vertex) => vertex.name)).toContain(`${cap.start.name}+0`);
    // Drafted corners keep their names beside the new one.
    expect(outlineVertices(edited).filter((vertex) => !vertex.name.includes("+")).map((vertex) => vertex.name)).toEqual(outlineVertices(sleeve).map((vertex) => vertex.name));
  });

  it("3D still finds every edge of a sleeve and a bodice with added points", () => {
    const sleeveEdits = addedPointPlaced(sleeve, addedPointPlaced(sleeve, undefined, capKey, 0.5), `${cap.start.name}/1`, 0.5);
    const front = pieceOf(DEFAULT_SPEC, "front");
    const side = outlineSegments(front).find((at) => at.segment.edge === "side")!;
    const frontEdits = addedPointPlaced(front, undefined, `${side.start.name}/0`, 0.5);
    const spec = { ...DEFAULT_SPEC, outlineEdits: { sleeve: sleeveEdits, front: frontEdits } };
    expect(edgesOf(spec)).toEqual(edgesOf(DEFAULT_SPEC));
  });

  it("moving an added point reshapes the piece; deleting it gives the draft back", () => {
    const edits = addedPointPlaced(sleeve, undefined, capKey, 0.5);
    const pulled = addedPointMoved(edits, `${cap.start.name}+0`, { x: 0, y: -2 });
    expect(Math.abs(around(withEdits("sleeve", pulled), "sleeve") - around(DEFAULT_SPEC, "sleeve"))).toBeGreaterThan(0.1);
    const removed = addedPointRemoved(pulled, `${cap.start.name}+0`);
    expect(pieceOf(withEdits("sleeve", removed), "sleeve").outline).toEqual(sleeve.outline);
  });

  it("bends a straight edge into a curve and straightens a drafted curve", () => {
    const front = pieceOf(DEFAULT_SPEC, "front");
    const side = outlineSegments(front).find((at) => at.segment.edge === "side")!;
    const neck = outlineSegments(front).find((at) => at.segment.kind === "cubic")!;
    const edits: PieceOutlineEdits = { shapes: { [`${side.start.name}/0`]: { kind: "curve", c1: { x: 2, y: 0 }, c2: { x: 2, y: 0 } }, [`${neck.start.name}/0`]: { kind: "line" } } };
    const edited = outlineSegments(pieceOf(withEdits("front", edits), "front"));
    expect(edited[side.index].segment.kind).toBe("cubic");
    expect(edited[neck.index].segment.kind).toBe("line");
    expect(edited[side.index].segment.to).toEqual(side.segment.to);
  });

  it("the schema keeps sound edits and refuses broken ones", () => {
    expect(outlineEditsSchema.safeParse({ sleeve: addedPointPlaced(sleeve, undefined, capKey, 0.3) }).success).toBe(true);
    expect(outlineEditsSchema.safeParse({ sleeve: { added: { [cap.start.name]: [{ t: 1.5, by: { x: 0, y: 0 } }] } } }).success).toBe(false);
    expect(outlineEditsSchema.safeParse({ cape: {} }).success).toBe(false);
  });
});
