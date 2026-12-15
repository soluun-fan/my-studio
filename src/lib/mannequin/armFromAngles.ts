import { Vector3 } from "three";
import type { ArmAngles } from "@/types/garment3d";

const degrees = (value: number) => (value * Math.PI) / 180;

/**
 * Which way an arm posed by hand points (unit vectors): its upper arm, raised out from hanging straight down and swung forward,
 * and its forearm, bent at the elbow forward and a little in. `side` is 1 for the left arm (+x), −1 for the right.
 */
export function armFromAngles(side: 1 | -1, { raise, swing, elbow }: ArmAngles): { along: Vector3; forearm: Vector3 } {
  const along = new Vector3(side * Math.sin(degrees(raise)), -Math.cos(degrees(raise)) * Math.cos(degrees(swing)), Math.cos(degrees(raise)) * Math.sin(degrees(swing)));
  const toward = new Vector3(-side * 0.35, 0, 1);
  const across = toward.addScaledVector(along, -toward.dot(along)).normalize();
  const forearm = along.clone().multiplyScalar(Math.cos(degrees(elbow))).addScaledVector(across, Math.sin(degrees(elbow)));
  return { along, forearm };
}
