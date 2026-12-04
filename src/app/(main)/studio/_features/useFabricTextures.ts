"use client";

import { useEffect, useMemo } from "react";
import type { FabricTextures, FabricWeave } from "@/types/fabric";
import { createFabricTextures } from "./createFabricTextures";

const NONE: FabricTextures = { height: null, color: null, roughness: null };

/** One set of colour, height and roughness maps for a fabric in a colour, shared by every garment piece cut from it. */
export function useFabricTextures(weave: FabricWeave, hex: string): FabricTextures {
  const textures = useMemo(() => (typeof document === "undefined" ? NONE : createFabricTextures(weave, hex)), [weave, hex]);
  useEffect(() => () => Object.values(textures).forEach(texture => texture?.dispose()), [textures]);
  return textures;
}
