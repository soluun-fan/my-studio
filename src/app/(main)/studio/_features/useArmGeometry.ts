"use client";

import { useEffect, useMemo } from "react";
import type { ArmRig } from "@/types/garment3d";
import { buildArmGeometry } from "./buildArmGeometry";
import { mannequinHandParts } from "./mannequinHandParts";

/** Arm surfaces and hand parts for the posed mannequin; geometry is disposed when the pose or body changes. */
export function useArmGeometry(rigs: ArmRig[]) {
  const arms = useMemo(() => rigs.map((rig) => ({ side: rig.side, limb: buildArmGeometry(rig), hand: mannequinHandParts(rig) })), [rigs]);
  useEffect(() => () => arms.forEach((arm) => arm.limb.dispose()), [arms]);
  return arms;
}
