"use client";

import { useMemo } from "react";
import type { ArmRig, MannequinDisplay, MannequinPose } from "@/types/garment3d";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { bodyProfile } from "./bodyProfile";
import { mannequinArmRig } from "./mannequinArmRig";
import { sleeveHangFrames } from "./sleeveHangFrames";

const NO_ARMS: ArmRig[] = [];

/**
 * Posed arms of the dress form, or none when the arms are hidden. The body comes from the measurements only; the
 * arms take the fitting pose of the drafted sleeves, so they sit inside them.
 */
export function useMannequinArms(spec: GarmentSpec, pattern: DraftedPattern, display: MannequinDisplay, pose: MannequinPose) {
  return useMemo(
    () => (display === "full" ? mannequinArmRig(bodyProfile(spec.measurements, 0), pose, sleeveHangFrames(spec, pattern)) : NO_ARMS),
    [spec, pattern, display, pose],
  );
}
