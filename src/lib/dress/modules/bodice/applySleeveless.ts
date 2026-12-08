import { cm } from "@/lib/dress/geometry/cm";
import { unitVector } from "@/lib/dress/geometry/unitVector";
import type { BodiceParts } from "@/types/dress";
import type { Point } from "@/types/pattern";

const moveToward = (from: Point, toward: Point, by: number): Point => {
  const direction = unitVector(from, toward);
  return { x: from.x + direction.x * by, y: from.y + direction.y * by };
};

/**
 * ALD p.28 sleeveless armhole (sleeve.md §4 steps 1–5): side seam in 1.5 each side, underarm up 1, shoulder
 * points 1 in along the shoulder, pitch points 1 in and 1 up; the armhole is redrawn through 3, 5, 7, 6, 4.
 * DECISION(D-11) TODO(pattern-maker): also applied to the easy block. Steps 2 and 5 are read as one rise of 1 cm.
 */
export function applySleeveless(parts: BodiceParts): BodiceParts {
  const backPitch = parts.backArmholeVia[0];
  const frontPitch = parts.frontArmholeVia[parts.frontArmholeVia.length - 1];
  const backShoulderFrom = parts.backShoulderDart ? parts.backShoulderDart.legB : parts.backNeckPoint;

  return {
    ...parts,
    backShoulderPoint: moveToward(parts.backShoulderPoint, backShoulderFrom, cm(1)), // point 4
    frontShoulderPoint: moveToward(parts.frontShoulderPoint, parts.bustDart.legB, cm(1)), // point 3
    backArmholeVia: [{ x: backPitch.x - cm(1), y: backPitch.y - cm(1) }], // point 5 (in = towards CB)
    frontArmholeVia: [{ x: frontPitch.x + cm(1), y: frontPitch.y - cm(1) }], // point 6 (in = towards CF)
    backSideScye: { x: parts.backSideScye.x - cm(1.5), y: parts.backSideScye.y - cm(1) }, // point 7, back
    frontSideScye: { x: parts.frontSideScye.x + cm(1.5), y: parts.frontSideScye.y - cm(1) }, // point 7, front
  };
}
