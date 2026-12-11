import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { designGarment } from "@/lib/garment/designGarment";
import { flattenOutline } from "@/lib/pattern/flattenOutline";
import { polylineLength } from "@/lib/pattern/polylineLength";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { calcBodiceBlock } from "@/lib/pattern/calcBodiceBlock";
import { draftBodice } from "@/lib/pattern/draftBodice";
import { necklineSeamLength } from "@/lib/pattern/necklineSeamLength";
import { seamMismatch } from "@/lib/pattern/seamMismatch";
import type { GarmentSpec, Neckline, PieceId, StyleOptions } from "@/types/pattern";

const dress = (style: Partial<StyleOptions>): GarmentSpec => ({
  kind: "dress",
  measurements: { ...DEFAULT_SPEC.measurements, waist: 74, length: 100 },
  style: { ...DEFAULT_SPEC.style, ...style },
});
const mannequin = buildMannequin({ measurements: dress({}).measurements, mannequin: { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" } });
const pieceOf = (spec: GarmentSpec, id: PieceId) => draftPattern(spec).pieces.find((piece) => piece.id === id);
/** Length (cm) of a piece's segments tagged `edge`, walked from its start. */
const edgeLength = (spec: GarmentSpec, id: PieceId, edge: string) => {
  const piece = pieceOf(spec, id)!;
  let from = piece.start, total = 0;
  for (const segment of piece.outline) {
    if (segment.edge === edge) total += polylineLength(flattenOutline(from, [segment]).points);
    from = segment.to;
  }
  return total;
};

describe("dress necklines", () => {
  const necklines: Neckline[] = ["crew", "vneck", "scoop", "square", "boat"];

  it("keep the front and back shoulder seams the same length, however wide the neck opens", () => {
    const block = calcBodiceBlock(dress({}));
    for (const neckline of necklines) {
      expect(seamMismatch(draftBodice(block, "front", neckline), draftBodice(block, "back", neckline)), neckline).toBeLessThan(0.3);
    }
  });

  it("open wider and longer than the crew neck, so their band is longer", () => {
    const neck = (neckline: Neckline) => draftPattern(dress({ neckline })).necklineLength;
    for (const neckline of ["scoop", "square", "boat"] as const) expect(neck(neckline), neckline).toBeGreaterThan(neck("crew") + 4);
    const block = calcBodiceBlock(dress({ neckline: "boat" }));
    expect(necklineSeamLength(draftBodice(block, "front", "boat"))).toBeGreaterThan(necklineSeamLength(draftBodice(calcBodiceBlock(dress({})), "front", "crew")));
  });
});

describe("off-shoulder dress (D-37)", () => {
  const spec = dress({ neckline: "offShoulder" });
  const pattern = draftPattern(spec);

  it("has no shoulder, neck or armhole, and a top band shorter than the edge it holds", () => {
    expect(pattern.armholeLength).toBe(0);
    expect(edgeLength(spec, "front", "shoulder") + edgeLength(spec, "front", "armhole") + edgeLength(spec, "front", "neck")).toBe(0);
    expect(pattern.pieces.some(({ id }) => id === "neckband")).toBe(false);
    expect(pattern.neckbandLength).toBeCloseTo(pattern.necklineLength * 0.85, 1);
  });

  it("is sewn at the sides only, its top edge banded all round", () => {
    const design = designGarment(spec, pattern, mannequin);
    const seams = design.seams.map(({ a, b }) => `${a.join(".")}-${b.join(".")}`);
    expect(seams.some((seam) => seam.includes("shoulder"))).toBe(false);
    expect(design.pieces.map(({ key }) => key)).toContain("topBand");
    expect(seams.filter((seam) => seam.startsWith("topBand.part"))).toHaveLength(4);
  });
});

describe("waist-seam dress (D-39) and sash (D-38)", () => {
  it("sews a skirt whose top matches the bodice waist (flared, straight) or gathers 1.8 times it into the waist", () => {
    for (const skirt of ["straight", "flared", "gathered"] as const) {
      // A straight skirt is cut on its own only under a sash; without one the dress is one piece to the hem.
      const spec = dress({ skirt, hasSash: skirt === "straight" });
      const ratio = edgeLength(spec, "skirtBack", "top") / edgeLength(spec, "back", "waist");
      expect(ratio, skirt).toBeCloseTo(skirt === "gathered" ? 1.8 : 1, 1);
    }
  });

  it("flares the hem far wider than the straight skirt", () => {
    expect(edgeLength(dress({ skirt: "flared" }), "skirtBack", "hem")).toBeGreaterThan(1.5 * edgeLength(dress({ skirt: "straight", hasSash: true }), "skirtBack", "hem"));
  });

  it("keeps the dress's length: the bodice stops at the waist and the skirt runs on to the hem", () => {
    const block = calcBodiceBlock(dress({}));
    const skirt = pieceOf(dress({ skirt: "flared" }), "skirtBack")!;
    expect(skirt.dimensions.find(({ kind }) => kind === "length")!.value).toBeCloseTo(block.length - block.waistLevel, 5);
  });

  it("joins bodice and skirt at the waist in 3D, hems only the skirt, and rings the waist with the sash", () => {
    const spec = dress({ skirt: "gathered", hasSash: true, neckline: "scoop" });
    const design = designGarment(spec, draftPattern(spec), mannequin);
    const edge = (piece: string, name: string) => design.pieces.find(({ key }) => key === piece)?.edges.find((candidate) => candidate.name === name);
    for (const { a, b } of design.seams) {
      expect(edge(...a), a.join(".")).toBeDefined();
      expect(edge(...b), b.join(".")).toBeDefined();
    }
    const waist = design.seams.filter(({ a }) => a[1].startsWith("waist"));
    expect(waist.map(({ a, b }) => `${a.join(".")}-${b.join(".")}`).sort()).toEqual([
      "back.waistLeft-skirtBack.topLeft", "back.waistRight-skirtBack.topRight", "front.waistLeft-skirtFront.topLeft", "front.waistRight-skirtFront.topRight",
    ]);
    // Each half of the waist runs out from the centre, like the skirt top it is sewn to.
    for (const { a, b } of waist) {
      const [bodice, skirt] = [edge(...a)!.points, edge(...b)!.points];
      expect(Math.abs(bodice[0].x), a.join(".")).toBeLessThan(0.001);
      expect(Math.sign(bodice.at(-1)!.x)).toBe(Math.sign(skirt.at(-1)!.x));
    }
    expect(design.pieces.find(({ key }) => key === "front")!.hems).toEqual([]);
    const sash = design.pieces.find(({ key }) => key === "sash")!;
    expect(sash.elasticLength).toBeLessThanOrEqual(polylineLength(sash.edges[0].points));
    expect(draftPattern(spec).pieces.find(({ id }) => id === "sash")!.dimensions[0].value).toBe(spec.measurements.waist + 90);
  });

  it("leaves the tee's own edges as they were", () => {
    const design = designGarment(DEFAULT_SPEC, draftPattern(DEFAULT_SPEC), mannequin);
    expect(design.pieces.find(({ key }) => key === "front")!.edges.map(({ name }) => name)).toEqual([
      "neckLeft", "shoulderLeft", "armholeTopLeft", "armholeLowLeft", "sideLeft", "hem", "sideRight", "armholeLowRight", "armholeTopRight", "shoulderRight", "neckRight",
    ]);
  });
});
