"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { createDrapeState } from "@/lib/drape/createDrapeState";
import type { FabricId } from "@/types/fabric";
import type { ArmRig, TorsoProfile } from "@/types/garment3d";
import { advanceDrape } from "./advanceDrape";
import type { DrapeRun } from "./advanceDrape";
import { armLimbs } from "./armLimbs";
import { armPlateLimb } from "./armPlateLimb";
import type { useTeeDrape } from "./useTeeDrape";

/**
 * Drapes the tee on the form (and its arms or arm plates) a little every frame until it rests; `revision` tells threads
 * to redraw.
 */
export function useDrapeSimulation(drape: ReturnType<typeof useTeeDrape>, body: TorsoProfile, arms: ArmRig[], plates: ArmRig[], material: FabricId, isExploded: boolean) {
  const run = useMemo((): DrapeRun => ({
    state: drape.mesh ? createDrapeState(drape.mesh, FABRIC_PRESETS[material]) : null,
    limbs: [...armLimbs(arms, drape.profile.armpitY), ...plates.map((plate) => armPlateLimb(plate, drape.profile.armpitY))],
    revision: 0,
  }), [drape, material, arms, plates]);
  useFrame(() => advanceDrape(run, drape, body, isExploded));
  return run;
}
