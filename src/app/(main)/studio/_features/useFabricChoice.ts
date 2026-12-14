"use client";

import { useState } from "react";
import { DENIM_HEX, FABRIC_COLORS } from "@/lib/constants";
import type { FabricId } from "@/types/fabric";

/**
 * The chosen fabric and its colour. Denim comes in indigo: choosing it switches the colour to indigo (and leaving
 * it switches back) unless a colour was picked by hand (`pickedHex`), which is then kept for every fabric.
 */
export function useFabricChoice() {
  const [material, setMaterialState] = useState<FabricId>("jersey");
  const [pickedHex, setPickedHex] = useState<string | null>(null);
  const fabricHex = pickedHex ?? (material === "denim" ? DENIM_HEX : FABRIC_COLORS[0].hex);
  return { material, fabricHex, pickedHex, setMaterial: setMaterialState, setFabricHex: setPickedHex };
}
