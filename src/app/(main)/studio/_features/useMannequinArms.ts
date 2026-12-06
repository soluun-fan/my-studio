"use client";

import { useMemo } from "react";
import { FIGURE } from "@/lib/constants";
import type { ArmRig, MannequinSettings } from "@/types/garment3d";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { bodyProfile } from "./bodyProfile";
import { mannequinArmRig } from "./mannequinArmRig";
import { sleeveHangFrames } from "./sleeveHangFrames";

const NO_ARMS: ArmRig[] = [];

/**
 * Posed arms of the mannequin, or none when they are hidden: a dress form shows them only with "full arms"; the
 * anatomical body always has them unless the mannequin is hidden. The body comes from the measurements and figure
 * only; the arms take the fitting pose of the drafted sleeves, so they sit inside them.
 */
export function useMannequinArms(spec: GarmentSpec, pattern: DraftedPattern, mannequin: MannequinSettings) {
  const { kind, gender, display, pose } = mannequin;
  const hasArms = kind === "body" ? display !== "none" : display === "full";
  return useMemo(
    () => (hasArms ? mannequinArmRig(bodyProfile(spec.measurements, 0, { kind, gender }), pose, sleeveHangFrames(spec, pattern), FIGURE[gender].arm) : NO_ARMS),
    [spec, pattern, hasArms, kind, gender, pose],
  );
}
