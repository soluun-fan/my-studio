"use client";

import { useEffect, useMemo } from "react";
import type { Texture } from "three";
import type { MannequinGender, MannequinLook } from "@/types/garment3d";
import type { MannequinHeads } from "@/types/mannequin";
import { drawFaceColour } from "../_features/drawFaceColour";
import { eyeGeometry } from "../_features/eyeGeometry";
import { MANNEQUIN_FINISHES } from "../_features/mannequinFinishes";
import { useHeadGeometries } from "../_features/useHeadGeometries";

/** A body's head in the look that was picked: a showroom or shop mannequin's egg, or the person's own face with eyes and combed hair. */
export default function MannequinHead({ heads, gender, look, reflection }: { heads: MannequinHeads; gender: MannequinGender; look: MannequinLook; reflection: Texture | null }) {
  const { head, hair } = useHeadGeometries(heads, gender, look === "shop" || look === "gloss");
  const eye = useMemo(() => eyeGeometry(heads.eyes.radius), [heads]);
  useEffect(() => () => eye.dispose(), [eye]);
  const finish = MANNEQUIN_FINISHES[look], isNatural = look === "natural";
  return (
    <group>
      <mesh geometry={head} castShadow receiveShadow>
        <meshPhysicalMaterial key={`${look}-${gender}`} {...finish.skin} envMap={reflection} {...(isNatural && { onBeforeCompile: (shader) => drawFaceColour(shader, heads.eyes, gender), customProgramCacheKey: () => "face" })} />
      </mesh>
      {hair && (
        <mesh geometry={hair} castShadow receiveShadow>
          <meshPhysicalMaterial key={look} {...finish.hair} envMap={reflection} />
        </mesh>
      )}
      {hair && heads.eyes.centres.map((centre) => (
        <mesh key={centre[0]} geometry={eye} position={centre}>
          <meshPhysicalMaterial key={look} {...finish.eye} envMap={reflection} vertexColors={isNatural} />
        </mesh>
      ))}
    </group>
  );
}
