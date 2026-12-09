import type { BodyModel } from "@/types/body";

/** Height (m) of a skeleton joint on a composed body: the middle of its eight marker points. */
export function jointHeight(model: BodyModel, positions: ArrayLike<number>, marker: string): number {
  let sum = 0;
  for (let k = 0; k < 8; k++) sum += positions[(model.joints[marker] + k) * 3 + 1];
  return sum / 8;
}
