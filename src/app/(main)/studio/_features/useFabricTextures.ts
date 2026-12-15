"use client";

import { useEffect, useState } from "react";
import type { FabricDye, FabricId, FabricTextures, FabricWeave } from "@/types/fabric";
import { fabricTexture } from "./fabricTexture";
import { requestFabric } from "./requestFabric";

/**
 * One set of colour, height and roughness maps for a fabric in its colours, shared by every garment piece cut from it. The
 * set last drawn stays until the next one is ready (it says which weave, colour and fabric it is: `fabric`, null for the rib
 * bands); null before the first.
 */
export function useFabricTextures(weave: FabricWeave, { hex, print, printHex }: FabricDye, fabric: FabricId | null = null): FabricTextures | null {
  const [textures, setTextures] = useState<FabricTextures | null>(null);
  useEffect(() => {
    let isCurrent = true;
    void requestFabric(weave, { hex, print, printHex }).then(({ color, height, roughness }) => {
      if (!isCurrent) return;
      setTextures({ weave, hex, fabric, color: fabricTexture(color, true), height: fabricTexture(height, false), roughness: fabricTexture(roughness, false) });
    });
    return () => { isCurrent = false; };
  }, [weave, hex, print, printHex, fabric]);
  useEffect(() => () => { textures?.color.dispose(); textures?.height.dispose(); textures?.roughness.dispose(); }, [textures]);
  return textures;
}
