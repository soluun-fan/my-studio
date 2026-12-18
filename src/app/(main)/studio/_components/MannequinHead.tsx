"use client";

import { useEffect, useMemo } from "react";
import type { Texture } from "three";
import type { MannequinHeads } from "@/types/mannequin";
import { drawnGeometry } from "../_features/drawnGeometry";
import { MANNEQUIN_GLOSS } from "../_features/mannequinGloss";

/** A body's head: a showroom mannequin's egg in the body's black lacquer. Cloth never meets it. */
export default function MannequinHead({ heads, reflection }: { heads: MannequinHeads; reflection: Texture | null }) {
  const head = useMemo(() => drawnGeometry(heads.egg, 0), [heads]);
  useEffect(() => () => head.dispose(), [head]);
  return (
    <mesh geometry={head} castShadow receiveShadow>
      <meshPhysicalMaterial {...MANNEQUIN_GLOSS} envMap={reflection} />
    </mesh>
  );
}
