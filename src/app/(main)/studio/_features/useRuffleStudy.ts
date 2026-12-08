"use client";

import { useState } from "react";
import { DEFAULT_SPEC, FABRIC_COLORS } from "@/lib/constants";
import type { FabricId } from "@/types/fabric";
import type { MannequinSettings } from "@/types/garment3d";
import { usePieceSelection } from "./usePieceSelection";

const MANNEQUIN: MannequinSettings = { kind: "body", gender: "female", display: "full", pose: "relaxed" };

/** The construction example uses the usual server solver and viewer, with a separate choice from exported patterns. */
export function useRuffleStudy() {
  const [material, setMaterial] = useState<FabricId>("poplin");
  const selection = usePieceSelection();
  return { spec: DEFAULT_SPEC, mannequin: MANNEQUIN, material, setMaterial, selection, fabricHex: FABRIC_COLORS[0].hex };
}
