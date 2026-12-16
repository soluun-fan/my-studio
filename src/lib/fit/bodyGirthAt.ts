import { planeCrossings } from "@/lib/body/planeCrossings";
import type { MannequinMesh } from "@/types/mannequin";
import type { TapeLoop } from "@/types/tape";
import { tapeLoopOf } from "./tapeLoopOf";

/**
 * A tape round the avatar at height y (m, plan D10): round its trunk (and both legs, below the crotch), never the arms. The ring
 * (for the 3D tape) and its length (for the ease table); null where the body does not reach.
 */
export function bodyGirthAt(mannequin: Pick<MannequinMesh, "position" | "index" | "regions" | "region">, y: number): TapeLoop | null {
  const { position, index, regions, region } = mannequin;
  const isArm = (v: number) => regions[region[v]].startsWith("arm");
  const triangles: number[] = [];
  for (let t = 0; t < index.length; t += 3) {
    if (!isArm(index[t]) && !isArm(index[t + 1]) && !isArm(index[t + 2])) triangles.push(index[t], index[t + 1], index[t + 2]);
  }
  return tapeLoopOf(planeCrossings(Float64Array.from(position), triangles, y));
}
