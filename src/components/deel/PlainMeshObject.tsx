"use client";

import { useEffect, useMemo } from "react";
import { DoubleSide } from "three";
import type { PlainMesh } from "@/types/deelFitting";
import { plainGeometry } from "@/lib/deel/fitting/plainGeometry";

type PlainMeshObjectProps = { mesh: PlainMesh; color: string; roughness?: number };

/** One plain mesh drawn with a fabric-like, two-sided material. */
export default function PlainMeshObject({ mesh, color, roughness = 0.62 }: PlainMeshObjectProps) {
  const geometry = useMemo(() => plainGeometry(mesh), [mesh]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial color={color} roughness={roughness} metalness={0.02} side={DoubleSide} />
    </mesh>
  );
}
