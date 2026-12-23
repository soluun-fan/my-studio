"use client";

import { useGLTF } from "@react-three/drei";
import { useMemo } from "react";
import type { DrapedPart } from "@/types/drape";
import type { GarmentSpec } from "@/types/pattern";
import { VEST_MODEL_URL } from "../_features/vestModelUrl";
import { vestTrimAnchors } from "../_features/vestTrimAnchors";
import { vestTrimMeshes } from "../_features/vestTrimMeshes";

/**
 * The хантааз's fastenings on the draped garment (D-77), taken from the owner's model: the black knot button and its cords with
 * gold beads at the flap's corner, the small gold buttons with black loops on the right side. Each sits where its button place
 * lies on the draped outer front; drawn only, never draped.
 */
export default function VestTrims({ parts, spec }: { parts: DrapedPart[]; spec: GarmentSpec }) {
  const { scene } = useGLTF(VEST_MODEL_URL);
  const groups = useMemo(() => vestTrimMeshes(scene), [scene]);
  const anchors = useMemo(() => vestTrimAnchors(parts, spec), [parts, spec]);
  if (!anchors) return null;
  return (
    <>
      {groups.map(({ name, button, meshes }) => (
        <group key={name} position={anchors[button]}>
          {meshes.map((mesh) => <primitive key={mesh.uuid} object={mesh} />)}
        </group>
      ))}
    </>
  );
}
