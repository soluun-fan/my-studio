import { type Camera, PerspectiveCamera, Vector3 } from "three";
import type { Vec3 } from "@/types/shaping";

/** How 1 cm at a place in the room looks on screen: along a direction (px right and down), and seen square on (`scale`, px). */
export function axisOnScreen(camera: Camera, size: { width: number; height: number }, at: Vec3, along: Vec3): { axis: { x: number; y: number }; scale: number } {
  const place = new Vector3(...at), further = place.clone().addScaledVector(new Vector3(...along).normalize(), 0.01);
  const pixels = (point: Vector3) => { const { x, y } = point.clone().project(camera); return { x: (x * size.width) / 2, y: (-y * size.height) / 2 }; };
  const from = pixels(place), to = pixels(further);
  const away = Math.max(0.05, place.clone().sub(camera.position).dot(camera.getWorldDirection(new Vector3())));
  const fov = camera instanceof PerspectiveCamera ? camera.fov : 40;
  return { axis: { x: to.x - from.x, y: to.y - from.y }, scale: (0.01 * size.height) / (2 * away * Math.tan((fov * Math.PI) / 360)) };
}
