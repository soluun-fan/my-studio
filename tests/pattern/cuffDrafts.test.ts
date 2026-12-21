import { describe, expect, it } from "vitest";
import { buildSewingSteps } from "@/app/(main)/studio/_features/buildSewingSteps";
import { readSpecParams } from "@/app/(main)/studio/_features/readSpecParams";
import { DEFAULT_SPEC } from "@/lib/constants";
import { sewingText } from "@/lib/i18n/en/sewingText";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { RIB_CUFF } from "@/lib/pattern/ribCuff";
import { studioSpecHref } from "@/lib/pattern/studioSpecHref";
import type { GarmentSpec } from "@/types/pattern";

const cuffed = (spec: GarmentSpec = DEFAULT_SPEC): GarmentSpec => ({ ...spec, style: { ...spec.style, hasCuffs: true } });
const pieceOf = (spec: GarmentSpec, id: string) => draftPattern(spec).pieces.find((piece) => piece.id === id);
const dimension = (spec: GarmentSpec, id: string, kind: string) => pieceOf(spec, id)!.dimensions.find((d) => d.kind === kind)!.value;

describe("rib cuffs on the tee (photo plan E1)", () => {
  it("a tee without them is today's tee to the bit", () => {
    expect(draftPattern({ ...DEFAULT_SPEC, style: { ...DEFAULT_SPEC.style, hasCuffs: false } })).toEqual(draftPattern(DEFAULT_SPEC));
    expect(pieceOf(DEFAULT_SPEC, "cuff")).toBeUndefined();
  });

  it("a pair of folded strips, 80 % of a long sleeve's hem round (90 % of a short one's) and finished 5 cm deep", () => {
    const long = cuffed({ ...DEFAULT_SPEC, measurements: { ...DEFAULT_SPEC.measurements, sleeve: 58 } });
    const hemOf = (spec: GarmentSpec) => { const { outline } = pieceOf(spec, "sleeve")!; return outline[2].to.x - outline[3].to.x; };
    expect(pieceOf(cuffed(), "cuff")!.cut).toBe("pair");
    expect(dimension(cuffed(), "cuff", "bandLength")).toBeCloseTo(hemOf(cuffed()) * RIB_CUFF.shortShare, 6);
    expect(dimension(long, "cuff", "bandLength")).toBeCloseTo(hemOf(long) * RIB_CUFF.share, 6);
    expect(dimension(cuffed(), "cuff", "bandWidth")).toBeCloseTo(RIB_CUFF.finished * 2, 6);
  });

  it("the sleeve stops short by the cuff's depth, keeping 10 cm below its cap, its hem a seam instead of turned up", () => {
    const long = { ...DEFAULT_SPEC, measurements: { ...DEFAULT_SPEC.measurements, sleeve: 58 } };
    expect(dimension(long, "sleeve", "length") - dimension(cuffed(long), "sleeve", "length")).toBeCloseTo(RIB_CUFF.finished, 6);
    expect(dimension(cuffed(), "sleeve", "length") - dimension(cuffed(), "sleeve", "cap")).toBeGreaterThanOrEqual(RIB_CUFF.minUnderarm - 1e-9);
    expect(pieceOf(cuffed(), "sleeve")!.outline.some(({ isHem }) => isHem)).toBe(false);
    expect(pieceOf(DEFAULT_SPEC, "sleeve")!.outline.some(({ isHem }) => isHem)).toBe(true);
  });

  it("lies on the sheet under the neckband, clear of every other piece", () => {
    const { pieces } = draftPattern(cuffed());
    const box = (p: (typeof pieces)[number]) => ({ x0: p.origin.x, y0: p.origin.y, x1: p.origin.x + p.bounds.maxX - p.bounds.minX, y1: p.origin.y + p.bounds.maxY - p.bounds.minY });
    for (const [i, a] of pieces.entries()) for (const b of pieces.slice(i + 1)) {
      const [p, q] = [box(a), box(b)];
      expect(p.x1 <= q.x0 || q.x1 <= p.x0 || p.y1 <= q.y0 || q.y1 <= p.y0).toBe(true);
    }
  });

  it("a dress never has them; the sewing steps and studio links know them", () => {
    expect(pieceOf(cuffed({ ...DEFAULT_SPEC, kind: "dress" }), "cuff")).toBeUndefined();
    expect(buildSewingSteps(cuffed(), sewingText, "halfFold").map(({ title }) => title)).toContain(sewingText.steps.cuffs.title);
    const params = Object.fromEntries(new URL(studioSpecHref(cuffed()), "http://x").searchParams);
    expect(readSpecParams(params)?.style.hasCuffs).toBe(true);
  });
});

describe("bishop and bell sleeves and their cuffs", () => {
  const styled = (sleeveStyle: "bell" | "bishop", sleeve = 58, hasCuffs = false): GarmentSpec =>
    ({ ...DEFAULT_SPEC, measurements: { ...DEFAULT_SPEC.measurements, sleeve }, style: { ...DEFAULT_SPEC.style, sleeveStyle, hasCuffs } });
  const hemOf = (spec: GarmentSpec) => { const { outline } = pieceOf(spec, "sleeve")!; return outline[2].to.x - outline[3].to.x; };

  it("a bishop always has cuffs, about half its hem round on a long sleeve, so its hem gathers into them", () => {
    const bishop = styled("bishop");
    expect(pieceOf(bishop, "cuff")).toBeDefined();
    expect(hemOf(bishop) / dimension(bishop, "sleeve", "bicep")).toBeCloseTo(0.9, 6);
    const gathers = hemOf(bishop) / dimension(bishop, "cuff", "bandLength");
    expect(gathers).toBeGreaterThan(1.7);
    expect(gathers).toBeLessThan(2.4);
    expect(buildSewingSteps(bishop, sewingText, "halfFold").map(({ title }) => title)).toContain(sewingText.steps.cuffsBishop.title);
  });

  it("a bell never has cuffs, even when asked: it hangs open", () => {
    expect(pieceOf(styled("bell", 58, true), "cuff")).toBeUndefined();
    expect(draftPattern(styled("bell", 58, true))).toEqual(draftPattern(styled("bell", 58)));
  });
});
