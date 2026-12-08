import { Vector3 } from "three";
import type { ArmRig } from "@/types/garment3d";
import type { FittedBody } from "@/types/mannequin";

/** Share of a ring's points that lie within its radius: near the widest, so a sleeve arranged on the arm clears it. */
const WIDEST = 0.8;

/** One arm of the fitted body as the model holds it: its joints, and how thick it is at each landmark. */
export function restArm({ model, positions, joint }: FittedBody, side: 1 | -1): ArmRig {
  const suffix = side === 1 ? "l" : "r";
  const region = model.regions.indexOf(side === 1 ? "armLeft" : "armRight");
  const [shoulder, elbow, wrist, hand] = ["upperarm", "lowerarm", "hand", "middle_01"].map((bone) => joint(`${bone}_${suffix}`));
  const radiusAt = (from: Vector3, to: Vector3, share: number) => {
    const axis = to.clone().sub(from), length = axis.length();
    axis.normalize();
    const radii: number[] = [];
    for (let v = 0; v < model.bodyVertexCount; v++) {
      if (model.region[v] !== region) continue;
      const offset = new Vector3().fromArray(positions, v * 3).sub(from);
      const along = offset.dot(axis);
      if (Math.abs(along - share * length) < 0.012) radii.push(offset.addScaledVector(axis, -along).length());
    }
    radii.sort((a, b) => a - b);
    return radii[Math.floor((radii.length - 1) * WIDEST)] ?? 0.04;
  };
  const radii = {
    deltoid: radiusAt(shoulder, elbow, 0.35), bicep: radiusAt(shoulder, elbow, 0.55), elbow: radiusAt(shoulder, elbow, 0.96),
    forearm: radiusAt(elbow, wrist, 0.28), wrist: radiusAt(elbow, wrist, 0.95),
  };
  return { side, joint: shoulder, elbow, wrist, hand, radii };
}
