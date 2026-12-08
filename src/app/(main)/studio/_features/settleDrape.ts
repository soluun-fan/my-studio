import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { DRAPE_SECONDS, DRAPE_SUBSTEP } from "@/lib/constants";
import { createDrapeState } from "@/lib/drape/createDrapeState";
import { stepDrape } from "@/lib/drape/stepDrape";
import { clothFormOf } from "@/lib/mannequin/clothFormOf";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { ClothForm } from "@/types/cloth";
import type { DrapeRequest } from "@/types/drape";
import { armLimbs } from "./armLimbs";
import { buildTeeDrape } from "./buildTeeDrape";
import { centreOnBody } from "./centreOnBody";
import { sleeveSupport } from "./sleeveSupport";

/**
 * Drafts the tee, sews it round the mannequin and lets the cloth fall until it rests. Takes seconds of pure computation
 * (the same request always gives the same cloth), so only the drape worker and tests run it, never the page.
 */
export function settleDrape({ spec, fabric, mannequin: settings }: DrapeRequest) {
  const { mannequin, field } = clothFormOf({ measurements: spec.measurements, mannequin: settings });
  const isBareTorso = settings.kind === "form" && settings.display === "torso";
  const tee = buildTeeDrape(spec, draftPattern(spec), mannequin.arms);
  if (!tee.mesh) throw new Error("The pattern is missing a piece");
  centreOnBody(tee.mesh, tee.profile, mannequin);
  const limbs = armLimbs(mannequin.arms, tee.profile.armpitY, settings.kind === "form" && settings.display === "none" ? "shoulders" : settings.display);
  const form: ClothForm = { field, limbs, holdsSleeves: isBareTorso };
  const state = createDrapeState(tee.mesh, FABRIC_PRESETS[fabric]);
  while (state.elapsed < DRAPE_SECONDS) {
    if (isBareTorso) form.limbs = sleeveSupport(limbs, state.elapsed);
    stepDrape(state, form, DRAPE_SUBSTEP);
  }
  return { tee, mannequin, field, state, positions: state.positions };
}
