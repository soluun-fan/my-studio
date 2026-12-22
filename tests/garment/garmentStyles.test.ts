import { describe, expect, it } from "vitest";
import { pushOffBody } from "@/lib/cloth/pushOffBody";
import { DEFAULT_SPEC } from "@/lib/constants";
import { drapedParts } from "@/lib/garment/drapedParts";
import { settleGarment } from "@/lib/garment/settleGarment";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import type { FabricId } from "@/types/fabric";
import type { GarmentKind, GarmentSpec, StyleOptions } from "@/types/pattern";
import { garmentCrossings } from "./garmentCrossings";

// D-81: each new style drapes on the standing figure without cloth through cloth or into the body.
const BODY = { kind: "body", gender: "female", display: "full", pose: "relaxed" } as const;
const styled = (kind: GarmentKind, style: Partial<StyleOptions>): GarmentSpec => {
  const spec = applyGarmentKind(DEFAULT_SPEC, kind);
  return { ...spec, style: { ...spec.style, ...style } };
};
/** Deeper than this (m) under the skin, a cloth point has gone into the body. */
const INSIDE = 0.005;

const drape = (spec: GarmentSpec, fabric: FabricId, part: string) => {
  const { design, cut, mesh, positions, field } = settleGarment({ spec, fabric, mannequin: BODY });
  const points = Array.from(drapedParts(design, cut, positions).find(({ key }) => key.startsWith(part))!.position);
  const xs = points.filter((_, k) => k % 3 === 0), ys = points.filter((_, k) => k % 3 === 1);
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

describe("skirt shapes draped (D-81)", () => {
  it.each([["jersey"], ["poplin"]] as [FabricId][])("in %s: half circle and gathered each rest clean; the half circle stands out past the drafted skirt", (fabric) => {
    const drafted = drape(styled("skirt", {}), fabric, "skirtFront");
    for (const skirt of ["flared", "gathered"] as const) {
      const shaped = drape(styled("skirt", { skirt }), fabric, "skirtFront"), said = JSON.stringify({ skirt, drafted, shaped });
      expect([shaped.isFinite, shaped.crossings, shaped.inside], said).toEqual([true, 0, 0]);
      // A half circle stands out past the drafted skirt; a dirndl hangs in folds from its gathers, as wide at the hem as it is cut, so
      // its spread there is no wider (measured 2026-12-23, jersey: 0.43 m against the A-line's 0.44).
      if (skirt === "flared") expect(shaped.hemSpread - drafted.hemSpread, said).toBeGreaterThan(0.02);
    }
  }, 2_400_000);
});

describe("dress circle skirt and three-quarter sleeves draped (D-81)", () => {
  it("rest clean in jersey", () => {
    for (const style of [{ skirt: "circle" }, { dressSleeve: "threeQuarter" }] as Partial<StyleOptions>[]) {
      const settled = drape(styled("dress", style), "jersey", "front");
      expect([settled.isFinite, settled.crossings, settled.inside], JSON.stringify({ style, settled })).toEqual([true, 0, 0]);
    }
  }, 1_800_000);
});

describe("the flared trouser leg draped (D-81)", () => {
  it.each([["jersey"], ["denim"]] as [FabricId][])("in %s: rests clean and opens wider at the hem than the straight leg", (fabric) => {
    const [straight, flared] = [drape(styled("pants", {}), fabric, "pantsFront"), drape(styled("pants", { legShape: "flared" }), fabric, "pantsFront")];
    const said = JSON.stringify({ straight, flared });
    expect([flared.isFinite, flared.crossings, flared.inside], said).toEqual([true, 0, 0]);
    expect(flared.hemSpread - straight.hemSpread, said).toBeGreaterThan(0.01);
  }, 1_800_000);
});
