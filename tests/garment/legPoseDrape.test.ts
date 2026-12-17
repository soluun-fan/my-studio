import { beforeAll, describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { pushOffBody } from "@/lib/cloth/pushOffBody";
import { settleGarment } from "@/lib/garment/settleGarment";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { garmentCrossings } from "./garmentCrossings";

/** Deeper than this (m) under the skin, a cloth point has gone into the leg rather than resting on it. */
const INSIDE = 0.005;

describe("E1 trousers on posed legs (2026-12-17)", () => {
  // The left thigh forward with its knee bent, the right one a little back and out: the legs move inside the sewn trousers.
  const legPose = { left: { hip: 35, spread: 0, knee: 25 }, right: { hip: -10, spread: 10, knee: 5 } };
  let settled: ReturnType<typeof settleGarment>;
  beforeAll(() => {
    settled = settleGarment({ spec: applyGarmentKind(DEFAULT_SPEC, "pants"), fabric: "denim", mannequin: { kind: "body", gender: "female", display: "full", pose: "relaxed", legPose } });
  }, 600000);

  it("denim trousers rest without passing through themselves or into the legs", () => {
    const { positions: points, mesh, field } = settled;
    expect(garmentCrossings(points, mesh.triangles)).toBe(0);
    const probe = points.slice();
    let inside = 0;
    for (let i = 0; i < probe.length; i += 3) {
      const [x, y, z] = [probe[i], probe[i + 1], probe[i + 2]];
      pushOffBody(probe, i, field);
      if (Math.hypot(probe[i] - x, probe[i + 1] - y, probe[i + 2] - z) > INSIDE) inside++;
    }
    expect(inside).toBe(0);
  });

  it("each hem follows its own leg: the forward one ahead of the one behind", () => {
    const { positions: points, mannequin } = settled;
    const { positions, parts } = mannequin.surface;
    let leftX = 0, count = 0;
    for (let v = 0; v < parts.length; v++) if (parts[v] === "legLeft") { leftX += positions[v * 3]; count++; }
    const leftSide = Math.sign(leftX / count);
    // The lowest cloth on each side of the middle is that leg's hem.
    const hems = { left: { y: Infinity, z: 0 }, right: { y: Infinity, z: 0 } };
    for (let i = 0; i < points.length; i += 3) {
      const hem = Math.sign(points[i]) === leftSide ? hems.left : hems.right;
      if (points[i + 1] < hem.y) [hem.y, hem.z] = [points[i + 1], points[i + 2]];
    }
    expect(hems.left.z - hems.right.z).toBeGreaterThan(0.15);
  });
});
