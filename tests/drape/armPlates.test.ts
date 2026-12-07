import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC, DRAPE_SECONDS, DRAPE_SUBSTEP, FIGURE } from "@/lib/constants";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { createDrapeState } from "@/lib/drape/createDrapeState";
import { stepDrape } from "@/lib/drape/stepDrape";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { armPlateLimb } from "@/app/(main)/studio/_features/armPlateLimb";
import { bodyProfile } from "@/app/(main)/studio/_features/bodyProfile";
import { buildTeeDrape } from "@/app/(main)/studio/_features/buildTeeDrape";
import { mannequinArmRig } from "@/app/(main)/studio/_features/mannequinArmRig";
import { sleeveHangFrames } from "@/app/(main)/studio/_features/sleeveHangFrames";
import { underarmCrossings } from "./underarmCrossings";

const pattern = draftPattern(DEFAULT_SPEC);
const drape = buildTeeDrape(DEFAULT_SPEC, pattern);
const mesh = drape.mesh!;
const plates = mannequinArmRig(bodyProfile(DEFAULT_SPEC.measurements, 0), "relaxed", sleeveHangFrames(DEFAULT_SPEC, pattern), FIGURE.male.arm)
  .map((rig) => armPlateLimb(rig, drape.profile.armpitY));

describe("dress form arm plates", () => {
  it("hold a limp jersey sleeve open, so its underarm no longer folds through itself", () => {
    const body = bodyProfile(DEFAULT_SPEC.measurements, drape.profile.hemY - 0.12);
    const state = createDrapeState(mesh, FABRIC_PRESETS.jersey);
    for (let step = 0; step < Math.round(DRAPE_SECONDS / DRAPE_SUBSTEP); step++) stepDrape(state, body, plates, DRAPE_SUBSTEP);
    expect(underarmCrossings(state.positions, mesh.triangles, drape.profile.armpitY)).toBe(0);
  }, 120000);
});
