"use client";

import { useEffect, useMemo } from "react";
import type { ArmRig } from "@/types/garment3d";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { buildTeeDrape } from "./buildTeeDrape";

/** The tee as one sewn cloth (meshed from the flat pattern), rebuilt and disposed when the draft or the pose changes. */
export function useTeeDrape(spec: GarmentSpec, pattern: DraftedPattern, arms: ArmRig[]) {
  const drape = useMemo(() => buildTeeDrape(spec, pattern, arms), [spec, pattern, arms]);
  useEffect(() => () => drape.parts.forEach((part) => part.geometry.dispose()), [drape]);
  return drape;
}
