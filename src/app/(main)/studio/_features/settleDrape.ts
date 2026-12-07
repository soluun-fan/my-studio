import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { DRAPE_SECONDS, DRAPE_SUBSTEP } from "@/lib/constants";
import { createDrapeState } from "@/lib/drape/createDrapeState";
import { stepDrape } from "@/lib/drape/stepDrape";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { DrapeRequest } from "@/types/drape";
import { armLimbs } from "./armLimbs";
import { armPlateLimb } from "./armPlateLimb";
import { buildTeeDrape } from "./buildTeeDrape";
import { mannequinRigs } from "./mannequinRigs";
import { mannequinTorso } from "./mannequinTorso";
import { sleeveSupport } from "./sleeveSupport";

/**
 * Drafts the tee, sews it round the mannequin and lets the cloth fall until it rests. Takes seconds of pure computation
 * (the same request always gives the same cloth), so only the drape worker and tests run it, never the page.
 */
export function settleDrape({ spec, fabric, mannequin }: DrapeRequest) {
  const pattern = draftPattern(spec);
  const { arms, plates } = mannequinRigs(spec, pattern, mannequin);
  const tee = buildTeeDrape(spec, pattern, arms);
  if (!tee.mesh) throw new Error("The pattern is missing a piece");
  const { armpitY, hemY } = tee.profile;
  const body = mannequinTorso(spec.measurements, hemY, mannequin);
  const limbs = [...armLimbs(arms, armpitY), ...plates.map((plate) => armPlateLimb(plate, armpitY))];
  const isBareTorso = mannequin.kind === "form" && mannequin.display === "torso";
  const caps = isBareTorso ? mannequinRigs(spec, pattern, { ...mannequin, display: "shoulders" }).plates.map((cap) => armPlateLimb(cap, armpitY)) : [];
  const state = createDrapeState(tee.mesh, FABRIC_PRESETS[fabric]);
  while (state.elapsed < DRAPE_SECONDS) stepDrape(state, body, isBareTorso ? sleeveSupport(caps, state.elapsed) : limbs, DRAPE_SUBSTEP);
  return { tee, body, positions: state.positions };
}
