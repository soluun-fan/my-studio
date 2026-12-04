"use client";

import { useEffect, useMemo } from "react";
import type { FabricId, FabricTextures } from "@/types/fabric";
import { createKnitTexture } from "./createKnitTexture";

/** Share the same fabric-scale height, colour, and roughness textures across all garment pieces. */
export function useKnitTexture(material: FabricId = "jersey", rib = false): FabricTextures {
  const textures = useMemo(() => ({
    height: typeof document === "undefined" ? null : createKnitTexture(material, rib, "height"),
    color: typeof document === "undefined" ? null : createKnitTexture(material, rib, "color"),
    roughness: typeof document === "undefined" ? null : createKnitTexture(material, rib, "roughness"),
  }), [material, rib]);
  useEffect(() => () => Object.values(textures).forEach(texture => texture?.dispose()), [textures]);
  return textures;
}
