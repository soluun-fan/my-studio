"use client";

import { useMemo } from "react";
import { FIGURE } from "@/lib/constants";
import type { ArmRig, MannequinSettings } from "@/types/garment3d";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { bodyProfile } from "./bodyProfile";
import { mannequinArmRig } from "./mannequinArmRig";
import { sleeveHangFrames } from "./sleeveHangFrames";

const NO_PLATES: ArmRig[] = [];

/**
 * A dress form without arms closes each armhole with an arm plate, as professional forms do: the sleeve hangs from it
 * instead of collapsing into the armpit. The plate sits where the posed arm's shoulder would be (see `armPlateLimb`).
 * Shown with the form's arms hidden; the anatomical body and "full arms" have real arms instead.
 */
export function useArmPlates(spec: GarmentSpec, pattern: DraftedPattern, mannequin: MannequinSettings) {
  const { kind, gender, display, pose } = mannequin;
  const hasPlates = kind === "form" && display !== "full";
  return useMemo(
    () => (hasPlates ? mannequinArmRig(bodyProfile(spec.measurements, 0, { kind, gender }), pose, sleeveHangFrames(spec, pattern), FIGURE[gender].arm) : NO_PLATES),
    [spec, pattern, hasPlates, kind, gender, pose],
  );
}
