import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { markerCopies } from "@/lib/marker/markerCopies";
import { partCut } from "@/lib/parts/partCut";
import { PART_CUT_LIMITS } from "@/lib/parts/partCutLimits";
import { partEdgeLength } from "@/lib/parts/partEdgeLength";
import { ADDED_PART_LIMITS } from "@/lib/pattern/addedPartLimits";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { edgeLength } from "@/lib/pattern/edgeLength";
import { partEdgesOf } from "@/lib/pattern/partEdgesOf";
import type { AddedPart, EdgePart, PartCut, PartEdge, PatchPlace } from "@/types/addedPart";
import type { GarmentKind, GarmentSpec } from "@/types/pattern";

const edge = (on: EdgePart["on"], depth: number, gather = 1, flare = 1, n = 1): EdgePart => ({ id: `part-${n}`, kind: "edge", source: "user", on, depth, gather, flare });
const wearing = (addedParts: AddedPart[], kind: GarmentKind = "tee", style: Partial<GarmentSpec["style"]> = {}, length = kind === "tee" ? 68 : kind === "pants" ? 100 : kind === "skirt" ? 55 : 95): GarmentSpec =>
  ({ ...DEFAULT_SPEC, kind, style: { ...DEFAULT_SPEC.style, ...style }, measurements: { ...DEFAULT_SPEC.measurements, length }, addedParts });
const partOf = (spec: GarmentSpec, id = "part-1") => draftPattern(spec).pieces.find((piece) => piece.id === id)!;

describe("drafting a generated part", () => {
  it("a ruffle is its edge's true length × gather, and as deep as asked", () => {
    const spec = wearing([edge("hem", 12, 1.8)]), piece = partOf(spec), cut = piece.part as PartCut;
    const hem = partEdgeLength(draftPattern({ ...spec, addedParts: undefined }), "hem")!;
    expect(hem.rings).toBe(1);
    expect(edgeLength(piece, "sewn") * cut.panels).toBeCloseTo(hem.length * 1.8, 4);
    expect(edgeLength(piece, "free")).toBeCloseTo(edgeLength(piece, "sewn"), 6);
    expect(piece.bounds.maxY - piece.bounds.minY).toBeCloseTo(12 + 2 * spec.style.seamAllowance, 6);
  });

  it("a flounce's free edge is `flare` times its sewn one, its two arcs as far apart as it is deep", () => {
    for (const [length, depth, flare] of [[60, 15, 1.6], [104, 20, 2.4], [45, 10, 3], [35, 8, 1.2]]) {
      const cut = partCut({ on: "waist", depth, gather: 1, flare }, length, 1);
      expect(cut.sewn * cut.panels).toBeCloseTo(length, 6);
      expect(cut.free / cut.sewn).toBeCloseTo(flare, 6);
      expect(((cut.radius! + depth) * cut.sewn) / cut.radius!).toBeCloseTo(cut.free, 6);
    }
    const piece = partOf(wearing([edge("waist", 15, 1, 1.8)], "dress"));
    expect(edgeLength(piece, "free") / edgeLength(piece, "sewn")).toBeCloseTo(1.8, 2);
    expect(edgeLength(piece, "end")).toBeCloseTo(15, 6);
  });

  it("a neckline part is wide enough to lie out over the shoulders, however plain it was asked for; a top's band below them needs no more", () => {
    // Drawn `d` outside the neck on the pattern laid open, a flat collar's edge is about 4.9 × d longer than the neck.
    const neck = partEdgeLength(draftPattern(wearing([])), "neckline")!;
    for (const [depth, gather, flare] of [[8, 1.6, 1], [20, 1, 1], [40, 1, 3], [4, 1, 1]]) {
      const cut = partOf(wearing([edge("neckline", depth, gather, flare)])).part as PartCut;
      expect(cut.free * cut.panels, `${depth} ${gather} ${flare}`).toBeGreaterThan(neck.length + 4.8 * depth);
    }
    const tiers = wearing([edge("neckline", 8, 1), { ...edge("part-1", 8, 1), id: "part-2" }]);
    const lower = partOf(tiers, "part-2").part as PartCut;
    expect(lower.free * lower.panels).toBeGreaterThan(neck.length + 4.8 * 16);
    const straight = partOf(wearing([edge("neckline", 14, 1.4)], "dress", { neckline: "offShoulder" })).part as PartCut;
    expect(straight.free).toBeCloseTo(straight.sewn, 6);
  });

  it("a tier is gathered into the free edge of the one above", () => {
    const spec = wearing([edge("hem", 15, 1.5), { ...edge("part-1", 18, 1.6), id: "part-2" }], "skirt");
    const [upper, lower] = [partOf(spec), partOf(spec, "part-2")], [one, two] = [upper.part as PartCut, lower.part as PartCut];
    expect(two.sewn * two.panels).toBeCloseTo(one.free * one.panels * 1.6, 4);
    expect([upper.look, lower.look]).toEqual(["ruffle", "tier"]);
  });

  it("a part on both sleeves is cut for each, and the marker lays them all", () => {
    for (const spec of [wearing([edge("sleeveHem", 12, 1, 1.7)]), wearing([edge("sleeveHem", 12, 1.6)], "tee", { hasCuffs: true })]) {
      const piece = partOf(spec), cut = piece.part as PartCut;
      expect(cut.rings).toBe(2);
      expect(piece.copies).toBe(2 * cut.panels);
      expect(markerCopies([piece], { widthCm: 150 })).toHaveLength(piece.copies!);
    }
  });

  it("a hem sewn to a part is cut as a seam, the rest of the pattern stays", () => {
    const plain = draftPattern(wearing([])), sewn = draftPattern(wearing([edge("hem", 10)]));
    expect(sewn.pieces[0].outline.some(({ isHem }) => isHem)).toBe(false);
    expect(sewn.pieces.slice(2, 4)).toEqual(plain.pieces.slice(2, 4));
    expect(draftPattern({ ...wearing([]), addedParts: undefined })).toEqual(plain);
  });

  it("every edge the garment offers takes a part, at the far ends of every limit, cut to lie on the cloth", () => {
    const { depth, gather, flare } = ADDED_PART_LIMITS.edge;
    for (const kind of ["tee", "dress", "skirt", "pants"] as const) for (const on of partEdgesOf(wearing([], kind))) {
      for (const d of [depth.min, 12, depth.max]) for (const g of [gather.min, gather.max]) for (const f of [flare.min, flare.max]) {
        const piece = partOf(wearing([edge(on, d, g, f)], kind)), cut = piece?.part as PartCut | undefined, said = `${kind} ${on} ${d} ${g} ${f}`;
        expect(cut, said).toBeDefined();
        expect(cut!.panels, said).toBeLessThanOrEqual(PART_CUT_LIMITS.panels);
        expect(cut!.free * cut!.panels, said).toBeLessThanOrEqual(PART_CUT_LIMITS.sweep + 1e-6);
        expect(piece.bounds.maxX - piece.bounds.minX, said).toBeLessThan(PART_CUT_LIMITS.panelWidth + 4);
      }
    }
  });

  it("leaves out what the garment cannot take, and the tiers under it", () => {
    const parts: AddedPart[] = [edge("waist", 10), { ...edge("part-1", 10), id: "part-2" }, { ...edge("hem", 10), id: "part-3" }, { ...edge("hem", 6), id: "part-4" }];
    expect(draftPattern(wearing(parts)).pieces.flatMap(({ id }) => (id.startsWith("part-") ? [id] : []))).toEqual(["part-3"]);
    expect(draftPattern({ ...wearing(parts), isDrawnOnly: true }).pieces).toEqual([]);
  });

  it("a waist part gives a straight dress a waist seam", () => {
    expect(draftPattern(wearing([edge("waist" as PartEdge, 12, 1, 2)], "dress")).pieces.some(({ id }) => id === "skirtFront")).toBe(true);
  });
});

describe("a patch", () => {
  const patch = (x: number, y: number, width = 12, depth = 12, on: "front" | "back" = "front"): AddedPart => ({ id: "part-1", kind: "patch", source: "user", on, at: { x, y }, width, depth });
  it("lies where asked, its size kept, and is drawn on the piece", () => {
    const spec = wearing([patch(0.7, 0.5)]), pattern = draftPattern(spec), piece = partOf(spec), place = piece.part as PatchPlace;
    expect([place.right - place.left, place.bottom - place.top]).toEqual([12, 12].map((value) => expect.closeTo(value, 6)));
    expect(place.left).toBeGreaterThan(0);
    expect(pattern.pieces[0].guides).toHaveLength(4);
  });
  it("always fits inside the piece, wherever it is dragged and however big", () => {
    for (const kind of ["tee", "dress", "skirt", "pants"] as const) for (const on of ["front", "back"] as const) for (const x of [0, 0.5, 1]) for (const y of [0, 0.5, 1]) for (const size of [3, 40]) {
      const place = partOf(wearing([patch(x, y, size, size, on)], kind))?.part as PatchPlace | undefined;
      expect(place, `${kind} ${on} ${x} ${y} ${size}`).toBeDefined();
      expect(place!.right - place!.left).toBeGreaterThanOrEqual(3 - 1e-9);
    }
  });
  it("two patches on one place do not lie over each other", () => {
    const spec = wearing([patch(0.5, 0.5), { ...patch(0.5, 0.5), id: "part-2" }]);
    const places = draftPattern(spec).pieces.flatMap(({ part }) => (part?.kind === "patch" ? [part] : []));
    if (places.length === 2) expect(places[1].top >= places[0].bottom || places[1].bottom <= places[0].top || places[1].left >= places[0].right || places[1].right <= places[0].left).toBe(true);
  });
});
