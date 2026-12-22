"use client";

import { useEffect, useMemo } from "react";
import { FABRIC_TILE_MM } from "@/lib/constants";
import type { FabricTextures } from "@/types/fabric";

/**
 * A fabric's maps with its texture drawn `scale` times its real size and its print moved by `shift` (mm across and along the
 * piece, D-72: the print matched at the seams): copies sharing the pictures (uploaded once). At scale 1 and no shift the shared
 * maps themselves.
 */
export function useScaledTextures(textures: FabricTextures, scale: number, shift?: { dx: number; dy: number }): FabricTextures {
  const dx = shift?.dx ?? 0, dy = shift?.dy ?? 0;
  const scaled = useMemo(() => {
    if (scale === 1 && dx === 0 && dy === 0) return null;
    const tile = FABRIC_TILE_MM * scale;
    const copy = (texture: FabricTextures["color"]) => {
      const one = texture.clone();
      one.repeat.copy(texture.repeat).divideScalar(scale);
      // The texture's rows run up the cloth (it is flipped on upload), so a print moved down the piece moves the other way in t.
      // A picture's tile is not square (D-77): its own repeat (tiles per metre) gives the shift.
      if (textures.normal) one.offset.set((dx * one.repeat.x) / 1000, (-dy * one.repeat.y) / 1000);
      else one.offset.set(dx / tile, -dy / tile);
      return one;
    };
    const pictured = textures.normal && textures.anisotropy ? { normal: copy(textures.normal), anisotropy: copy(textures.anisotropy) } : {};
    return { ...textures, color: copy(textures.color), height: copy(textures.height), roughness: copy(textures.roughness), ...pictured };
  }, [textures, scale, dx, dy]);
  useEffect(() => () => { scaled?.color.dispose(); scaled?.height.dispose(); scaled?.roughness.dispose(); scaled?.normal?.dispose(); scaled?.anisotropy?.dispose(); }, [scaled]);
  return scaled ?? textures;
}
