import { girthAt } from "@/lib/body/girthAt";
import type { MannequinMesh } from "@/types/mannequin";

/** A tape round the avatar at height y (m, plan D10): round its trunk (and both legs, below the crotch), never the arms. */
export function bodyGirthAt(mannequin: MannequinMesh, y: number): number {
  const { position, index, regions, region } = mannequin;
  const isArm = (v: number) => regions[region[v]].startsWith("arm");
  const triangles: number[] = [];
  for (let t = 0; t < index.length; t += 3) {
    if (!isArm(index[t]) && !isArm(index[t + 1]) && !isArm(index[t + 2])) triangles.push(index[t], index[t + 1], index[t + 2]);
  }
  return girthAt(Float64Array.from(position), triangles, y);
}
