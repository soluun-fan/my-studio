import type { BodyModel } from "@/types/body";

/** Centre (x, y, z) of a skeleton joint, by the name of the bone that starts there: the mean of its eight marker points. */
export function jointAt(model: BodyModel, positions: Float64Array, bone: string): [number, number, number] {
  const marker = model.joints[model.bones.find(({ name }) => name === bone)?.head ?? ""];
  const centre: [number, number, number] = [0, 0, 0];
  for (let k = 0; k < 8; k++) for (let c = 0; c < 3; c++) centre[c] += positions[(marker + k) * 3 + c] / 8;
  return centre;
}
