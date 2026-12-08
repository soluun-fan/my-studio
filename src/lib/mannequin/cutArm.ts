import { Vector3 } from "three";
import type { ArmRig } from "@/types/garment3d";
import type { Surface } from "@/types/mannequin";
import { closeRim } from "./closeRim";
import { cutSurface } from "./cutSurface";
import { roundRim } from "./roundRim";
import { smoothSurface } from "./smoothSurface";

/** How far (radians) a closed armhole leans under: it faces sideways and a little down, as on a tailor's form. */
const ARMHOLE_LEAN = 0.2;
/**
 * Where an upper arm is cut off, as a share of its length; its finished end goes on 2.5 cm. It fills a short sleeve to the hem:
 * past the end of a shorter one (0.6) the sleeve's last 5 cm stood out from the arm and its hem turned up.
 */
const UPPER_ARM = 0.8;
/** Round the armpit (m) the skin left by an arm cut off at the armhole is evened out into the side of the body. */
const ARMPIT_REACH = 0.07;
const ARMPIT_SMOOTHING = 30;

/** Takes an arm off a form: at the armhole (the shoulder stays, closed by a flat plate) or just above the elbow. */
export function cutArm(surface: Surface, armpitY: number, arm: ArmRig, at: "armhole" | "upperArm"): Surface {
  const { positions, parts } = surface;
  const part = arm.side === 1 ? "armLeft" : "armRight";
  const along = arm.elbow.clone().sub(arm.joint);
  // The armpit: the outermost body point just under the arm's root.
  let armpitX = 0;
  for (let v = 0; v < parts.length; v++) {
    if (parts[v] !== part && Math.abs(positions[v * 3 + 1] - armpitY) < 0.01) armpitX = Math.max(armpitX, positions[v * 3] * arm.side);
  }
  const armpit = new Vector3(arm.side * armpitX, armpitY, arm.joint.z);
  const isArmhole = at === "armhole";
  const normal = isArmhole ? new Vector3(arm.side * Math.cos(ARMHOLE_LEAN), -Math.sin(ARMHOLE_LEAN), 0) : along.clone().normalize();
  const through = isArmhole ? armpit : arm.joint.clone().addScaledVector(along, UPPER_ARM);
  const point = new Vector3();
  const { surface: kept, rim } = cutSurface(surface, (v) => {
    const isBody = parts[v] !== part && positions[v * 3 + 1] < armpitY + 0.02;
    return isBody || positions[v * 3] * arm.side < 0 ? -1 : point.fromArray(positions, v * 3).sub(through).dot(normal);
  });
  if (isArmhole) {
    const near = Float32Array.from(kept.parts, (_, v) => Math.max(0, 1 - point.fromArray(kept.positions, v * 3).distanceTo(armpit) / ARMPIT_REACH));
    smoothSurface(kept.positions, kept.triangles, near, ARMPIT_SMOOTHING, 0);
  }
  return isArmhole ? closeRim(kept, rim) : roundRim(kept, rim, normal);
}
