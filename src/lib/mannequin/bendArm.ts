import { Quaternion, Vector3 } from "three";
import type { ArmRig } from "@/types/garment3d";
import type { Surface } from "@/types/mannequin";

const JOINTS = ["joint", "elbow", "wrist", "hand"] as const;
/** How far (m) before and after a joint the skin goes over from one bone to the next. */
const SHOULDER = [-0.03, 0.09], HINGE = [-0.03, 0.03];
const smooth = (from: number, to: number, value: number) => { const t = Math.min(1, Math.max(0, (value - from) / (to - from))); return t * t * (3 - 2 * t); };

/** Moves one arm of a finished mannequin from the pose it was made in (`from`) to another, into `out`: each bone turns about its joint, the skin follows softly. */
export function bendArm({ positions, parts }: Surface, from: ArmRig, to: ArmRig, out: Float32Array): void {
  const part = from.side === 1 ? "armLeft" : "armRight";
  const bones = [0, 1, 2].map((k) => {
    const start = from[JOINTS[k]], end = to[JOINTS[k]];
    const was = from[JOINTS[k + 1]].clone().sub(start).normalize(), is = to[JOINTS[k + 1]].clone().sub(end).normalize();
    return { start, end, along: was, turn: new Quaternion().setFromUnitVectors(was, is) };
  });
  const rest = new Vector3(), moved = new Vector3(), sum = new Vector3();
  for (let v = 0; v < parts.length; v++) {
    if (parts[v] !== part) continue;
    rest.fromArray(positions, v * 3);
    sum.copy(rest);
    bones.forEach(({ start, end, along, turn }, k) => {
      const [before, after] = k === 0 ? SHOULDER : HINGE;
      const share = smooth(before, after, moved.copy(rest).sub(start).dot(along));
      if (share > 0) sum.lerp(moved.copy(rest).sub(start).applyQuaternion(turn).add(end), share);
    });
    sum.toArray(out, v * 3);
  }
}
