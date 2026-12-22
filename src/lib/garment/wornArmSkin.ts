import { Quaternion, Vector3 } from "three";
import type { ArmRig } from "@/types/garment3d";

const BONES = [["joint", "elbow"], ["elbow", "wrist"], ["wrist", "hand"]] as const;
type Bound = { arm: number; bone: number; offset: Vector3 };

/** How far (0 … 1) along segment a → b the point nearest `p` lies, and its distance. */
function onSegment(p: Vector3, a: Vector3, b: Vector3) {
  const ab = b.clone().sub(a), t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / Math.max(ab.lengthSq(), 1e-12)));
  return a.clone().addScaledVector(ab, t).distanceTo(p);
}

/**
 * Sleeve cloth worn underneath carried with the arms (outfits, D-83): each flagged point (`onArm`) of `positions` (as it rests on
 * arms posed `posed`) is bound to its nearest arm bone and turned with it, so with the arms elsewhere (held out while the garment over
 * it is sewn) the inner sleeves are round them, not left hanging where the arms will be. Unflagged points stay. With the arms as
 * posed the positions come back exactly as given.
 */
export function wornArmSkin(positions: Float64Array, onArm: ArrayLike<number>, posed: ArmRig[]): (arms: ArmRig[]) => Float64Array {
  const bound: (Bound | null)[] = Array.from({ length: positions.length / 3 }, (_, v) => {
    if (!onArm[v]) return null;
    const p = new Vector3(positions[v * 3], positions[v * 3 + 1], positions[v * 3 + 2]);
    let best: Bound | null = null, nearest = Infinity;
    posed.forEach((rig, arm) => BONES.forEach(([from, to], bone) => {
      const distance = onSegment(p, rig[from], rig[to]);
      if (distance < nearest) { nearest = distance; best = { arm, bone, offset: p.clone().sub(rig[from]) }; }
    }));
    return best;
  });
  return (arms) => {
    if (arms === posed) return positions;
    // Each bone's turn from as posed to as now, about its first joint.
    const turns = arms.map((rig, arm) => BONES.map(([from, to]) => ({
      start: rig[from],
      turn: new Quaternion().setFromUnitVectors(posed[arm][to].clone().sub(posed[arm][from]).normalize(), rig[to].clone().sub(rig[from]).normalize()),
    })));
    const moved = positions.slice();
    bound.forEach((each, v) => {
      if (!each) return;
      const { start, turn } = turns[each.arm][each.bone], p = each.offset.clone().applyQuaternion(turn).add(start);
      moved[v * 3] = p.x; moved[v * 3 + 1] = p.y; moved[v * 3 + 2] = p.z;
    });
    return moved;
  };
}
