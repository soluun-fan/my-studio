import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { clothFormOf } from "@/lib/mannequin/clothFormOf";
import { refineDrape } from "@/lib/garment/refineDrape";
import { requestWearer } from "@/lib/garment/requestWearer";
import { settleGarment } from "@/lib/garment/settleGarment";
import { sewnGarmentOf } from "@/lib/garment/sewnGarmentOf";
import { wearerOf } from "@/lib/garment/wearerOf";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import type { DrapeRequest, WornCloth } from "@/types/drape";
import { garmentCrossings } from "./garmentCrossings";

// 2026-12-09, stage 4 "garment over garment": a tee over trousers, the trousers draped first and held still as cloth it meets.

const pants = applyGarmentKind(DEFAULT_SPEC, "pants");
const OUTFIT: DrapeRequest = { spec: DEFAULT_SPEC, fabric: "jersey", mannequin: { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" }, under: { spec: pants, fabric: "denim" } };

function drape(request: DrapeRequest, worn?: WornCloth) {
  const wearer = requestWearer(request);
  const { positions } = settleGarment(request, undefined, worn);
  return refineDrape(sewnGarmentOf(request.spec, wearer, undefined, worn), positions, wearer, request.fabric).state;
}

describe("a top over trousers", () => {
  it("both go on the same body, the one the trousers need", () => {
    const top = requestWearer(OUTFIT), under = wearerOf(pants, top.mannequin);
    expect(top.mannequin.kind).toBe("body");
    expect(clothFormOf(top).mannequin.surface.positions).toEqual(clothFormOf(under).mannequin.surface.positions);
  }, 60_000);

  it("no cloth passes through cloth: in the tee, in the trousers, or between them", () => {
    const mannequin = requestWearer(OUTFIT).mannequin;
    const trousers = drape({ spec: pants, fabric: "denim", mannequin });
    const tee = drape(OUTFIT, { key: "trousers", positions: trousers.positions.slice(), triangles: trousers.grain.triangles });
    expect(garmentCrossings(tee.positions, tee.contact.triangles)).toBe(0);
    // The tee hangs over the trousers, not tucked into them: just above its hem it lies outside them all round.
    const own = tee.contact.own, p = tee.positions;
    let hem = Infinity;
    for (let v = 0; v < own; v++) hem = Math.min(hem, p[v * 3 + 1]);
    const inBand = (v: number) => p[v * 3 + 1] > hem + 0.01 && p[v * 3 + 1] < hem + 0.05;
    const band = Array.from({ length: p.length / 3 }, (_, v) => v).filter(inBand);
    const middle = [0, 2].map((axis) => band.reduce((sum, v) => sum + p[v * 3 + axis], 0) / band.length);
    const angle = (v: number) => Math.atan2(p[v * 3 + 2] - middle[1], p[v * 3] - middle[0]);
    const radius = (v: number) => Math.hypot(p[v * 3] - middle[0], p[v * 3 + 2] - middle[1]);
    const trouserBand = band.filter((v) => v >= own);
    let inside = 0, compared = 0;
    for (const v of band.filter((u) => u < own)) {
      const beside = trouserBand.filter((u) => Math.abs(Math.sin((angle(u) - angle(v)) / 2)) < 0.02 && Math.abs(p[u * 3 + 1] - p[v * 3 + 1]) < 0.01);
      if (!beside.length) continue;
      compared++;
      if (radius(v) < Math.max(...beside.map(radius)) - 0.002) inside++;
    }
    expect(compared).toBeGreaterThan(50);
    expect(inside).toBe(0);
  }, 1_800_000);
});
