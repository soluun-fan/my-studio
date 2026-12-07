"use client";

import { useMemo } from "react";
import type { MannequinSettings } from "@/types/garment3d";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { mannequinRigs } from "./mannequinRigs";

/** The mannequin's posed arms or arm plates, rebuilt only when the draft or the mannequin changes. */
export function useMannequinRigs(spec: GarmentSpec, pattern: DraftedPattern, mannequin: MannequinSettings) {
  return useMemo(() => mannequinRigs(spec, pattern, mannequin), [spec, pattern, mannequin]);
}
