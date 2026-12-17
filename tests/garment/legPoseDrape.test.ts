import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { pushOffBody } from "@/lib/cloth/pushOffBody";
import { settleGarment } from "@/lib/garment/settleGarment";
import { LEG_POSE_RANGES } from "@/lib/mannequin/legPoseRanges";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import type { MannequinSettings } from "@/types/garment3d";
import { garmentCrossings } from "./garmentCrossings";

/** Deeper than this (m) under the skin, a cloth point has gone into the leg rather than resting on it. */
const INSIDE = 0.005;
const { hip, spread, knee } = LEG_POSE_RANGES;
/**
 * The corners of the leg range on trousers, the garment that meets the legs most: the widest step (one leg forward, one back, both
 * knees bent as far as allowed), one leg forward, out and bent, and the thigh at 20° with its knee at 25°: 34 crossings at the crotch until
 * firm contact looked for crossings only at the end of a substep (`lookForCrossings`). Hems are
 * compared on the step only: a thigh forward with its knee bent as far keeps its ankle under the hip, a few cm ahead at most.
 */
const CORNERS: Record<string, NonNullable<MannequinSettings["legPose"]>> = {
  step: { left: { hip: hip.max, spread: 0, knee: knee.max }, right: { hip: hip.min, spread: spread.max, knee: knee.max } },
  forwardOut: { left: { hip: hip.max, spread: spread.max, knee: knee.max }, right: { hip: 0, spread: 0, knee: 0 } },
  raisedBent: { left: { hip: 20, spread: 0, knee: 25 }, right: { hip: 0, spread: 0, knee: 0 } },
};
const settleOn = (legPose: NonNullable<MannequinSettings["legPose"]>) =>
  settleGarment({ spec: applyGarmentKind(DEFAULT_SPEC, "pants"), fabric: "denim", mannequin: { kind: "body", gender: "female", display: "full", pose: "relaxed", legPose } });

describe("E1 trousers on posed legs (2026-12-17; range widened 2026-12-18)", () => {
  it.each(Object.keys(CORNERS))("denim trousers on the %s corner rest without passing through themselves or into the legs, each hem with its leg", (corner) => {
    const legPose = CORNERS[corner];
    const { positions: points, mesh, field, mannequin } = settleOn(legPose);
    expect(garmentCrossings(points, mesh.triangles)).toBe(0);
    const probe = points.slice();
    let inside = 0;
    for (let i = 0; i < probe.length; i += 3) {
      const [x, y, z] = [probe[i], probe[i + 1], probe[i + 2]];
      pushOffBody(probe, i, field);
      if (Math.hypot(probe[i] - x, probe[i + 1] - y, probe[i + 2] - z) > INSIDE) inside++;
    }
    expect(inside).toBe(0);
    if (corner !== "step") return;
    // The lowest cloth on each side of the middle is that leg's hem: the leg swung further forward has its hem further forward.
    const { positions, parts } = mannequin.surface;
    let leftX = 0, count = 0;
    for (let v = 0; v < parts.length; v++) if (parts[v] === "legLeft") { leftX += positions[v * 3]; count++; }
    const leftSide = Math.sign(leftX / count);
    const hems = { left: { y: Infinity, z: 0 }, right: { y: Infinity, z: 0 } };
    for (let i = 0; i < points.length; i += 3) {
      const hem = Math.sign(points[i]) === leftSide ? hems.left : hems.right;
      if (points[i + 1] < hem.y) [hem.y, hem.z] = [points[i + 1], points[i + 2]];
    }
    expect(hems.left.z - hems.right.z).toBeGreaterThan(0.1);
  }, 600000);
});
