import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { cutGarment } from "@/lib/garment/cutGarment";
import { designGarment } from "@/lib/garment/designGarment";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { polylineLength } from "@/lib/pattern/polylineLength";
import { seamEditsSchema } from "@/lib/sewing/seamEditsSchema";
import { sewUserSeams } from "@/lib/sewing/sewUserSeams";
import type { FreePiece } from "@/types/freePiece";
import type { GarmentSpec } from "@/types/pattern";
import type { Seam, SeamSide } from "@/types/sewing";

const MANNEQUIN = { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" } as const;
/** A `width` × `height` cm rectangle drawn by hand: s1 top, s2 right, s3 bottom, s4 left. */
const rectangle = (id: FreePiece["id"], width: number, height: number, extra: Partial<FreePiece> = {}): FreePiece => ({
  id, start: { x: 0, y: 0 }, cut: "single", grainAngle: 0, allowance: 1, ...extra,
  outline: [{ kind: "line", to: { x: width, y: 0 } }, { kind: "line", to: { x: width, y: height } }, { kind: "line", to: { x: 0, y: height } }, { kind: "line", to: { x: 0, y: 0 } }],
});
const span = (piece: SeamSide["piece"], segment: number, from = 0, to = 1, more: Partial<SeamSide> = {}): SeamSide =>
  ({ piece, from: { segment, at: from }, to: { segment, at: to }, ...more });
const seam = (id: string, a: SeamSide[], b: SeamSide[], more: Partial<Seam> = {}): Seam => ({ id, a, b, from: "user", ...more });
const withSeams = (freePieces: FreePiece[], added: Seam[]): GarmentSpec => ({ ...DEFAULT_SPEC, freePieces, seams: { added, removed: [] } });
const designOf = (spec: GarmentSpec) => designGarment(spec, draftPattern(spec), buildMannequin(wearerOf(spec, MANNEQUIN)));
const edgeOf = (design: ReturnType<typeof designOf>, [key, name]: [string, string]) =>
  design.pieces.find((piece) => piece.key === key)!.edges.find((edge) => edge.name === name)!;
const loopLength = (design: ReturnType<typeof designOf>, key: string) =>
  design.pieces.find((piece) => piece.key === key)!.edges.reduce((sum, { points }) => sum + polylineLength(points), 0);

describe("seams sewn by hand (C1, C2)", () => {
  const pieces = [rectangle("free-1", 30, 40), rectangle("free-2", 20, 40)];

  it("without seams the garment is designed exactly as before", () => {
    const plain = designOf({ ...DEFAULT_SPEC, freePieces: pieces });
    expect(designOf(withSeams(pieces, []))).toEqual(plain);
  });

  it("whole edges: the right side of one piece to the left side of another, end to end", () => {
    const before = designOf({ ...DEFAULT_SPEC, freePieces: pieces });
    const design = designOf(withSeams(pieces, [seam("side", [span("free-1", 1)], [span("free-2", 3, 1, 0, { isBackwards: true })])]));
    expect(design.seams.length).toBe(before.seams.length + 1);
    const added = design.seams.at(-1)!;
    expect(added.a).toEqual(["free-1", "s2"]);
    expect(added.b).toEqual(["free-2", "s4"]);
    // Both sewn top to bottom: the left side is drawn upwards, so it is sewn backwards.
    const [a, b] = [edgeOf(design, added.a), edgeOf(design, added.b)];
    expect(a.points[0].y).toBeLessThan(a.points.at(-1)!.y);
    expect(b.points[0].y).toBeLessThan(b.points.at(-1)!.y);
    expect(loopLength(design, "free-2")).toBeCloseTo(loopLength(before, "free-2"), 9);
  });

  it("free sewing: part of an edge is cut out of it and sewn alone; the outline keeps its length", () => {
    const before = designOf({ ...DEFAULT_SPEC, freePieces: pieces });
    const design = designOf(withSeams(pieces, [seam("pocket", [span("free-1", 1, 0.25, 0.75)], [span("free-2", 0)])]));
    const one = design.pieces.find((piece) => piece.key === "free-1")!;
    expect(one.edges.map(({ name }) => name)).toEqual(["s1", "s2~0", "s2~1", "s2~2", "s3", "s4"]);
    expect(polylineLength(edgeOf(design, ["free-1", "s2~1"]).points)).toBeCloseTo(0.2, 6);
    expect(design.seams.at(-1)).toMatchObject({ a: ["free-1", "s2~1"], b: ["free-2", "s1"] });
    expect(loopLength(design, "free-1")).toBeCloseTo(loopLength(before, "free-1"), 9);
  });

  it("M:N: two edges on one side are sewn along one on the other in proportion, the longer side gathered", () => {
    const design = designOf(withSeams(pieces, [seam("gather", [span("free-1", 0), span("free-1", 1)], [span("free-2", 2)])]));
    const added = design.seams.filter(({ a }) => a[0] === "free-1");
    expect(added.map(({ a }) => a[1])).toEqual(["s1", "s2"]);
    // 30 + 40 cm into 20 cm: the bottom edge is divided 3 : 4.
    const parts = added.map(({ b }) => polylineLength(edgeOf(design, b).points));
    expect(parts[0] / parts[1]).toBeCloseTo(30 / 40, 3);
    const cut = cutGarment(design, 0.02);
    expect(cut.threads.a.length).toBe(cut.threads.b.length);
  });

  it("a pair is sewn copy to copy, and `copy` keeps one", () => {
    const pair = [rectangle("free-1", 30, 40, { cut: "pair" }), rectangle("free-2", 20, 40, { cut: "pair" })];
    const both = designOf(withSeams(pair, [seam("s", [span("free-1", 1)], [span("free-2", 3, 1, 0, { isBackwards: true })])]));
    expect(both.seams.filter(({ a }) => a[0].startsWith("free")).map(({ a, b }) => [a[0], b[0]])).toEqual([["free-1", "free-2"], ["free-1-pair", "free-2-pair"]]);
    const one = designOf(withSeams(pair, [seam("s", [span("free-1", 1, 0, 1, { copy: "right" })], [span("free-2", 3, 1, 0, { isBackwards: true, copy: "right" })])]));
    expect(one.seams.filter(({ a }) => a[0].startsWith("free")).map(({ a, b }) => [a[0], b[0]])).toEqual([["free-1-pair", "free-2-pair"]]);
  });

  it("a drawn piece on the cross grain is found where it was cut", () => {
    const turned = [rectangle("free-1", 30, 40, { grainAngle: 90 }), rectangle("free-2", 20, 40)];
    const design = designOf(withSeams(turned, [seam("s", [span("free-1", 1)], [span("free-2", 3, 1, 0, { isBackwards: true })])]));
    expect(design.seams.at(-1)).toMatchObject({ a: ["free-1", "s2"], b: ["free-2", "s4"] });
  });

  it("a drawn piece sewn to a drafted one: a strip along part of the front's hem, on its left half only", () => {
    const spec = withSeams(pieces, []);
    const front = draftPattern(spec).pieces.find(({ id }) => id === "front")!;
    const hem = front.outline.findIndex((segment) => segment.edge === "hem");
    const design = designOf(withSeams(pieces, [seam("strip", [span("front", hem, 0.2, 0.6)], [span("free-1", 0)])]));
    const added = design.seams.filter(({ b }) => b[0] === "free-1");
    expect(added).toHaveLength(1);
    expect(added[0].a[0]).toBe("front");
    expect(added[0].a[1]).toMatch(/^hem~\d$/);
    // The rest of the hem stays a hem.
    const cutFront = design.pieces.find(({ key }) => key === "front")!;
    expect(cutFront.hems.filter((name) => name.startsWith("hem~")).length).toBeGreaterThanOrEqual(3);
  });

  it("a span on an edge the draft sews already is left out until that seam is unpicked (C5)", () => {
    const spec = withSeams(pieces, []);
    const front = draftPattern(spec).pieces.find(({ id }) => id === "front")!;
    const side = front.outline.findIndex((segment) => segment.edge === "side");
    expect(side).toBeGreaterThanOrEqual(0);
    const { skipped, design } = sewUserSeams(designOf(spec), [seam("onSide", [span("front", side, 0.2, 0.4)], [span("free-1", 0)])], draftPattern(spec), pieces);
    expect(skipped).toEqual(["onSide"]);
    expect(design.seams.some(({ b }) => b[0] === "free-1")).toBe(false);
  });

  it("a seam whose piece is gone is skipped, and the rest are sewn", () => {
    const { skipped, design } = sewUserSeams(designOf(withSeams(pieces, [])), [seam("lost", [span("free-9", 0)], [span("free-1", 0)]), seam("ok", [span("free-1", 1)], [span("free-2", 3)])], draftPattern(withSeams(pieces, [])), pieces);
    expect(skipped).toEqual(["lost"]);
    expect(design.seams.at(-1)!.a[0]).toBe("free-1");
  });

  it("the schema takes a well-formed list and refuses a bad one", () => {
    expect(seamEditsSchema.safeParse({ added: [seam("x", [span("free-1", 1)], [span("front", 2)])], removed: [] }).success).toBe(true);
    expect(seamEditsSchema.safeParse({ added: [seam("x", [], [span("front", 2)])], removed: [] }).success).toBe(false);
    expect(seamEditsSchema.safeParse({ added: [seam("x", [span("free-1", 1, 0, 2)], [span("front", 2)])], removed: [] }).success).toBe(false);
  });
});
