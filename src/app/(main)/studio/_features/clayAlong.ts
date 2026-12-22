import { type Camera, Vector3 } from "three";
import type { ClayWay, Vec3 } from "@/types/shaping";

/**
 * The way a clay drag pulls for more, in the room: straight down for longer; for wider, sideways on screen (level, square to the
 * camera) away from the garment's upright middle at `middle` (x, z), so pulling away from the middle widens from any side the
 * garment is seen from. Pressed on the middle itself, the side the finger first went counts as away.
 */
export function clayAlong(way: ClayWay, camera: Camera, grab: Vec3, middle: [number, number], firstDx: number): Vec3 {
  if (way === "down") return [0, -1, 0];
  const right = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0).setY(0);
  if (right.lengthSq() < 1e-9) right.set(1, 0, 0);
  right.normalize();
  const offset = (grab[0] - middle[0]) * right.x + (grab[2] - middle[1]) * right.z;
  const side = Math.abs(offset) > 0.01 ? Math.sign(offset) : Math.sign(firstDx) || 1;
  return [right.x * side, 0, right.z * side];
}
