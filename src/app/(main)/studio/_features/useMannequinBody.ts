"use client";

import { useEffect, useMemo } from "react";
import type { Figure, TorsoProfile } from "@/types/garment3d";
import { bodyLegRigs } from "./bodyLegRigs";
import { buildArmGeometry } from "./buildArmGeometry";
import { mannequinBodyParts } from "./mannequinBodyParts";

/** Legs, head and feet of the anatomical body (nothing for a dress form); geometry is disposed when the body changes. */
export function useMannequinBody(profile: TorsoProfile, figure: Figure) {
  const body = useMemo(() => {
    if (figure.kind !== "body") return { legs: [], parts: [] };
    const rigs = bodyLegRigs(profile);
    return { legs: rigs.map(buildArmGeometry), parts: mannequinBodyParts(profile, rigs, figure.gender) };
  }, [profile, figure.kind, figure.gender]);
  useEffect(() => () => body.legs.forEach((leg) => leg.dispose()), [body]);
  return body;
}
