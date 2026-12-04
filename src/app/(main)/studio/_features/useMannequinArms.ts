"use client";

import { useMemo } from "react";
import type { ArmRig, MannequinDisplay, MannequinPose } from "@/types/garment3d";
import type { Measurements } from "@/types/pattern";
import { bodyProfile } from "./bodyProfile";
import { mannequinArmRig } from "./mannequinArmRig";

const NO_ARMS: ArmRig[] = [];

/** Posed arms of the dress form (body measurements only), or none when the arms are hidden. */
export function useMannequinArms(measurements: Measurements, display: MannequinDisplay, pose: MannequinPose) {
  return useMemo(
    () => (display === "full" ? mannequinArmRig(bodyProfile(measurements, 0), pose) : NO_ARMS),
    [measurements, display, pose],
  );
}
