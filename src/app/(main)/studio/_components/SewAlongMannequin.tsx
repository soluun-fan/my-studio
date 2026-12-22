"use client";

import { useEffect, useMemo } from "react";
import type { MannequinMesh } from "@/types/mannequin";
import { drawnGeometry } from "../_features/drawnGeometry";
import { useMannequinGeometry } from "../_features/useMannequinGeometry";

/** A matte, warm white display mannequin: it stays quiet so the cloth is what is looked at. */
const MATTE = { color: "#e9e5de", roughness: 0.82, metalness: 0, sheen: 0.2, sheenColor: "#ffffff", sheenRoughness: 0.8 };

/** The sew-along's mannequin: the studio's body, head included, in matte white instead of the studio's black lacquer. */
export default function SewAlongMannequin({ mesh }: { mesh: MannequinMesh }) {
  const body = useMannequinGeometry(mesh, true);
  const head = useMemo(() => (mesh.heads ? drawnGeometry(mesh.heads.egg, 0) : null), [mesh]);
  useEffect(() => () => head?.dispose(), [head]);
  return (
    <group>
      <mesh geometry={body} castShadow receiveShadow>
        <meshPhysicalMaterial {...MATTE} />
      </mesh>
      {head && (
        <mesh geometry={head} castShadow receiveShadow>
          <meshPhysicalMaterial {...MATTE} />
        </mesh>
      )}
    </group>
  );
}
