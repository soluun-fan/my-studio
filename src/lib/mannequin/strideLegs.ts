import { Quaternion, Vector3 } from "three";
import type { FittedBody } from "@/types/mannequin";

/**
 * A walking stride (degrees, + forward): the thigh swung from the hip, the knee bent, the foot turned at the ankle and the toes at
 * their joint. The left leg strikes with its heel, toes up; the right one pushes off behind, its heel raised and its toes flat on the floor.
 * The hips stay where they are, so the feet rise a little off the floor they stood on: the studio floor goes up with them.
 */
const STRIDE = {
  l: { thigh: 15, knee: 3, ankle: 0, toes: 0 },
  r: { thigh: -9, knee: 20, ankle: 12, toes: 17 },
};
const BONES = ["thigh", "calf", "foot", "ball"] as const;

const sagittal = (angle: number) => new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), (-angle * Math.PI) / 180);

/**
 * Puts a standing body mid-stride: each leg bone turns about its joint, the turns adding up down the leg, and every skin point follows
 * the bones it belongs to by its weights (linear blend skinning), so the seat and groin go with the legs.
 */
export function strideLegs({ model, positions, joint }: Pick<FittedBody, "model" | "positions" | "joint">): void {
  const moves = new Map<string, { from: Vector3; to: Vector3; turn: Quaternion }>();
  for (const side of ["l", "r"] as const) {
    const { thigh, knee, ankle, toes } = STRIDE[side];
    const turns = [sagittal(thigh), sagittal(thigh - knee), sagittal(thigh - knee + ankle), sagittal(thigh - knee + ankle + toes)];
    const heads = BONES.map((bone) => joint(`${bone}_${side}`));
    // Each joint goes where the bone above it carries it.
    let to = heads[0];
    BONES.forEach((bone, k) => {
      if (k > 0) to = heads[k].clone().sub(heads[k - 1]).applyQuaternion(turns[k - 1]).add(to);
      moves.set(`${bone}_${side}`, { from: heads[k], to: to.clone(), turn: turns[k] });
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
