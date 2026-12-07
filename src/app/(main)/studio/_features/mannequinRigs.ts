import { FIGURE } from "@/lib/constants";
import type { ArmRig, MannequinSettings } from "@/types/garment3d";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { bodyProfile } from "./bodyProfile";
import { mannequinArmRig } from "./mannequinArmRig";
import { sleeveHangFrames } from "./sleeveHangFrames";

/**
 * What fills the armholes of the mannequin: posed `arms` (the anatomical body, or a dress form with "full arms") or, on
 * a form without arms, the `plates` professional forms close each armhole with, so the sleeve hangs from them instead of
 * collapsing into the armpit (see `armPlateLimb`). A form's bare `torso` and a hidden body have neither. Both take the fitting pose of the drafted
 * sleeves, so they sit inside them; their size comes from the measurements and figure only.
 */
export function mannequinRigs(spec: GarmentSpec, pattern: DraftedPattern, { kind, gender, display, pose }: MannequinSettings): { arms: ArmRig[]; plates: ArmRig[] } {
  if (kind === "body" ? display === "none" : display === "torso") return { arms: [], plates: [] };
  const rigs = mannequinArmRig(bodyProfile(spec.measurements, 0, { kind, gender }), pose, sleeveHangFrames(spec, pattern), FIGURE[gender].arm);
  return kind === "body" || display === "full" ? { arms: rigs, plates: [] } : { arms: [], plates: rigs };
}
