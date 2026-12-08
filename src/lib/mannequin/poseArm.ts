import { Quaternion, Vector3 } from "three";
import type { ArmRig } from "@/types/garment3d";
import type { FittedBody } from "@/types/mannequin";

const aim = (from: Vector3, to: Vector3) => new Quaternion().setFromUnitVectors(from.clone().normalize(), to.clone().normalize());

/**
 * Moves one arm of the body from its rest joints to the posed ones: each bone turns the shortest way to its new
 * direction, and every skin point follows the bones it belongs to by its weights (linear blend skinning).
 */
export function poseArm({ model, positions }: Pick<FittedBody, "model" | "positions">, rest: ArmRig, posed: ArmRig): void {
  const suffix = rest.side === 1 ? "_l" : "_r";
  const span = (rig: ArmRig) => [rig.elbow.clone().sub(rig.joint), rig.wrist.clone().sub(rig.elbow), rig.hand.clone().sub(rig.wrist)];
  const [restUpper, restLower, restHand] = span(rest), [upper, lower, hand] = span(posed);
  const turnUpper = aim(restUpper, upper);
  const turnLower = aim(restLower.applyQuaternion(turnUpper), lower).multiply(turnUpper);
  const turnHand = aim(restHand.applyQuaternion(turnLower), hand).multiply(turnLower);
  const moveOf = model.bones.map(({ name }) => {
    if (!name.endsWith(suffix)) return null;
    if (name.startsWith("upperarm")) return { from: rest.joint, to: posed.joint, turn: turnUpper };
    if (name.startsWith("lowerarm")) return { from: rest.elbow, to: posed.elbow, turn: turnLower };
    return /^(hand|thumb|index|middle|ring|pinky)/.test(name) ? { from: rest.wrist, to: posed.wrist, turn: turnHand } : null;
  });
  const point = new Vector3(), moved = new Vector3(), sum = new Vector3();
  for (let v = 0; v < model.bodyVertexCount; v++) {
    point.fromArray(positions, v * 3);
    sum.set(0, 0, 0);
    let total = 0, isMoved = false;
    for (let k = v * 4; k < v * 4 + 4; k++) {
      const weight = model.boneWeight[k];
      if (weight === 0) continue;
      const move = moveOf[model.boneIndex[k]];
      moved.copy(point);
      if (move) { moved.sub(move.from).applyQuaternion(move.turn).add(move.to); isMoved = true; }
      sum.addScaledVector(moved, weight);
      total += weight;
    }
    if (isMoved) sum.multiplyScalar(1 / total).toArray(positions, v * 3);
  }
}
