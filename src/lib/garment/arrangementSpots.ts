import { Vector3 } from "three";
import { VIEWER } from "@/lib/constants";
import type { ArrangementPointId } from "@/types/arrangement";
import type { MannequinMesh } from "@/types/mannequin";
import { ARRANGEMENT_POINTS } from "./arrangementPoints";

/** How far (m) a point is drawn off the body, and how thick a slice of the body measures a height. */
const AIR = 0.025;
const SLICE = 0.015;

export type ArrangementSpot = { id: ArrangementPointId; position: [number, number, number] };

/** The trunk's extent at one height (m): its front, back and sides; null where the body has no trunk there. */
function sliceOf({ position, region, regions }: MannequinMesh, y: number, parts: string[]) {
  let front = -Infinity, back = Infinity, left = -Infinity, right = Infinity;
  for (let v = 0; v < region.length; v++) {
    if (Math.abs(position[v * 3 + 1] - y) > SLICE || !parts.includes(regions[region[v]])) continue;
    const x = position[v * 3], z = position[v * 3 + 2];
    front = Math.max(front, z); back = Math.min(back, z); left = Math.max(left, x); right = Math.min(right, x);
  }
  return front === -Infinity ? null : { front, back, left, right, middle: (front + back) / 2 };
}

/**
 * Where each arrangement point is drawn round the avatar as shown (C6): on the trunk's front, back and sides at chest, waist and
 * hip height, at the neck, and round each arm's upper arm and forearm. Display only; the drape finds the same points on its own body.
 */
export function arrangementSpots(body: MannequinMesh): ArrangementSpot[] {
  const { bustY, waistY, hipY } = body.landmarks;
  const heights = { chest: bustY, waist: waistY, hip: hipY };
  return ARRANGEMENT_POINTS.flatMap((id): ArrangementSpot[] => {
    const [part, side, level] = id.split(".");
    if (part === "trunk" || part === "neck") {
      const y = part === "neck" ? VIEWER.neckY : heights[level as keyof typeof heights];
      const slice = sliceOf(body, y, part === "neck" ? ["neck", "torso"] : ["torso"]);
      if (!slice) return [];
      const spot = { front: [0, slice.front + AIR], back: [0, slice.back - AIR], left: [slice.left + AIR, slice.middle], right: [slice.right - AIR, slice.middle] }[side as "front"];
      return [{ id, position: [spot[0], y, spot[1]] }];
    }
    const arm = body.arms.find((rig) => rig.side === (part === "armLeft" ? 1 : -1));
    if (!arm) return [];
    const [from, to] = level === "lower" ? [arm.elbow, arm.wrist] : [arm.joint, arm.elbow];
    const start = new Vector3(...from), end = new Vector3(...to), down = end.clone().sub(start).normalize();
    const ahead = new Vector3(0, 0, 1).addScaledVector(down, -down.z).normalize();
    const outside = new Vector3().crossVectors(ahead, down).multiplyScalar(arm.side);
    const towards = { outside, front: ahead, back: ahead.clone().negate() }[side as "outside"];
    const radius = level === "lower" ? arm.radii.forearm : arm.radii.bicep;
    return [{ id, position: start.lerp(end, 0.5).addScaledVector(towards, radius + AIR).toArray() }];
  });
}
