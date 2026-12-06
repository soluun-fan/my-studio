"use client";

import { useEffect, useMemo } from "react";
import type { Figure } from "@/types/garment3d";
import type { Measurements } from "@/types/pattern";
import { bodyProfile } from "./bodyProfile";
import { buildTorsoGeometry } from "./buildTorsoGeometry";

/** Mannequin torso sized to the body measurements and figure only; a dress form reaches 12 cm below the garment hem. */
export function useMannequinGeometry(measurements: Measurements, garmentHemY: number, figure: Figure) {
  const { kind, gender } = figure;
  const body = useMemo(() => {
    const profile = bodyProfile(measurements, garmentHemY - 0.12, { kind, gender });
    return { profile, torso: buildTorsoGeometry(profile) };
  }, [measurements, garmentHemY, kind, gender]);

  useEffect(() => () => body.torso.dispose(), [body]);
  return body;
}
