"use client";

import { useState } from "react";
import { DEFAULT_SPEC, FABRIC_COLORS } from "@/lib/constants";
import type { FabricDye, FabricId } from "@/types/fabric";
import type { GarmentSpec } from "@/types/pattern";
import { DISPLAY_FIGURES } from "./displayFigures";
import { START_MANNEQUIN } from "./startMannequin";
import { usePieceSelection } from "./usePieceSelection";

const { bust, waist } = DISPLAY_FIGURES.female.girths;
/** Cut to the display mannequin that wears it. The top ends above the waist: the camera frames this length (cm). */
const SPEC: GarmentSpec = { ...DEFAULT_SPEC, measurements: { ...DEFAULT_SPEC.measurements, chest: bust, waist, length: 45 } };
const DYE: FabricDye = { hex: FABRIC_COLORS[4].hex, print: "plain", printHex: FABRIC_COLORS[1].hex };

/** The construction example uses the usual server solver and viewer, with a separate choice from exported patterns. */
export function useRuffleStudy() {
  const [material, setMaterial] = useState<FabricId>("poplin");
  const selection = usePieceSelection();
  return { spec: SPEC, mannequin: START_MANNEQUIN, material, setMaterial, selection, dye: DYE };
}
