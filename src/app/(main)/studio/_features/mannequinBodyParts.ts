import { Quaternion, Vector3 } from "three";
import { BODY_PROPORTION } from "@/lib/constants";
import type { ArmRig, MannequinGender, TorsoProfile } from "@/types/garment3d";
import type { HandPart } from "./mannequinHandParts";

const upright = new Quaternion();

/**
 * Smooth ellipsoids that finish the anatomical body: the head (a little forward of the neck, the female head slightly
 * smaller) with its jaw, the floor of the pelvis between the thighs, and a foot under each ankle.
 */
export function mannequinBodyParts(profile: TorsoProfile, legs: ArmRig[], gender: MannequinGender): HandPart[] {
  const neckTop = profile.neckTopY ?? profile.neckY;
  const size = gender === "female" ? 0.94 : 1;
  const half = (BODY_PROPORTION.head / 2) * size;
  const part = (position: Vector3, scale: [number, number, number]): HandPart => ({ position, quaternion: upright, scale });
  return [
    part(new Vector3(0, neckTop + half * 0.72, 0.012), [half * 0.64, half, half * 0.82]),
    // Chin and jaw: tucked into the lower front of the head so they read as one shape with it.
    part(new Vector3(0, neckTop + half * 0.3, 0.028 * size), [half * 0.5, half * 0.42, half * 0.6]),
    part(new Vector3(0, profile.hemY + 0.005, 0), [profile.hem.a * 0.97, 0.045, profile.hem.b * 0.95]),
    ...legs.map((leg) => part(leg.wrist.clone().add(new Vector3(0, -leg.radii.wrist * 0.7, 0.055)), [leg.radii.wrist * 1.25, leg.radii.wrist * 0.9, 0.125 * size])),
  ];
}
