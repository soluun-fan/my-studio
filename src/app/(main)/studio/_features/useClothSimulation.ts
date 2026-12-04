"use client";

import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import type { ArmRig, TorsoProfile } from "@/types/garment3d";
import type { FabricId } from "@/types/fabric";
import { advanceGarmentCloth } from "./advanceGarmentCloth";
import { createGarmentCloth } from "./createGarmentCloth";
import type { useGarmentGeometry } from "./useGarmentGeometry";

/** Fixed steps, bounded catch-up, and a finite settling period keep background tabs and idle views cheap. */
export function useClothSimulation(garment: ReturnType<typeof useGarmentGeometry>, body: TorsoProfile, arms: ArmRig[], material: FabricId, isExploded: boolean) {
  const cloth = useMemo(() => createGarmentCloth(garment.parts, garment.profile, material, arms, body), [garment, material, arms, body]);
  useFrame((_, delta) => advanceGarmentCloth(cloth, body, delta, isExploded));
  return cloth;
}
