import { DRAPE_SECONDS, DRAPE_SUBSTEP } from "@/lib/constants";
import { tunedFabric } from "@/lib/cloth/tunedFabric";
import { stepDrape } from "@/lib/drape/stepDrape";
import type { MannequinRequest } from "@/types/mannequin";
import type { DrapeRequest, WornCloth } from "@/types/drape";
import { prepareFall } from "./prepareFall";
import { sewnGarmentOf } from "./sewnGarmentOf";
import { requestWearer } from "./requestWearer";

/**
 * Makes a garment the way it is made on a mannequin: sewn round it with its arms held out (`sewOnMannequin`), then let fall
 * until it rests, the arms moving into their pose inside it. Takes seconds of pure computation; the same request always gives
 * the same cloth. `watch` sees the cloth while it is sewn and at each step of the fall.
 */
export function settleGarment(request: DrapeRequest, watch?: (positions: Float64Array, elapsed: number) => void, worn?: WornCloth, wearer: MannequinRequest = requestWearer(request)) {
  const { spec, fabric, tuning, pieceFabrics, pieceContacts, construction, trims } = request;
  const sewn = sewnGarmentOf(spec, wearer, construction, worn, watch);
  const { mesh, state, form, formAt } = prepareFall(sewn, sewn.loose, wearer, { main: tunedFabric(fabric, tuning), pieces: pieceFabrics, contacts: pieceContacts, trims });
  while (state.elapsed < DRAPE_SECONDS) {
    watch?.(state.positions, state.elapsed);
    stepDrape(state, formAt(state.elapsed), DRAPE_SUBSTEP);
  }
  const { design, cut, arranged, mannequin, field } = sewn;
  return { design, cut, arranged, mesh, mannequin, field, form, state, positions: state.positions };
}
