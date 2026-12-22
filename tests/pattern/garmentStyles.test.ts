import { describe, expect, it } from "vitest";
import { readSpecParams } from "@/app/(main)/studio/_features/readSpecParams";
import { buildSewingSteps } from "@/app/(main)/studio/_features/buildSewingSteps";
import { DEFAULT_SPEC } from "@/lib/constants";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { calcSkirtBlock } from "@/lib/pattern/calcSkirtBlock";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { flattenOutline } from "@/lib/pattern/flattenOutline";
import { polylineLength } from "@/lib/pattern/polylineLength";
import { studioSpecHref } from "@/lib/pattern/studioSpecHref";
import type { GarmentSpec, StyleOptions } from "@/types/pattern";

// D-81: skirt shapes, the flared trouser leg and the three-quarter dress sleeve.
const SKIRT = applyGarmentKind(DEFAULT_SPEC, "skirt"), PANTS = applyGarmentKind(DEFAULT_SPEC, "pants"), DRESS = applyGarmentKind(DEFAULT_SPEC, "dress");
const styled = (spec: GarmentSpec, style: Partial<StyleOptions>): GarmentSpec => ({ ...spec, style: { ...spec.style, ...style } });
const piece = (spec: GarmentSpec, id: string) => draftPattern(spec).pieces.find((candidate) => candidate.id === id)!;
/** The seam-line length (cm) of a piece's first `n` outline segments. */
const edgeLength = (spec: GarmentSpec, id: string, from: number, to: number) => {
  const { start, outline } = piece(spec, id);
  const startAt = from === 0 ? start : outline[from - 1].to;
  return polylineLength(flattenOutline(startAt, outline.slice(from, to)).points);
};
const en = getDictionary("en");
const linked = (spec: GarmentSpec) => readSpecParams(Object.fromEntries(new URLSearchParams(studioSpecHref(spec).split("?")[1])));

describe("skirt shapes (D-81)", () => {
  it("a straight skirt drafts exactly as a skirt without a shape", () => {
    expect(draftPattern(styled(SKIRT, { skirt: "straight" }))).toEqual(draftPattern(SKIRT));
  });

  it("half and full circles keep the band's quarter at the top; the full circle's hem is the wider; gathered is 1.8 times the top", () => {
    const quarter = calcSkirtBlock(SKIRT).topQuarter;
    for (const skirt of ["flared", "circle"] as const) expect(edgeLength(styled(SKIRT, { skirt }), "skirtFront", 0, 1)).toBeCloseTo(quarter, 1);
    const hem = (skirt: "flared" | "circle") => edgeLength(styled(SKIRT, { skirt }), "skirtFront", 2, 3);
    expect(hem("circle")).toBeGreaterThan(hem("flared") * 1.5);
    expect(edgeLength(styled(SKIRT, { skirt: "gathered" }), "skirtFront", 0, 1)).toBeCloseTo(quarter * 1.8, 5);
    // The band is unchanged: the same elastic edge round the waist.
    expect(piece(styled(SKIRT, { skirt: "circle" }), "waistband").outline).toEqual(piece(SKIRT, "waistband").outline);
  });

  it("a circle hangs and is levelled before a narrow hem; a gathered top is gathered before the band", () => {
    const titles = (skirt: StyleOptions["skirt"]) => buildSewingSteps(styled(SKIRT, { skirt }), en.sewing, "halfFold").map(({ title }) => title);
    expect(titles("circle")).toContain(en.sewing.skirtShapeSteps.level.title);
    const gathered = titles("gathered");
    expect(gathered.indexOf(en.sewing.skirtShapeSteps.gather.title)).toBeLessThan(gathered.indexOf(en.sewing.kindSteps.skirt[3].title));
    expect(titles(undefined)).toEqual(en.sewing.kindSteps.skirt.map(({ title }) => title));
  });

  it("travels in the link on skirts and dresses", () => {
    for (const skirt of ["flared", "gathered"] as const) expect(linked(styled(SKIRT, { skirt }))?.style.skirt).toBe(skirt);
    // A full circle drapes through itself as a skirt (221–291 crossings): offered on a dress only.
    expect(linked(styled(SKIRT, { skirt: "circle" }))?.style.skirt).toBeUndefined();
    expect(linked(styled(DRESS, { skirt: "circle" }))?.style.skirt).toBe("circle");
  });
});

describe("the flared trouser leg (D-81, ALD p.108 ref. 7)", () => {
  const width = (spec: GarmentSpec) => piece(spec, "pantsFront").dimensions.find(({ kind }) => kind === "legWidth")!.value;
  it("is 4 cm wider each side at the hem than the straight leg, and travels in the link", () => {
    expect(width(styled(PANTS, { legShape: "flared" })) - width(PANTS)).toBeCloseTo(8, 5);
    expect(linked(styled(PANTS, { legShape: "flared" }))?.style.legShape).toBe("flared");
  });

  it("is shaped in at the knee: narrower there than the straight leg", () => {
    const front = piece(styled(PANTS, { legShape: "flared" }), "pantsFront");
    const kneeSide = front.outline[1].to, kneeIn = front.outline[5].to;
    expect(front.outline[1].continues && front.outline[5].continues).toBe(true);
    const straight = piece(PANTS, "pantsFront"), hemRight = straight.outline[1].to, width0 = straight.outline[0].to;
    const straightAtKnee = width0.x + ((hemRight.x - width0.x) * kneeSide.y) / hemRight.y;
    expect(straightAtKnee - kneeSide.x).toBeCloseTo(0.5, 5);
    expect(kneeIn.x).toBeLessThan(kneeSide.x);
  });

  it("stays a drawable leg as shorts", () => {
    const shorts = styled({ ...PANTS, measurements: { ...PANTS.measurements, length: 40 } }, { legShape: "flared" });
    const ys = piece(shorts, "pantsFront").outline.slice(1, 4).map(({ to }) => to.y);
    expect(ys[0]).toBeLessThan(ys[1]);
    expect(ys[1]).toBeLessThan(ys[2]);
  });
});

describe("the three-quarter dress sleeve (D-81)", () => {
  it("is between the short and the long sleeve, and travels in the link", () => {
    const length = (dressSleeve: StyleOptions["dressSleeve"]) => piece(styled(DRESS, { dressSleeve }), "sleeve").dimensions.find(({ kind }) => kind === "length")?.value
      ?? Math.max(...piece(styled(DRESS, { dressSleeve }), "sleeve").outline.map(({ to }) => to.y));
    expect(length("threeQuarter")).toBeGreaterThan(length("short"));
    expect(length("threeQuarter")).toBeLessThan(length("long"));
    expect(linked(styled(DRESS, { dressSleeve: "threeQuarter" }))?.style.dressSleeve).toBe("threeQuarter");
  });
});
