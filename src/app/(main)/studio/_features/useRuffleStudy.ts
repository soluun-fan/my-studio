"use client";

import { useState } from "react";
import { DEFAULT_SPEC, FABRIC_COLORS } from "@/lib/constants";
import type { FabricDye, FabricId } from "@/types/fabric";
import type { MannequinSettings } from "@/types/garment3d";
import type { GarmentSpec } from "@/types/pattern";
import { usePieceSelection } from "./usePieceSelection";

/** The top ends above the waist: the camera frames this length (cm). */
const SPEC: GarmentSpec = { ...DEFAULT_SPEC, measurements: { ...DEFAULT_SPEC.measurements, length: 45 } };
const DYE: FabricDye = { hex: FABRIC_COLORS[4].hex, print: "plain", printHex: FABRIC_COLORS[1].hex };
const MANNEQUIN: MannequinSettings = { kind: "body", gender: "female", display: "full", pose: "relaxed" };

/** The construction example uses the usual server solver and viewer, with a separate choice from exported patterns. */
export function useRuffleStudy() {
  const [material, setMaterial] = useState<FabricId>("poplin");
  const selection = usePieceSelection();
  return { spec: SPEC, mannequin: MANNEQUIN, material, setMaterial, selection, dye: DYE };
}
