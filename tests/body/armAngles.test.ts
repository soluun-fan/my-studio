import { Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { armAnglesOf } from "@/lib/mannequin/armAnglesOf";
import { armFromAngles } from "@/lib/mannequin/armFromAngles";
import { armPointsOf } from "@/app/(main)/studio/_features/armPointsOf";
import { draggedAngles } from "@/app/(main)/studio/_features/draggedAngles";
import type { ArmJoints } from "@/types/mannequin";

const ARM: ArmJoints = {
  side: 1, joint: [0.18, 1.4, 0], elbow: [0.2, 1.1, 0], wrist: [0.21, 0.85, 0], hand: [0.21, 0.77, 0],
  radii: { deltoid: 0.05, bicep: 0.045, elbow: 0.035, forearm: 0.035, wrist: 0.025 },
};

// Posing by dragging the joints in 3D (CLO's X-ray joints), 2026-12-15.
describe("arm angles read back from the arm's directions", () => {
  it.each([
    [1, { raise: 20, swing: 0, elbow: 15 }], [-1, { raise: 80, swing: 30, elbow: 90 }],
    [1, { raise: 45, swing: -40, elbow: 0 }], [-1, { raise: 105, swing: 10, elbow: 120 }],
  ] as const)("side %i, %o", (side, angles) => {
    const { along, forearm } = armFromAngles(side, angles);
    expect(armAnglesOf(side, along, forearm)).toEqual(angles);
  });

  it("keeps the angles within what the controls allow", () => {
    const read = armAnglesOf(1, new Vector3(-1, 0, 0), new Vector3(0, -1, 0));
    expect(read.raise).toBe(0);
  });
});

describe("dragging a joint handle", () => {
  const start = { raise: 20, swing: 0, elbow: 15 };

  it("dragging the elbow out raises the arm and keeps the elbow's bend", () => {
    const moved = draggedAngles(ARM, start, "elbow", new Vector3(0.48, 1.4, 0));
    expect(moved.raise).toBe(90);
    expect(moved.swing).toBe(0);
    expect(moved.elbow).toBe(15);
  });

  it("dragging the wrist bends the elbow and leaves the upper arm", () => {
    const [, elbow] = armPointsOf(ARM, start);
    const ahead = elbow.clone().add(new Vector3(0, 0, 0.2));
    const moved = draggedAngles(ARM, start, "wrist", ahead);
    expect(moved.raise).toBe(20);
    expect(moved.elbow).toBeGreaterThan(60);
  });

  it("keeps the bones' lengths in the preview", () => {
    const [joint, elbow, wrist] = armPointsOf(ARM, { raise: 70, swing: 20, elbow: 50 });
    expect(joint.distanceTo(elbow)).toBeCloseTo(new Vector3(...ARM.joint).distanceTo(new Vector3(...ARM.elbow)), 6);
    expect(elbow.distanceTo(wrist)).toBeCloseTo(new Vector3(...ARM.elbow).distanceTo(new Vector3(...ARM.wrist)), 6);
  });
});
