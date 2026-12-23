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
  const { mesh, state, form, formAt, wornAt } = prepareFall(sewn, sewn.loose, wearer, { main: tunedFabric(fabric, tuning), pieces: pieceFabrics, contacts: pieceContacts, trims });
  let isPosed = !wornAt;
  while (state.elapsed < DRAPE_SECONDS) {
    watch?.(state.positions, state.elapsed);
    // Sleeves worn underneath follow the arms into their pose, then rest exactly as they were draped (D-83).
    if (!isPosed && wornAt && sewn.worn) {
      const worn = wornAt(state.elapsed) ?? sewn.worn.positions, at = state.contact.own * 3;
      state.positions.set(worn, at);
      state.previous.set(worn, at);
      isPosed = worn === sewn.worn.positions;
    }
    stepDrape(state, formAt(state.elapsed), DRAPE_SUBSTEP);
  }
  const { design, cut, arranged, mannequin, field } = sewn;
  return { design, cut, arranged, mesh, mannequin, field, form, state, positions: state.positions };
}
