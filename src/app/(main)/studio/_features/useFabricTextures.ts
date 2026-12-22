"use client";

import { useEffect, useState } from "react";
import type { FabricDye, FabricId, FabricTextures, FabricWeave } from "@/types/fabric";
import { fabricTexture } from "./fabricTexture";
import { imageFabricTextures } from "./imageFabricTextures";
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
    const drawn = async (): Promise<FabricTextures> => {
      // A fabric made from pictures (D-76) shows them; drawn as its weave if they cannot be loaded.
      const pictured = await imageFabricTextures(fabric, weave, { hex, print, printHex }).catch(() => null);
      if (pictured) return pictured;
      const { color, height, roughness } = await requestFabric(weave, { hex, print, printHex });
      return { weave, hex, fabric, color: fabricTexture(color, true), height: fabricTexture(height, false), roughness: fabricTexture(roughness, false) };
    };
    void drawn().then((next) => { if (isCurrent) setTextures(next); });
    return () => { isCurrent = false; };
  }, [weave, hex, print, printHex, fabric]);
  // Pictures are shared by every garment that shows them, and kept.
  useEffect(() => () => { if (textures?.normal) return; textures?.color.dispose(); textures?.height.dispose(); textures?.roughness.dispose(); }, [textures]);
  return textures;
}
