import { Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { armAnglesOf } from "@/lib/mannequin/armAnglesOf";
import { armFromAngles } from "@/lib/mannequin/armFromAngles";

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
