import type { CutGarment } from "./cutGarment";
import type { prepareFall } from "./prepareFall";
import { liveView } from "./liveView";

/** What a frame shows of the live cloth: falling, its view (`liveView`); still being sewn, the loose points as they are. */
export function liveViewOf(cut: CutGarment, fall: ReturnType<typeof prepareFall> | null, loose: Float64Array) {
  return fall ? liveView(cut, fall.state, fall.formAt(fall.state.elapsed).field) : { positions: Float32Array.from(loose), tightness: new Float32Array(cut.looseCount) };
}
