import { planeCrossings } from "@/lib/body/planeCrossings";
import type { BodyRegion } from "@/types/body";
import type { MannequinMesh } from "@/types/mannequin";
import type { TapeLoop } from "@/types/tape";
import { tapeLoopOf } from "./tapeLoopOf";

/** The parts a girth tape goes round: the trunk and legs (both legs together below the crotch, as a skirt meets them), never arms or head. */
const TAPED: BodyRegion[] = ["torso", "neck", "legLeft", "legRight"];

/** The tape round the avatar (or form) at height y (m), over the hollows; null where the body does not reach. */
export function bodyGirthAt(body: Pick<MannequinMesh, "position" | "index" | "regions" | "region">, y: number): TapeLoop | null {
  const wanted = new Set(TAPED.map((name) => body.regions.indexOf(name)).filter((at) => at >= 0));
  const { index, region } = body;
  const kept: number[] = [];
  for (let t = 0; t < index.length; t += 3) {
    const [a, b, c] = [index[t], index[t + 1], index[t + 2]];
    if (wanted.has(region[a]) && wanted.has(region[b]) && wanted.has(region[c])) kept.push(a, b, c);
  }
  return tapeLoopOf(planeCrossings(Float64Array.from(body.position), kept, y));
}
