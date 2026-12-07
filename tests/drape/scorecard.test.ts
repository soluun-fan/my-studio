import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC, STYLE_PRESETS } from "@/lib/constants";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { buildTeeDrape } from "@/app/(main)/studio/_features/buildTeeDrape";
import { drapedPartGeometry } from "@/app/(main)/studio/_features/drapedPartGeometry";
import { drapeTee } from "@/app/(main)/studio/_features/drapeTee";
import { mannequinRigs } from "@/app/(main)/studio/_features/mannequinRigs";
import { settleDrape } from "@/app/(main)/studio/_features/settleDrape";
import type { DrapeRequest } from "@/types/drape";
import { underarmCrossings } from "./underarmCrossings";

// Agreed visual fixes, one check each (CLAUDE.md, "Tee 3D changes: no regressions"). Never weaken one without the owner.

const REQUESTS: [string, DrapeRequest][] = [
  ["jersey on the dress form", { spec: DEFAULT_SPEC, fabric: "jersey", mannequin: { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" } }],
  ["long sleeves with arms", { spec: STYLE_PRESETS[2].spec, fabric: "jersey", mannequin: { kind: "form", gender: "male", display: "full", pose: "relaxed" } }],
];

describe("the first garment anyone sees is already draped (2026-12-07: no boxy tube while it settles)", () => {
  it.each(REQUESTS)("%s", (_, request) => {
    const pattern = draftPattern(request.spec);
    const tube = buildTeeDrape(request.spec, pattern, mannequinRigs(request.spec, pattern, request.mannequin).arms);
    const { parts } = drapeTee(request);
    expect(parts.map((part) => part.key)).toEqual(tube.parts.map((part) => part.key));
    for (const key of ["front", "back"]) {
      const draped = parts.find((part) => part.key === key)!;
      const arranged = tube.parts.find((part) => part.key === key)!.geometry.getAttribute("position").array;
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
    const { panels, stitches } = buildTeeDrape(spec, draftPattern(spec));
    panels.forEach((panel, k) => {
      const lowest = Math.max(...panel.points.map((point) => point.y));
      for (const { line, corners, weights } of stitches[k]) {
        expect(line.length).toBeGreaterThan(60);
        line.forEach((_, i) => {
          const y = [0, 1, 2].reduce((sum, c) => sum + panel.points[corners[i * 3 + c]].y * weights[i * 3 + c], 0);
          // Rows sit up to 2 cm above an edge that itself curves by up to 2 cm (the front's bust room).
          expect(lowest - y).toBeLessThan(0.045);
        });
      }
    });
  });
});

describe("the garment sent to the browser", () => {
  it("is complete: flat shape, texture position, threads and finite numbers for every piece", () => {
    const { parts } = drapeTee(REQUESTS[0][1]);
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
    for (const part of drapeTee(REQUESTS[0][1]).parts) expect(drapedPartGeometry(part).hasAttribute("color")).toBe(false);
  }, 120000);
});

describe("the dress form can be shown without its shoulder caps (2026-12-07: they look like no human shoulder)", () => {
  const bare: DrapeRequest["mannequin"] = { kind: "form", gender: "male", display: "torso", pose: "relaxed" };

  it("has nothing left in the armholes", () => {
    expect(mannequinRigs(DEFAULT_SPEC, draftPattern(DEFAULT_SPEC), bare)).toEqual({ arms: [], plates: [] });
  });

  // Limp cloth used to crumple through itself under the arm without the caps: 25 places in jersey, 5 in silk, 20 in satin.
  it.each([["jersey", 5], ["silk", 0], ["satin", 0]] as const)("%s does not crumple under the arm", (fabric, most) => {
    const { tee, positions } = settleDrape({ spec: DEFAULT_SPEC, fabric, mannequin: bare });
    expect(underarmCrossings(positions, tee.mesh!.triangles, tee.profile.armpitY)).toBeLessThanOrEqual(most);
  }, 120000);
});
