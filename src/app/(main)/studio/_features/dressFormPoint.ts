import type { TorsoProfile } from "@/types/garment3d";
import { torsoPoint } from "./torsoPoint";

const bell = (value: number, centre: number, width: number) => Math.exp(-(((value - centre) / width) ** 2));
/** Angle distance on the circle, 0..PI. */
const angleTo = (theta: number, target: number) => Math.abs(Math.atan2(Math.sin(theta - target), Math.cos(theta - target)));

/**
 * Point on the sculpted dress-form torso. The plain ellipse loft is carved inward only (never outward, so the
 * measured girths stay maxima and the garment can never be cut by the form): a hollow between and under the bust,
 * a slight hollow above it toward the armpit, a pinched side waist and a spine groove, so it reads as a tailor's form.
 * theta = 0 faces front (+z), +PI/2 is the form's left side (+x).
 */
export function dressFormPoint(profile: TorsoProfile, theta: number, y: number, grow = 1): [number, number, number] {
  const bustY = profile.armpitY - 0.07;
  const frontness = Math.max(0, Math.cos(theta));
  const spineBand = bell(y, (profile.armpitY + profile.waistY) / 2, (profile.armpitY - profile.waistY) * 0.75);

  const carve =
    0.025 * bell(angleTo(theta, 0), 0, 0.12) * bell(y, bustY, 0.05) +
    0.03 * frontness * bell(y, bustY - 0.075, 0.035) +
    0.02 * (bell(angleTo(theta, 0.95), 0, 0.3) + bell(angleTo(theta, -0.95), 0, 0.3)) * bell(y, profile.armpitY + 0.015, 0.03) +
    0.025 * (bell(angleTo(theta, Math.PI / 2), 0, 0.5) + bell(angleTo(theta, -Math.PI / 2), 0, 0.5)) * bell(y, profile.waistY, 0.08) +
    0.03 * bell(angleTo(theta, Math.PI), 0, 0.12) * spineBand;

  return torsoPoint(profile, theta, y, grow * (1 - carve));
}
