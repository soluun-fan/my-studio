import { type Quaternion, Vector3 } from "three";
import type { FittedBody } from "@/types/mannequin";

/** The bones of a leg, hip to toes: each turn given for a side is in this order. */
const LEG_BONES = ["thigh", "calf", "foot", "ball"] as const;

/**
 * Turns each leg bone about its joint (`turns.l`, `turns.r`: whole turns, hip down, in `LEG_BONES` order) and carries every skin point
 * with the bones it belongs to by its weights (linear blend skinning), so the seat and groin go with the legs. The hips stay put.
 */
export function turnLegs({ model, positions, joint }: Pick<FittedBody, "model" | "positions" | "joint">, turns: Record<"l" | "r", Quaternion[]>): void {
  const moves = new Map<string, { from: Vector3; to: Vector3; turn: Quaternion }>();
  for (const side of ["l", "r"] as const) {
    const heads = LEG_BONES.map((bone) => joint(`${bone}_${side}`));
    // Each joint goes where the bone above it carries it.
    let to = heads[0];
    LEG_BONES.forEach((bone, k) => {
      if (k > 0) to = heads[k].clone().sub(heads[k - 1]).applyQuaternion(turns[side][k - 1]).add(to);
      moves.set(`${bone}_${side}`, { from: heads[k], to: to.clone(), turn: turns[side][k] });
    });
  }
  const moveOf = model.bones.map(({ name }) => moves.get(name) ?? null);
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
