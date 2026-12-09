import { Vector3 } from "three";

/** The middle of the skull, seen from between the eyes: hair is combed over it, and the hairline runs round it. */
export function skullCentre(eyeY: number, eyeZ: number): Vector3 {
  return new Vector3(0, eyeY + 0.03, eyeZ - 0.088);
}
