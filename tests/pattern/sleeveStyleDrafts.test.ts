import { describe, expect, it } from "vitest";
import { patternChecks } from "@/app/(main)/studio/_features/patternChecks";
import { readSpecParams } from "@/app/(main)/studio/_features/readSpecParams";
import { buildSewingSteps } from "@/app/(main)/studio/_features/buildSewingSteps";
import { DEFAULT_SPEC } from "@/lib/constants";
import { sewingText } from "@/lib/i18n/en/sewingText";
import { calcBodiceBlock } from "@/lib/pattern/calcBodiceBlock";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { studioSpecHref } from "@/lib/pattern/studioSpecHref";
import { styleSchema } from "@/lib/pattern/styleSchema";
import type { GarmentSpec, SleeveStyle } from "@/types/pattern";

const withSleeve = (sleeveStyle: SleeveStyle, spec: GarmentSpec = DEFAULT_SPEC): GarmentSpec => ({ ...spec, style: { ...spec.style, sleeveStyle } });
const sleeveOf = (spec: GarmentSpec) => draftPattern(spec).pieces.find(({ id }) => id === "sleeve")!;
const dimension = (spec: GarmentSpec, kind: string) => sleeveOf(spec).dimensions.find((d) => d.kind === kind)!.value;
/** The hem's width (cm): from the front underarm seam's end to the back's. */
const hemWidth = (spec: GarmentSpec) => { const { outline } = sleeveOf(spec); return outline[2].to.x - outline[3].to.x; };

describe("sleeve styles drafted on the tee (photo plan E1)", () => {
  it("set in is today's tee to the bit, and a design saved without the field still loads", () => {
    expect(draftPattern(withSleeve("setIn"))).toEqual(draftPattern(DEFAULT_SPEC));
    expect(styleSchema.safeParse(DEFAULT_SPEC.style).success).toBe(true);
    expect(styleSchema.safeParse({ ...DEFAULT_SPEC.style, sleeveStyle: "raglan" }).success).toBe(false);
  });

  it("every style keeps the sleeve's five edges, so 3D sews them alike", () => {
    for (const style of ["dropShoulder", "puff", "bell"] as const) expect(sleeveOf(withSleeve(style)).outline).toHaveLength(5);
  });

  it("a dropped shoulder runs 7 cm past the shoulder tip over a boxy body, with a deeper armhole and a flatter cap", () => {
    const dropped = calcBodiceBlock(withSleeve("dropShoulder")), setIn = calcBodiceBlock(DEFAULT_SPEC);
    expect(dropped.shoulderLength - setIn.shoulderLength).toBeCloseTo(7, 6);
    expect(dropped.armholeDepth - setIn.armholeDepth).toBeCloseTo(2.5, 6);
    // The underarm lies under the shoulder's end (at most 1 cm in), so the armhole falls from it instead of turning back in.
    for (const chest of [80, 92, 120]) {
      const block = calcBodiceBlock(withSleeve("dropShoulder", { ...DEFAULT_SPEC, measurements: { ...DEFAULT_SPEC.measurements, chest } }));
      expect(block.chestHalf).toBeGreaterThanOrEqual(block.neckWidth + Math.sqrt(block.shoulderLength ** 2 - block.shoulderDrop ** 2) - 1 - 1e-9);
    }
    expect(dimension(withSleeve("dropShoulder"), "cap")).toBeLessThan(dimension(DEFAULT_SPEC, "cap"));
    // The sleeve is shorter by what the shoulder already covers, so the hem ends where the set-in one does.
    expect(dimension(DEFAULT_SPEC, "length") - dimension(withSleeve("dropShoulder"), "length")).toBeCloseTo(7, 6);
  });

  it("a puff's cap is 7 cm higher and 16 cm longer than its armhole, and those gathers don't read as too much ease", () => {
    const puff = draftPattern(withSleeve("puff")), plain = draftPattern(DEFAULT_SPEC);
    expect(dimension(withSleeve("puff"), "cap") - dimension(DEFAULT_SPEC, "cap")).toBeCloseTo(7, 6);
    expect(puff.sleeveCapLength - puff.armholeLength - (plain.sleeveCapLength - plain.armholeLength)).toBeCloseTo(16, 1);
    expect(patternChecks(puff, "jersey").isCapEaseOk).toBe(true);
    expect(patternChecks(puff, "jersey").capEase).toBeCloseTo(patternChecks(plain, "jersey").capEase, 1);
  });

  it("a bell's hem is 1.5 times its bicep, not tapered", () => {
    const spec = withSleeve("bell");
    expect(hemWidth(spec) / dimension(spec, "bicep")).toBeCloseTo(1.5, 6);
    expect(hemWidth(DEFAULT_SPEC)).toBeLessThan(dimension(DEFAULT_SPEC, "bicep"));
  });

  it("a dress ignores a tee's sleeve style", () => {
    const dress: GarmentSpec = { ...DEFAULT_SPEC, kind: "dress" };
    expect(draftPattern(withSleeve("dropShoulder", dress))).toEqual(draftPattern(dress));
  });

  it("the sewing steps say how each sleeve goes in", () => {
    const titles = (style: SleeveStyle) => buildSewingSteps(withSleeve(style), sewingText, "halfFold").map(({ title }) => title);
    expect(titles("puff")).toContain(sewingText.steps.sleevesPuff.title);
    expect(titles("dropShoulder")).toContain(sewingText.steps.sleevesDropped.title);
    expect(titles("bell")).toContain(sewingText.steps.sleeves.title);
  });
});

describe("a studio link carries the tee's sleeve style", () => {
  it("round trips, and a set-in tee's link stays as it was", () => {
    const params = (spec: GarmentSpec) => Object.fromEntries(new URL(studioSpecHref(spec), "http://x").searchParams);
    expect(readSpecParams(params(withSleeve("puff")))?.style.sleeveStyle).toBe("puff");
    expect(params(DEFAULT_SPEC)).not.toHaveProperty("sleeveStyle");
    expect(params(withSleeve("setIn"))).not.toHaveProperty("sleeveStyle");
  });
});
