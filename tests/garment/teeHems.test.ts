import { describe, expect, it } from "vitest";
import { specSchema } from "@/app/(main)/studio/_features/specSchema";
import { DEFAULT_SPEC } from "@/lib/constants";
import { drapedParts } from "@/lib/garment/drapedParts";
import { settleGarment } from "@/lib/garment/settleGarment";
import { readSpecParams } from "@/app/(main)/studio/_features/readSpecParams";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { studioSpecHref } from "@/lib/pattern/studioSpecHref";
import { edgeLength } from "@/lib/pattern/edgeLength";
import type { GarmentSpec, StyleOptions } from "@/types/pattern";
import { garmentCrossings } from "./garmentCrossings";

// Photo plan E1, hems: shirttail, high-low and side slits on the tee (D-54).
const MANNEQUIN = { kind: "form", gender: "female", display: "torso", pose: "relaxed" } as const;
const styled = (style: Partial<StyleOptions>): GarmentSpec => ({ ...DEFAULT_SPEC, style: { ...DEFAULT_SPEC.style, ...style } });
const pieceOf = (spec: GarmentSpec, id: "front" | "back") => draftPattern(spec).pieces.find((piece) => piece.id === id)!;
const centreLength = (spec: GarmentSpec, id: "front" | "back") => pieceOf(spec, id).dimensions.find(({ kind }) => kind === "length")!.value;

describe("tee hem styles in 2D", () => {
  it("a straight, closed hem draws exactly as a tee without a hem style", () => {
    expect(draftPattern(styled({ hem: "straight", hasSideSlits: false }))).toEqual(draftPattern(DEFAULT_SPEC));
  });

  it("every style keeps the side seams of front and back the same length, and saves", () => {
    for (const hem of ["straight", "shirttail", "highLow"] as const) for (const hasSideSlits of [false, true]) {
      const spec = styled({ hem, hasSideSlits });
      expect(Math.abs(edgeLength(pieceOf(spec, "front"), "side") - edgeLength(pieceOf(spec, "back"), "side")), `${hem} ${hasSideSlits}`).toBeLessThan(0.01);
      expect(specSchema.safeParse(spec).success).toBe(true);
    }
  });

  it("a shirttail rises 6 cm at the sides; high-low is 5 cm shorter in front and 6 cm longer at the back", () => {
    const backSide = (spec: GarmentSpec) => pieceOf(spec, "back").outline.filter(({ edge }) => edge === "side").at(-1)!.to.y;
    expect(backSide(DEFAULT_SPEC) - backSide(styled({ hem: "shirttail" }))).toBeCloseTo(6, 5);
    expect(centreLength(styled({ hem: "shirttail" }), "back")).toBeCloseTo(centreLength(DEFAULT_SPEC, "back"), 5);
    expect(centreLength(styled({ hem: "highLow" }), "front") - centreLength(DEFAULT_SPEC, "front")).toBeCloseTo(-5, 5);
    expect(centreLength(styled({ hem: "highLow" }), "back") - centreLength(DEFAULT_SPEC, "back")).toBeCloseTo(6, 5);
  });

  it("side slits leave the side seam's lowest 8 cm open, turned back like the hem", () => {
    const front = pieceOf(styled({ hasSideSlits: true }), "front");
    const slit = front.outline.find(({ edge }) => edge === "slit")!;
    expect(slit.isHem).toBe(true);
    expect(edgeLength(front, "slit")).toBeGreaterThan(7.9);
    expect(edgeLength(front, "side") + edgeLength(front, "slit")).toBeCloseTo(edgeLength(pieceOf(DEFAULT_SPEC, "front"), "side"), 1);
  });
});

describe("tee hem styles in the studio link", () => {
  it("a hem style and slits travel in the link and are read back; a level hem adds nothing", () => {
    const linked = (spec: GarmentSpec) => readSpecParams(Object.fromEntries(new URLSearchParams(studioSpecHref(spec).split("?")[1])));
    for (const hem of ["shirttail", "highLow"] as const) expect(linked(styled({ hem, hasSideSlits: true }))?.style).toMatchObject({ hem, hasSideSlits: true });
    expect(studioSpecHref(DEFAULT_SPEC)).not.toMatch(/hem=|slits=/);
    expect(readSpecParams({ fit: "regular", neckline: "crew", sleeve: "22", length: "70", hem: "wavy" })).toBeUndefined();
  });
});

describe("tee hem styles draped", () => {
  const drape = (spec: GarmentSpec) => {
    const { design, cut, mesh, positions } = settleGarment({ spec, fabric: "jersey", mannequin: MANNEQUIN });
    const parts = new Map(drapedParts(design, cut, positions).map((part) => [part.key, part.position]));
    const points = (key: string) => { const flat = Array.from(parts.get(key)!); return flat.filter((_, k) => k % 3 === 0).map((x, k) => ({ x, y: flat[k * 3 + 1] })); };
    return { design, mesh, positions, points };
  };

  it("shirttail with slits: higher at the sides than a level hem, as low at the centre; slits not sewn; nothing through anything", () => {
    // Measured against a level hem the same way: the curve drops steeply beside the side seam, so "near the side" is already below it.
    const hemAt = ({ points }: ReturnType<typeof drape>) => {
      const front = points("front"), width = Math.max(...front.map(({ x }) => Math.abs(x)));
      const lowest = (near: (x: number) => boolean) => Math.min(...front.filter(({ x }) => near(Math.abs(x))).map(({ y }) => y));
      return { centre: lowest((x) => x < 0.04), side: lowest((x) => x > width - 0.03) };
    };
    const shirttail = drape(styled({ hem: "shirttail", hasSideSlits: true })), level = hemAt(drape(DEFAULT_SPEC)), tail = hemAt(shirttail);
    const { design, mesh, positions } = shirttail, said = JSON.stringify({ level, tail });
    expect(Array.from(positions).every(Number.isFinite)).toBe(true);
    expect(design.seams.some(({ a, b }) => [a[1], b[1]].some((edge) => edge.startsWith("slit")))).toBe(false);
    expect(design.pieces.find(({ key }) => key === "front")!.hems).toEqual(["slitLeft", "hem", "slitRight"]);
    expect(tail.side - level.side, said).toBeGreaterThan(0.02);
    expect(Math.abs(tail.centre - level.centre), said).toBeLessThan(0.02);
    expect(garmentCrossings(positions, mesh.triangles)).toBe(0);
  });

  it("high-low: the back hangs well below the front, nothing through anything", () => {
    const { positions, mesh, points } = drape(styled({ hem: "highLow" }));
    expect(Array.from(positions).every(Number.isFinite)).toBe(true);
    const lowest = (key: string) => Math.min(...points(key).map(({ y }) => y));
    const said = JSON.stringify({ front: lowest("front"), back: lowest("back") });
    expect(lowest("front") - lowest("back"), said).toBeGreaterThan(0.06);
    expect(garmentCrossings(positions, mesh.triangles)).toBe(0);
  });
}, 900000);
