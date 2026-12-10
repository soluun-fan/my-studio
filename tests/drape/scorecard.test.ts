import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC, DRAPE_PARTICLE_DISTANCE, DRAPE_SUBSTEP, STYLE_PRESETS } from "@/lib/constants";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { cutGarment } from "@/lib/garment/cutGarment";
import { designGarment } from "@/lib/garment/designGarment";
import { drapedParts } from "@/lib/garment/drapedParts";
import { drapeGarment } from "@/lib/garment/drapeGarment";
import { hemStitches } from "@/lib/garment/hemStitches";
import { settleGarment } from "@/lib/garment/settleGarment";
import { drapedPartGeometry } from "@/app/(main)/studio/_features/drapedPartGeometry";
import type { DrapeRequest } from "@/types/drape";
import { surfaceProbe } from "../cloth/surfaceProbe";
import { underarmCrossings } from "./underarmCrossings";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { clothInFolds } from "./clothInFolds";

// Agreed visual fixes, one check each (CLAUDE.md, "Tee 3D changes: no regressions"). Never weaken one without the owner.

const REQUESTS: [string, DrapeRequest][] = [
  ["jersey on the dress form", { spec: DEFAULT_SPEC, fabric: "jersey", mannequin: { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" } }],
  ["long sleeves with arms", { spec: STYLE_PRESETS[2].spec, fabric: "jersey", mannequin: { kind: "form", gender: "male", display: "full", pose: "relaxed" } }],
];

describe("the first garment anyone sees is already draped (2026-12-07: no boxy tube while it settles)", () => {
  it.each(REQUESTS)("%s", (_, request) => {
    const { design, cut, arranged: loose, positions } = settleGarment(request);
    const parts = drapedParts(design, cut, positions);
    expect(parts.map((part) => part.key)).toEqual(design.pieces.map((piece) => piece.key));
    for (const key of ["front", "back"]) {
      const draped = parts.find((part) => part.key === key)!;
      const k = design.pieces.findIndex((piece) => piece.key === key);
      const arranged = loose.slice(cut.first[k] * 3, (cut.first[k] + cut.panels[k].points.length) * 3);
      let moved = 0;
      for (let i = 0; i < arranged.length; i += 3) {
        moved += Math.hypot(draped.position[i] - arranged[i], draped.position[i + 1] - arranged[i + 1], draped.position[i + 2] - arranged[i + 2]);
      }
      // Falling from the tube onto the body moves the cloth by centimetres on average.
      expect(moved / (arranged.length / 3)).toBeGreaterThan(0.01);
    }
  }, 120000);
});

describe("hem stitching stays on the hem (2026-12-07: it ran up the side seams of a tee wider in the chest than the hem)", () => {
  it.each([96, 104, 130])("chest %i cm", (chest) => {
    const spec = { ...DEFAULT_SPEC, measurements: { ...DEFAULT_SPEC.measurements, chest } };
    const mannequin = buildMannequin({ measurements: spec.measurements, mannequin: REQUESTS[0][1].mannequin });
    const design = designGarment(spec, draftPattern(spec), mannequin);
    const { panels } = cutGarment(design, DRAPE_PARTICLE_DISTANCE);
    design.pieces.forEach((piece, k) => {
      const panel = panels[k], lowest = Math.max(...panel.points.map((point) => point.y));
      for (const hem of piece.edges.filter((edge) => piece.hems.includes(edge.name))) {
        const { corners, weights } = hemStitches(panel, hem.points, 0.02);
        expect(weights.length / 3).toBeGreaterThan(60);
        for (let i = 0; i < weights.length; i += 3) {
          const y = [0, 1, 2].reduce((sum, c) => sum + panel.points[corners[i + c]].y * weights[i + c], 0);
          // Rows sit up to 2 cm above an edge that itself curves by up to 2 cm (the front's bust room).
          expect(lowest - y).toBeLessThan(0.045);
        }
      }
    });
  });
});

describe("the garment sent to the browser", () => {
  it("is complete: flat shape, texture position, threads and finite numbers for every piece", () => {
    const { parts } = drapeGarment(REQUESTS[0][1]);
    for (const part of parts) {
      const points = part.position.length / 3;
      expect(part.flat.length / 3).toBe(points);
      expect(part.uv.length / 2).toBe(points);
      expect(Math.max(...part.index)).toBe(points - 1);
      expect([...part.position, ...part.flat, ...part.uv, ...part.stitches.flat()].every(Number.isFinite)).toBe(true);
      expect(part.stitches.length > 0).toBe(part.key !== "neckband");
    }
  }, 120000);
});

describe("shadows are cast, never painted on the cloth (2026-12-07: crease marks stayed on the pieces laid flat)", () => {
  it("no piece carries its own light and dark", () => {
    for (const part of drapeGarment(REQUESTS[0][1]).parts) expect(drapedPartGeometry(part).hasAttribute("color")).toBe(false);
  }, 120000);
});

describe("the dress form can be shown without its shoulder caps (2026-12-07: they look like no human shoulder)", () => {
  const bare: DrapeRequest["mannequin"] = { kind: "form", gender: "male", display: "torso", pose: "relaxed" };

  it("has nothing left in the armholes", () => {
    const reach = (mannequin: DrapeRequest["mannequin"]) => {
      const { surface: { positions }, arms } = buildMannequin({ measurements: DEFAULT_SPEC.measurements, mannequin });
      const widest = positions.reduce((most, x, i) => (i % 3 === 0 ? Math.max(most, Math.abs(x)) : most), 0);
      return widest - arms[1].joint.x;
    };
    // The bare torso ends at the shoulder joints; with upper arms it goes on well past them.
    expect(reach(bare)).toBeLessThan(0.02);
    expect(reach({ ...bare, display: "shoulders" })).toBeGreaterThan(0.08);
  });

  // Limp cloth used to crumple through itself under the arm without the caps: 25 places in jersey, 5 in silk, 20 in satin.
  it.each([["jersey", 5], ["silk", 0], ["satin", 0]] as const)("%s does not crumple under the arm", (fabric, most) => {
    const { design, mesh, positions } = settleGarment({ spec: DEFAULT_SPEC, fabric, mannequin: bare });
    expect(underarmCrossings(positions, mesh.triangles, design.underarmY)).toBeLessThanOrEqual(most);
  }, 120000);
});

describe("mannequins have human shoulders (2026-12-07: they were square shelves with arms plugged into the sides)", () => {
  const sizes = (["male", "female"] as const).flatMap((gender) => [70, 96, 150].map((chest) => [gender, chest] as const));

  it.each(sizes)("%s, %i cm chest: sloping from the neck and rounding into the arm, without shelf, bump or corner", (gender, chest) => {
    const { surface, arms } = buildMannequin({ measurements: { ...DEFAULT_SPEC.measurements, chest }, mannequin: { kind: "form", gender, display: "shoulders", pose: "relaxed" } });
    const { topAt } = surfaceProbe(surface);
    const heights: number[] = [];
    for (let x = 0.08; x < arms[1].joint.x + 0.02; x += 0.01) heights.push(topAt(x));
    const slopes = heights.slice(1).map((height, k) => (heights[k] - height) / 0.01);
    expect(Math.min(...slopes)).toBeGreaterThan(Math.tan((10 * Math.PI) / 180));
    expect(Math.max(...slopes)).toBeLessThan(Math.tan((45 * Math.PI) / 180));
    slopes.slice(1).forEach((slope, k) => expect(Math.abs(slope - slopes[k])).toBeLessThan(0.35));
  }, 60000);

  it.each(["male", "female"] as const)("jersey sleeves on the %s form with upper arms do not fold through themselves", (gender) => {
    const { design, mesh, positions } = settleGarment({ spec: DEFAULT_SPEC, fabric: "jersey", mannequin: { kind: "form", gender, display: "shoulders", pose: "relaxed" } });
    expect(underarmCrossings(positions, mesh.triangles, design.underarmY)).toBe(0);
  }, 120000);

  it.each(["male", "female"] as const)("cloth between hand and hip lies still (%s, hands on hips)", (gender) => {
    const { state } = settleGarment({ spec: DEFAULT_SPEC, fabric: "jersey", mannequin: { kind: "body", gender, display: "full", pose: "hands_on_hips" } });
    const fastest = state.positions.reduce((most, value, i) => Math.max(most, Math.abs(value - state.previous[i]) / DRAPE_SUBSTEP), 0);
    expect(fastest).toBeLessThan(0.5);
  }, 120000);
});

describe("spare cloth falls into folds (2026-12-08: false stretch held it off the body like a hoop, and the folds of earlier versions were gone)", () => {
  // Measured before and after the fix, in cm: dress 8.2 and 12.7, tee at the waist 0.8 and about 2.4.
  it.each([
    ["dress", { kind: "body", gender: "female", display: "full", pose: "relaxed" }, 0.2, 0.1],
    ["tee", { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" }, 0.35, 0.016],
  ] as const)("jersey %s", (kind, mannequin, up, least) => {
    const { state } = settleGarment({ spec: applyGarmentKind(DEFAULT_SPEC, kind), fabric: "jersey", mannequin });
    expect(clothInFolds(state, up)).toBeGreaterThan(least);
  }, 60000);
});
