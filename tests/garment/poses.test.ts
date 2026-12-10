import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC, DRAPE_SUBSTEP } from "@/lib/constants";
import { settleGarment } from "@/lib/garment/settleGarment";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import type { MannequinGender, MannequinPose } from "@/types/garment3d";
import { garmentCrossings } from "./garmentCrossings";

const bodyOf = (gender: MannequinGender, pose: MannequinPose) =>
  buildMannequin({ measurements: DEFAULT_SPEC.measurements, mannequin: { kind: "body", gender, display: "full", pose } });
/** Lowest point of a leg (m) and how far forward it is. */
const footOf = ({ surface: { positions, parts } }: ReturnType<typeof bodyOf>, leg: "legLeft" | "legRight") => {
  let y = Infinity, z = 0;
  for (let v = 0; v < parts.length; v++) if (parts[v] === leg && positions[v * 3 + 1] < y) [y, z] = [positions[v * 3 + 1], positions[v * 3 + 2]];
  return { y, z };
};

describe("poses (2026-12-09)", () => {
  it.each(["female", "male"] as const)("a walking %s body strides with both feet on one floor and swings the opposite arm", (gender) => {
    const standing = bodyOf(gender, "relaxed"), walking = bodyOf(gender, "walking");
    const [left, right] = [footOf(walking, "legLeft"), footOf(walking, "legRight")];
    expect(Math.abs(left.y - right.y)).toBeLessThan(0.01);
    expect(left.y).toBeLessThan(0.04);
    expect(left.z - right.z).toBeGreaterThan(0.25);
    // The hips stay: what is above them is the standing body's, so garments are fitted the same.
    expect(walking.landmarks.waistY).toBeCloseTo(standing.landmarks.waistY, 2);
    const [rightArm, leftArm] = walking.arms;
    expect(rightArm.hand.z - leftArm.hand.z).toBeGreaterThan(0.2);
  }, 60000);

  it("an A-pose holds the arms further out than relaxed ones", () => {
    const outOf = ({ joint, elbow }: { joint: { x: number; y: number }; elbow: { x: number; y: number } }) => Math.atan2(Math.abs(elbow.x - joint.x), joint.y - elbow.y);
    expect(outOf(bodyOf("female", "a_pose").arms[1])).toBeGreaterThan(outOf(bodyOf("female", "relaxed").arms[1]) + 0.15);
  }, 60000);

  // Laid round the striding legs and sewn round standing ones, trousers came out with 48 crossings at the shins.
  it.each([["pants", "walking"], ["dress", "walking"], ["tee", "walking"], ["tee", "a_pose"]] as const)("a jersey %s on a %s body rests without passing through itself", (kind, pose) => {
    const { state, mesh } = settleGarment({ spec: applyGarmentKind(DEFAULT_SPEC, kind), fabric: "jersey", mannequin: { kind: "body", gender: "female", display: "full", pose } });
    expect(garmentCrossings(state.positions, mesh.triangles)).toBe(0);
    const fastest = state.positions.reduce((most, value, i) => Math.max(most, Math.abs(value - state.previous[i]) / DRAPE_SUBSTEP), 0);
    expect(fastest).toBeLessThan(0.5);
  }, 120000);
});
