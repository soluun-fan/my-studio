import { describe, expect, it } from "vitest";
import { readSpecParams } from "@/app/(main)/studio/_features/readSpecParams";
import { pushOffBody } from "@/lib/cloth/pushOffBody";
import { DEFAULT_SPEC } from "@/lib/constants";
import { drapedParts } from "@/lib/garment/drapedParts";
import { settleGarment } from "@/lib/garment/settleGarment";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { studioSpecHref } from "@/lib/pattern/studioSpecHref";
import type { LegShape } from "@/types/legShape";
import type { GarmentSpec } from "@/types/pattern";
import { garmentCrossings } from "./garmentCrossings";

// Photo plan E1, trouser leg shape (D-56): as drafted, wide, tapered.
const PANTS = applyGarmentKind(DEFAULT_SPEC, "pants");
const shaped = (legShape?: LegShape): GarmentSpec => ({ ...PANTS, style: { ...PANTS.style, legShape } });
const legHem = (spec: GarmentSpec) => draftPattern(spec).pieces.find(({ id }) => id === "pantsFront")!.dimensions.find(({ kind }) => kind === "legWidth")!.value;
/** Deeper than this (m) under the skin, a cloth point has gone into the leg. */
const INSIDE = 0.005;

describe("trouser leg shapes in 2D and in the link", () => {
  it("a straight leg draws exactly as trousers without a leg shape", () => {
    expect(draftPattern(shaped("straight"))).toEqual(draftPattern(PANTS));
  });

  it("wide is 1.6 times the drafted hem, tapered 0.75 times, never under 15 cm a half (30 cm round)", () => {
    expect(legHem(shaped("wide")) / legHem(PANTS)).toBeCloseTo(1.6, 5);
    expect(legHem(shaped("tapered")) / legHem(PANTS)).toBeCloseTo(0.75, 5);
    const small = { ...shaped("tapered"), style: { ...shaped("tapered").style, fit: "slim" as const }, measurements: { ...PANTS.measurements, hip: 70 } };
    expect(legHem(small)).toBeGreaterThanOrEqual(15);
  });

  it("travels in the link on trousers only", () => {
    const linked = (spec: GarmentSpec) => readSpecParams(Object.fromEntries(new URLSearchParams(studioSpecHref(spec).split("?")[1])));
    for (const leg of ["wide", "tapered"] as const) expect(linked(shaped(leg))?.style.legShape).toBe(leg);
    expect(studioSpecHref(PANTS)).not.toMatch(/leg=/);
    expect(readSpecParams({ fit: "regular", neckline: "crew", sleeve: "22", length: "70", leg: "wide" })?.style.legShape).toBeUndefined();
  });
});

describe("trouser leg shapes draped on the standing figure", () => {
  const drape = (spec: GarmentSpec) => {
    const { design, cut, mesh, positions, field } = settleGarment({ spec, fabric: "jersey", mannequin: { kind: "body", gender: "female", display: "full", pose: "relaxed" } });
    const front = Array.from(drapedParts(design, cut, positions).find(({ key }) => key.startsWith("pantsFront"))!.position);
    const xs = front.filter((_, k) => k % 3 === 0), ys = front.filter((_, k) => k % 3 === 1);
    const bottom = Math.min(...ys), hemXs = xs.filter((_, k) => ys[k] < bottom + 0.03);
    const probe = positions.slice();
    let inside = 0;
    for (let i = 0; i < probe.length; i += 3) {
      const [x, y, z] = [probe[i], probe[i + 1], probe[i + 2]];
      pushOffBody(probe, i, field);
      if (Math.hypot(probe[i] - x, probe[i + 1] - y, probe[i + 2] - z) > INSIDE) inside++;
    }
    return { hemSpread: Math.max(...hemXs) - Math.min(...hemXs), crossings: garmentCrossings(positions, mesh.triangles), inside, isFinite: Array.from(positions).every(Number.isFinite) };
  };

  it("wide opens wider at the hem than as drafted, tapered closes in; each rests without crossing itself or going into the legs", () => {
    const [drafted, wide, tapered] = [drape(PANTS), drape(shaped("wide")), drape(shaped("tapered"))];
    const said = JSON.stringify({ drafted, wide, tapered });
    for (const leg of [wide, tapered]) expect([leg.isFinite, leg.crossings, leg.inside], said).toEqual([true, 0, 0]);
    expect(wide.hemSpread - drafted.hemSpread, said).toBeGreaterThan(0.02);
    expect(drafted.hemSpread - tapered.hemSpread, said).toBeGreaterThan(0.01);
  });
}, 1200000);
