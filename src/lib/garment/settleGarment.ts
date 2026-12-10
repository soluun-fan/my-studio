import { DRAPE_SECONDS, DRAPE_SUBSTEP } from "@/lib/constants";
import { stepDrape } from "@/lib/drape/stepDrape";
import type { DrapeRequest, WornCloth } from "@/types/drape";
import { prepareFall } from "./prepareFall";
import { sewnGarmentOf } from "./sewnGarmentOf";
import { requestWearer } from "./requestWearer";

/**
 * The fall ends sooner once the cloth is still: over a tenth of a second its points moved less than `REST_MEAN` (m) on average
 * and `REST_MOST` at most. A jersey tee on a man rests at 1.5 s, denim at 1.7 s; satin never quite does, and falls the whole 2 s.
 */
const REST_SECONDS = 0.1;
const REST_MEAN = 0.00005;
const REST_MOST = 0.001;

/** Whether the cloth has moved no more since `before` than cloth at rest does. */
function isStill(positions: Float64Array, before: Float64Array, count: number) {
  let total = 0;
  for (let v = 0; v < count; v++) {
    const i = v * 3, moved = Math.hypot(positions[i] - before[i], positions[i + 1] - before[i + 1], positions[i + 2] - before[i + 2]);
    if (moved > REST_MOST) return false;
    total += moved;
  }
  return total / count < REST_MEAN;
}

/**
 * Makes a garment the way it is made on a mannequin: sewn round it with its arms held out (`sewOnMannequin`), then let fall
 * until it rests, the arms moving into their pose inside it: for `DRAPE_SECONDS`, or less once the cloth is still. Takes seconds
 * of pure computation; the same request always gives the same cloth.
 */
export function settleGarment(request: DrapeRequest, watch?: (positions: Float64Array, elapsed: number) => void, worn?: WornCloth) {
  const { spec, fabric, construction } = request;
  const wearer = requestWearer(request);
  const sewn = sewnGarmentOf(spec, wearer, construction, worn);
  const { mesh, state, form, formAt, restsFrom } = prepareFall(sewn, sewn.loose, wearer, fabric);
  const own = state.contact.own, checkEvery = Math.round(REST_SECONDS / DRAPE_SUBSTEP);
  let before = state.positions.slice(0, own * 3);
  for (let substep = 1; state.elapsed < DRAPE_SECONDS; substep++) {
    watch?.(state.positions, state.elapsed);
    stepDrape(state, formAt(state.elapsed), DRAPE_SUBSTEP);
    if (substep % checkEvery !== 0) continue;
    if (state.elapsed >= restsFrom && !state.contact.isTangled && isStill(state.positions, before, own)) break;
    before = state.positions.slice(0, own * 3);
  }
  const { design, cut, arranged, mannequin, field } = sewn;
  return { design, cut, arranged, mesh, mannequin, field, form, state, positions: state.positions };
}
