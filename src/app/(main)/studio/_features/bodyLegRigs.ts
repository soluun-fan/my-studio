import { Vector3 } from "three";
import { BODY_PROPORTION } from "@/lib/constants";
import type { ArmRig, TorsoProfile } from "@/types/garment3d";

/** Ramanujan's ellipse perimeter: the hip girth, which scales the legs. */
const girthOf = ({ a, b }: { a: number; b: number }) => Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b)));

/**
 * The anatomical body's legs, standing straight, as limb rigs (hip joint → knee → ankle; the "hand" point is the toe)
 * so they are drawn like the arms. Girths are adult shares of the hip girth: thigh ≈ 58%, knee ≈ 37%, calf ≈ 36%, ankle
 * ≈ 22%. The thighs meet under the pelvis and the legs taper slightly inward to the ankles.
 */
export function bodyLegRigs(profile: TorsoProfile): ArmRig[] {
  const toRadius = (share: number) => (girthOf(profile.hem) * share) / (2 * Math.PI);
  const thigh = toRadius(0.58);
  const radii = { deltoid: thigh * 1.04, bicep: thigh, elbow: toRadius(0.37), forearm: toRadius(0.36), wrist: toRadius(0.22) };
  const kneeY = profile.neckY * BODY_PROPORTION.knee;
  const ankleY = profile.neckY * BODY_PROPORTION.ankle;
  return ([-1, 1] as const).map((side): ArmRig => {
    const joint = new Vector3(side * profile.hem.a * 0.47, profile.hemY + 0.03, -0.005);
    const elbow = new Vector3(side * profile.hem.a * 0.4, kneeY, 0.008);
    const wrist = new Vector3(side * profile.hem.a * 0.36, ankleY, -0.012);
    const hand = wrist.clone().add(new Vector3(0, -ankleY * 0.7, 0.13));
    return { side, joint, elbow, wrist, hand, radii };
  });
}
