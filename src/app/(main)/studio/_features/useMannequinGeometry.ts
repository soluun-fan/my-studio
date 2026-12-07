"use client";

import { useEffect, useMemo } from "react";
import type { Figure } from "@/types/garment3d";
import type { Measurements } from "@/types/pattern";
import { buildTorsoGeometry } from "./buildTorsoGeometry";
import { mannequinTorso } from "./mannequinTorso";

/** Mannequin torso sized to the body measurements and figure only; a dress form reaches just below the garment hem. */
export function useMannequinGeometry(measurements: Measurements, garmentHemY: number, figure: Figure) {
  const { kind, gender } = figure;
  const body = useMemo(() => {
    const profile = mannequinTorso(measurements, garmentHemY, { kind, gender });
    return { profile, torso: buildTorsoGeometry(profile) };
  }, [measurements, garmentHemY, kind, gender]);

  useEffect(() => () => body.torso.dispose(), [body]);
  return body;
}
