import { BufferGeometry, Float32BufferAttribute } from "three";
import { describe, expect, it } from "vitest";
import { beltPlateGeometry } from "@/app/(main)/studio/_features/beltPlateGeometry";
import { beltTieTurn } from "@/app/(main)/studio/_features/beltTieTurn";
import { buildSewingSteps } from "@/app/(main)/studio/_features/buildSewingSteps";
import { clothSpecKey } from "@/app/(main)/studio/_features/clothSpecKey";
import { leatherBeltOf } from "@/app/(main)/studio/_features/leatherBeltOf";
import { readSpecParams } from "@/app/(main)/studio/_features/readSpecParams";
import { sashKnotGeometry } from "@/app/(main)/studio/_features/sashKnotGeometry";
import { sashKnotPlace } from "@/app/(main)/studio/_features/sashKnotPlace";
import { specSchema } from "@/app/(main)/studio/_features/specSchema";
import { DEFAULT_SPEC } from "@/lib/constants";
import { sewingText } from "@/lib/i18n/en/sewingText";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { sashPatternOf } from "@/lib/pattern/sashPatternOf";
import { studioSpecHref } from "@/lib/pattern/studioSpecHref";
import { withSashLook } from "@/lib/pattern/withSashLook";
import { beltKindOfPhoto } from "@/lib/photo/beltKindOfPhoto";
import { sashNotions } from "@/lib/trims/sashNotions";
import type { GarmentSpec } from "@/types/pattern";
import type { BeltKind, BeltTie, SashPattern } from "@/types/style";

const deel: GarmentSpec = (() => { const spec = applyGarmentKind(DEFAULT_SPEC, "deel"); return { ...spec, style: { ...spec.style, hasSash: true, sashWidth: "wide" } }; })();
const dress: GarmentSpec = (() => { const spec = applyGarmentKind(DEFAULT_SPEC, "dress"); return { ...spec, style: { ...spec.style, hasSash: true } }; })();
const throughLink = (spec: GarmentSpec) => readSpecParams(Object.fromEntries(new URL(studioSpecHref(spec), "http://x").searchParams));
const sashOf = (spec: GarmentSpec) => draftPattern(spec).pieces.find(({ id }) => id === "sash")!;
const sizeOf = (spec: GarmentSpec, kind: "bandLength" | "bandWidth") => sashOf(spec).dimensions.find((size) => size.kind === kind)!.value;

describe("the belt's look (D-91)", () => {
  const kinds: (BeltKind | null)[] = [null, "plates", "leather", "cord", "corset"];
  it.each(kinds)("keeps a %s belt with its knot place and sash cloth through the saved design and the studio link", (kind) => {
    const spec = withSashLook(deel, { kind, tie: "right", pattern: "khee" });
    expect(spec.style.beltKind).toBe(kind ?? undefined);
    expect(specSchema.parse(JSON.parse(JSON.stringify(spec))).style).toMatchObject({ beltTie: "right", ...(kind && { beltKind: kind }) });
    const back = throughLink(spec)!;
    expect(back.style.beltKind).toBe(kind ?? undefined);
    expect(back.style.beltTie).toBe("right");
    expect(sashPatternOf(back)).toBe("khee");
  });

  it("reads every sash cloth back from its piece's print, хээ as the алхан meander", () => {
    for (const pattern of ["plain", "brocade", "embroidered", "striped", "khee"] as SashPattern[]) expect(sashPatternOf(withSashLook(deel, { pattern }))).toBe(pattern);
    expect(withSashLook(deel, { pattern: "khee" }).prints?.pieces?.sash?.print).toBe("meander");
  });

  it("keeps the left side as no choice, and takes a kind back to the wound sash without touching the design it was given", () => {
    const right = withSashLook(deel, { kind: "leather", tie: "back" });
    expect(withSashLook(right, { tie: "left" }).style.beltTie).toBeUndefined();
    expect(withSashLook(right, { kind: null }).style.beltKind).toBeUndefined();
    expect(right.style).toMatchObject({ beltKind: "leather", beltTie: "back" });
  });

  it("never changes what is draped: the cloth's key ignores the kind, the knot place and the sash cloth, not its width", () => {
    const key = clothSpecKey(deel);
    for (const kind of ["plates", "leather", "cord", "corset"] as BeltKind[]) for (const tie of ["right", "front", "back", "tucked"] as BeltTie[]) {
      expect(clothSpecKey(withSashLook(deel, { kind, tie, pattern: "brocade" }))).toBe(key);
    }
    expect(clothSpecKey({ ...deel, style: { ...deel.style, sashWidth: "medium" } })).not.toBe(key);
  });

  it("cuts a deel's бүс three waists long plus two 45 cm tails, folded double; a dress's tie stays one waist plus its tails", () => {
    expect(sizeOf(deel, "bandLength")).toBeCloseTo(3 * deel.measurements.waist + 90, 5);
    expect(sizeOf(deel, "bandWidth")).toBe(28);
    expect(sizeOf(dress, "bandLength")).toBeCloseTo(dress.measurements.waist + 90, 5);
  });

  it("gives a deel with a sash its making step, and lists a leather or silver belt to buy", () => {
    const titles = (spec: GarmentSpec) => buildSewingSteps(spec, sewingText, "halfFold").map(({ title }) => title);
    expect(titles(deel)).toContain(sewingText.deelSash.title);
    expect(titles({ ...deel, style: { ...deel.style, hasSash: false } })).not.toContain(sewingText.deelSash.title);
    const names = { leather: "L", plates: "P" };
    expect(sashNotions(withSashLook(deel, { kind: "plates" }), names)).toEqual([expect.objectContaining({ kind: "strap", name: "P", widthCm: 14, isBought: true })]);
    expect(sashNotions(withSashLook(deel, { kind: "cord" }), names)).toEqual([]);
    expect(sashNotions(deel, names)).toEqual([]);
  });

  it("draws only a leather or plated belt's sash as leather", () => {
    expect(leatherBeltOf("sash", withSashLook(deel, { kind: "plates" }).style)).toBe("plates");
    expect(leatherBeltOf("deelBody", withSashLook(deel, { kind: "leather" }).style)).toBeNull();
    expect(leatherBeltOf("sash", deel.style)).toBeNull();
  });
});

describe("the belt in 3D (D-91)", () => {
  /** A ring of sash round (0, 1, 0.1): radius 0.15, 0.08 high. */
  const ring = new BufferGeometry().setAttribute("position", new Float32BufferAttribute([0.96, 1.04].flatMap((y) => Array.from({ length: 64 }, (_, k) => [0.15 * Math.cos((k / 64) * 2 * Math.PI), y, 0.1 + 0.15 * Math.sin((k / 64) * 2 * Math.PI)]).flat()), 3));
  const folds = { isAcrossV: true, from: -0.08, to: 0, plies: 3 };

  it("ties the knot on the side, front or back chosen, and none for ends tucked in", () => {
    const at = (tie: BeltTie) => sashKnotPlace(ring, folds, beltTieTurn(tie)!)!.at;
    expect(at("left")[0]).toBeGreaterThan(0.12);
    expect(at("right")[0]).toBeLessThan(-0.12);
    expect(at("front")[2]).toBeGreaterThan(0.24);
    expect(at("back")[2]).toBeLessThan(-0.04);
    expect(beltTieTurn("tucked")).toBeNull();
    expect(beltTieTurn()).toBe(beltTieTurn("left"));
  });

  it("builds a knot with its wrap over the lump, and silver plates a plate's size on a broad sash", () => {
    const knot = sashKnotGeometry(0.14);
    knot.computeBoundingBox();
    expect(knot.getAttribute("trim").count).toBe(knot.getAttribute("position").count);
    // Owner, 2026-12-23: "do we really need this huge knot": a small flat knot, still standing clear of the sash (was over 3 cm).
    expect(knot.boundingBox!.max.z).toBeGreaterThan(0.015);
    const size = (geometry: BufferGeometry) => { geometry.computeBoundingBox(); return geometry.boundingBox!.max.x - geometry.boundingBox!.min.x; };
    expect(size(beltPlateGeometry(0.14, false))).toBeLessThanOrEqual(0.05);
    expect(size(beltPlateGeometry(0.14, true))).toBeGreaterThan(size(beltPlateGeometry(0.14, false)));
  });
});

describe("the belt from a photo (D-91)", () => {
  it("reads a silver buckled belt on a deel as the мөнгөн бүс, leaving its strap undyed when the silver is its own colour", () => {
    expect(beltKindOfPhoto("leather_buckle", true, "#c8c6c0", null)).toEqual({ kind: "plates", isSilverMain: true });
    expect(beltKindOfPhoto("leather_buckle", true, "#3a2a20", "#d0cfca")).toEqual({ kind: "plates", isSilverMain: false });
    expect(beltKindOfPhoto("leather_buckle", true, "#6b4429", "#2a2a2a")).toEqual({ kind: "leather", isSilverMain: false });
    expect(beltKindOfPhoto("leather_buckle", false, "#c8c6c0", null)).toEqual({ kind: "leather", isSilverMain: false });
    expect(beltKindOfPhoto("sash", true, "#c8c6c0", null)).toEqual({ isSilverMain: false });
    expect(beltKindOfPhoto("cord_tassels", true, null, null).kind).toBe("cord");
  });
});
