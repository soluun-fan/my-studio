import { DRAPE_FRAME_BUDGET_MS, DRAPE_SECONDS, DRAPE_SEWING_SECONDS, DRAPE_SUBSTEP } from "@/lib/constants";
import { stepDrape } from "@/lib/drape/stepDrape";
import type { ClothLimb } from "@/types/cloth";
import type { DrapeState } from "@/types/drape";
import type { TorsoProfile } from "@/types/garment3d";
import type { buildTeeDrape } from "./buildTeeDrape";
import { updateDrapeParts } from "./updateDrapeParts";

export type DrapeRun = { state: DrapeState | null; limbs: ClothLimb[]; revision: number };

/**
 * Runs drape substeps for at most the frame budget, until the cloth has had DRAPE_SECONDS to settle, then copies it
 * into the render meshes and bumps `revision` (threads redraw on it). The result does not depend on frame rate: only
 * the number of fixed substeps does.
 */
export function advanceDrape(run: DrapeRun, drape: ReturnType<typeof buildTeeDrape>, body: TorsoProfile, paused: boolean) {
  const { state } = run;
  if (!state || paused || state.elapsed >= DRAPE_SECONDS) return;
  const started = performance.now();
  while (state.elapsed < DRAPE_SECONDS && performance.now() - started < DRAPE_FRAME_BUDGET_MS) {
    stepDrape(state, body, run.limbs, DRAPE_SUBSTEP);
  }
  // While the pieces are still being sewn the arranged garment stays on screen: shrinking pieces look like rubber.
  if (state.elapsed < DRAPE_SEWING_SECONDS) return;
  updateDrapeParts(state.positions, drape.parts, drape.panels, drape.stitches);
  run.revision++;
}
