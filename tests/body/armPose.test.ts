import { Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { posedArm } from "@/lib/mannequin/posedArm";
import type { ArmRig } from "@/types/garment3d";

const REST: ArmRig = {
  side: 1, joint: new Vector3(0.18, 1.4, 0), elbow: new Vector3(0.2, 1.1, 0), wrist: new Vector3(0.21, 0.85, 0), hand: new Vector3(0.21, 0.77, 0),
  radii: { deltoid: 0.05, bicep: 0.045, elbow: 0.035, forearm: 0.035, wrist: 0.025 },
};
const angleBetween = (a: Vector3, b: Vector3) => (a.angleTo(b) * 180) / Math.PI;

// CLO's joint posing: each arm raised, swung and bent by hand, 2026-12-15.
describe("arm posed by hand", () => {
  it("raises the upper arm out to the angle asked and keeps the bones' lengths", () => {
    const arm = posedArm(REST, [], 1.0, "relaxed", 20, { raise: 90, swing: 0, elbow: 0 });
    const upper = arm.elbow.clone().sub(arm.joint);
    expect(angleBetween(upper, new Vector3(0, -1, 0))).toBeCloseTo(90, 5);
    expect(upper.length()).toBeCloseTo(REST.joint.distanceTo(REST.elbow), 6);
    expect(arm.wrist.distanceTo(arm.elbow)).toBeCloseTo(REST.elbow.distanceTo(REST.wrist), 6);
    expect(arm.elbow.x).toBeGreaterThan(arm.joint.x);
  });

  it("bends the elbow forward by the angle asked", () => {
    const arm = posedArm(REST, [], 1.0, "relaxed", 20, { raise: 20, swing: 0, elbow: 90 });
    const upper = arm.elbow.clone().sub(arm.joint), forearm = arm.wrist.clone().sub(arm.elbow);
    expect(angleBetween(upper, forearm)).toBeCloseTo(90, 5);
    expect(forearm.z).toBeGreaterThan(0);
  });

  it("swings the arm forward", () => {
    const arm = posedArm(REST, [], 1.0, "relaxed", 20, { raise: 10, swing: 45, elbow: 0 });
    expect(arm.elbow.z).toBeGreaterThan(0.15);
  });
});
