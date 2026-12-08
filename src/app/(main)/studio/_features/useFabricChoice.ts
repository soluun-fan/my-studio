"use client";

import { useState } from "react";
import { DENIM_HEX, FABRIC_COLORS } from "@/lib/constants";
import type { FabricDye, FabricId } from "@/types/fabric";
import { contrastingHex } from "./contrastingHex";
import type { PickedDye } from "./savedDesignSchema";

const NOTHING_PICKED: PickedDye = { fabricHex: null, print: "plain", printHex: null };

/**
 * The chosen fabric, its colour and its pattern. Denim comes in indigo: choosing it switches the colour to indigo (and leaving
 * it switches back) unless a colour was picked by hand, which is then kept for every fabric. Until its own colour is picked, a
 * pattern takes one that stands out on the cloth.
 */
export function useFabricChoice() {
  const [material, setMaterial] = useState<FabricId>("jersey");
  const [picked, setPicked] = useState<PickedDye>(NOTHING_PICKED);
  const hex = picked.fabricHex ?? (material === "denim" ? DENIM_HEX : FABRIC_COLORS[0].hex);
  const dye: FabricDye = { hex, print: picked.print, printHex: picked.printHex ?? contrastingHex(hex) };
  const changeDye = ({ hex: fabricHex, ...change }: Partial<FabricDye>) => setPicked((before) => ({ ...before, ...change, ...(fabricHex ? { fabricHex } : {}) }));
  return { material, setMaterial, dye, changeDye, picked, setPicked };
}
