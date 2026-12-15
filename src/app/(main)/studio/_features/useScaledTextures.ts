"use client";

import { useEffect, useMemo } from "react";
import type { FabricTextures } from "@/types/fabric";

/**
 * A fabric's maps with its texture drawn `scale` times its real size: copies sharing the pictures (uploaded once), repeating
 * fewer times over the cloth. At scale 1 the shared maps themselves.
 */
export function useScaledTextures(textures: FabricTextures, scale: number): FabricTextures {
  const scaled = useMemo(() => {
    if (scale === 1) return null;
    const copy = (texture: FabricTextures["color"]) => {
      const one = texture.clone();
      one.repeat.copy(texture.repeat).divideScalar(scale);
      return one;
    };
    return { ...textures, color: copy(textures.color), height: copy(textures.height), roughness: copy(textures.roughness) };
  }, [textures, scale]);
  useEffect(() => () => { scaled?.color.dispose(); scaled?.height.dispose(); scaled?.roughness.dispose(); }, [scaled]);
  return scaled ?? textures;
}
