import { describe, expect, it } from "vitest";
import { buildSewingSteps } from "@/app/(main)/studio/_features/buildSewingSteps";
import { patternChecks } from "@/app/(main)/studio/_features/patternChecks";
import { DEFAULT_SPEC } from "@/lib/constants";
import { sewingText } from "@/lib/i18n/en/sewingText";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { edgeLength } from "@/lib/pattern/edgeLength";
import { flattenOutline } from "@/lib/pattern/flattenOutline";
import { polylineLength } from "@/lib/pattern/polylineLength";
import { RAGLAN } from "@/lib/pattern/raglan";
import type { GarmentSpec, Neckline } from "@/types/pattern";

const raglan = (neckline: Neckline = "crew", sleeve = DEFAULT_SPEC.measurements.sleeve): GarmentSpec =>
  ({ ...DEFAULT_SPEC, measurements: { ...DEFAULT_SPEC.measurements, sleeve }, style: { ...DEFAULT_SPEC.style, neckline, sleeveStyle: "raglan" } });
const setIn = (spec: GarmentSpec): GarmentSpec => ({ ...spec, style: { ...spec.style, sleeveStyle: "setIn" } });
const pieceOf = (spec: GarmentSpec, id: string) => draftPattern(spec).pieces.find((piece) => piece.id === id)!;
/** The length (cm) of a run of a piece's outline segments, `from` up to (not including) `to`. */
const runLength = (spec: GarmentSpec, id: string, from: number, to: number) => {
  const { start, outline } = pieceOf(spec, id);
  return polylineLength(flattenOutline(from === 0 ? start : outline[from - 1].to, outline.slice(from, to)).points);
};

describe.each(["crew", "vneck"] as const)("a raglan tee, %s neck (photo plan E1)", (neckline) => {
  it("its bodices have no shoulder: the neckline stops short of the neck point and a raglan edge runs down to the underarm", () => {
    for (const id of ["front", "back"]) {
      const bodice = pieceOf(raglan(neckline), id), plain = pieceOf(setIn(raglan(neckline)), id);
      expect(bodice.outline.some(({ edge }) => edge === "shoulder")).toBe(false);
      expect(edgeLength(plain, "neck") - edgeLength(bodice, "neck")).toBeCloseTo(RAGLAN.neck[id as "front" | "back"], 1);
      // It ends where the set-in armhole does, at the underarm.
      const end = bodice.outline.findLast(({ edge }) => edge === "raglan")!.to, underarm = plain.outline.find(({ edge }) => edge === "armhole")!.to;
      expect(Math.hypot(end.x - underarm.x, end.y - underarm.y)).toBeLessThan(1e-9);
    }
  });

  it("each sleeve edge is its bodice's raglan seam plus a little ease, and its top carries the neckline on, so the band is unchanged", () => {
    const pattern = draftPattern(raglan(neckline));
    const [back, front] = [runLength(raglan(neckline), "sleeve", 0, 2), runLength(raglan(neckline), "sleeve", 3, 5)];
    expect(back - edgeLength(pieceOf(raglan(neckline), "back"), "raglan")).toBeCloseTo(RAGLAN.ease / 2, 1);
    expect(front - edgeLength(pieceOf(raglan(neckline), "front"), "raglan")).toBeCloseTo(RAGLAN.ease / 2, 1);
    expect(runLength(raglan(neckline), "sleeve", 2, 3)).toBeCloseTo(RAGLAN.neck.front + RAGLAN.neck.back, 6);
    expect(pattern.necklineLength).toBeCloseTo(draftPattern(setIn(raglan(neckline))).necklineLength, 1);
    expect(pattern.neckbandLength).toBeCloseTo(draftPattern(setIn(raglan(neckline))).neckbandLength, 1);
    expect(patternChecks(pattern, "jersey").isCapEaseOk).toBe(true);
  });
});

describe("raglan sleeves", () => {
  it("reach as far down the arm from the shoulder tip as a set-in sleeve, short or long", () => {
    for (const sleeve of [22, 58]) {
      const length = (spec: GarmentSpec) => pieceOf(spec, "sleeve").dimensions.find(({ kind }) => kind === "length")!.value;
      expect(length(raglan("crew", sleeve))).toBeCloseTo(length(setIn(raglan("crew", sleeve))), 6);
    }
  });

  it("are sewn on before the neckline, with no shoulder seam to sew", () => {
    const titles = buildSewingSteps(raglan(), sewingText, "halfFold").map(({ title }) => title);
    expect(titles).not.toContain(sewingText.steps.shoulders.title);
    expect(titles.indexOf(sewingText.steps.sleevesRaglan.title)).toBeLessThan(titles.indexOf(sewingText.steps.crew.title));
  });

  it("give way to set-in ones under a collar, which is drafted on the set-in neckline", () => {
    const collared = (spec: GarmentSpec): GarmentSpec => ({ ...spec, style: { ...spec.style, collar: "polo" } });
    expect(draftPattern(collared(raglan()))).toEqual(draftPattern(collared(setIn(raglan()))));
  });
});
