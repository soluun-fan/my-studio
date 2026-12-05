"use client";

import { useEffect, useMemo } from "react";
import type { Measurements } from "@/types/pattern";
import { bodyProfile } from "./bodyProfile";
import { buildTorsoGeometry } from "./buildTorsoGeometry";
import { dressFormTapeLines } from "./dressFormTapeLines";

/** Dress-form torso and its style tapes, sized to the body measurements only; reaches 12 cm below the garment hem. */
export function useMannequinGeometry(measurements: Measurements, garmentHemY: number) {
  const body = useMemo(() => {
    const profile = bodyProfile(measurements, garmentHemY - 0.12);
    return { profile, torso: buildTorsoGeometry(profile), tapes: dressFormTapeLines(profile) };
  }, [measurements, garmentHemY]);

  useEffect(() => () => body.torso.dispose(), [body]);
  return body;
}
