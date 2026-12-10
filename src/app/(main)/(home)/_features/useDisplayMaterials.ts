"use client";

import { useEffect, useMemo } from "react";
import type { MeshPhysicalMaterial, Texture } from "three";
import type { ClothBase, DeelColourway } from "@/types/clothStory";
import { clothMaterial } from "./clothMaterial";
import { DEEL_COLOURWAYS } from "./deelColourways";

const DYED_THROUGH = 5000;

export function useDisplayMaterials(mask: Texture, brocade: Texture, bounds: ClothBase["bounds"]) {
  const materials = useMemo(() => {
    const entries = DEEL_COLOURWAYS.map((colourway) => {
      const { material, uniforms } = clothMaterial(mask, brocade, bounds, false, colourway);
      uniforms.uDyeReach.value = DYED_THROUGH;
      return [colourway.id, material] as const;
    });
    return Object.fromEntries(entries) as Record<DeelColourway["id"], MeshPhysicalMaterial>;
  }, [mask, brocade, bounds]);

  useEffect(() => () => Object.values(materials).forEach((material) => material.dispose()), [materials]);

  return materials;
}
