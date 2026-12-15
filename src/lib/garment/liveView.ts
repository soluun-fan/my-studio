import { clothTightness } from "@/lib/drape/clothTightness";
import type { DrapeState } from "@/types/drape";
import type { DistanceField } from "@/types/mannequin";
import type { CutGarment } from "./cutGarment";
import { standOffBody } from "./standOffBody";

/** The sewn cloth as separate pieces again, to draw: where each piece's points are (stood off the body `field`, when given) and how tight the cloth is there. */
export function liveView({ panels, first, looseCount }: CutGarment, state: DrapeState, field: DistanceField | null = null): { positions: Float32Array; tightness: Float32Array } {
  const positions = new Float32Array(looseCount * 3), tightness = new Float32Array(looseCount), tight = clothTightness(state);
  panels.forEach(({ particleOf }, k) => particleOf.forEach((v, local) => {
    const point = first[k] + local;
    tightness[point] = tight[v];
    for (let axis = 0; axis < 3; axis++) positions[point * 3 + axis] = state.positions[v * 3 + axis];
  }));
  if (field) standOffBody(positions, field);
  return { positions, tightness };
}
