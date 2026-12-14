"use client";

import { useMemo } from "react";
import PlainMeshObject from "@/components/deel/PlainMeshObject";
import { sashRingMesh } from "@/lib/deel/fitting/sashRingMesh";

/** The sash's colour when the photo shows no trim colour to take: a silk gold, the common deel sash. */
const SASH_GOLD = "#c9a227";

type DeelSashProps = { clouds: ArrayLike<number>[]; waistY: number; colour: string | null };

/** A sash (бүс) round the deel's waist, in the photo's trim colour. */
export default function DeelSash({ clouds, waistY, colour }: DeelSashProps) {
  const mesh = useMemo(() => sashRingMesh(clouds, waistY), [clouds, waistY]);
  if (!mesh) return null;
  return <PlainMeshObject mesh={mesh} color={colour ?? SASH_GOLD} roughness={0.35} />;
}
