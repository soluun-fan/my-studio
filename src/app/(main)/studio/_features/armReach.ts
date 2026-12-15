import type { ArmJoints } from "@/types/mannequin";

/** How far a hand reaches past its `hand` point (m): the fingers. */
const FINGERS = 0.09;
const toCm = (metres: number) => Math.round(metres * 100) / 100;

/**
 * How far the arms reach (world m, to the cm): the widest from the middle, and the highest of their joints and hands.
 * Rounded, so a new body in the same pose frames the same.
 */
export function armReach(arms: ArmJoints[]): { halfWidth: number; topY: number } {
  const points = arms.flatMap((arm) => [arm.joint, arm.elbow, arm.wrist, arm.hand]);
  if (points.length === 0) return { halfWidth: 0, topY: -Infinity };
  const halfWidth = Math.max(...points.map(([x]) => Math.abs(x))) + FINGERS;
  const topY = Math.max(...points.map(([, y]) => y)) + FINGERS;
  return { halfWidth: toCm(halfWidth), topY: toCm(topY) };
}
