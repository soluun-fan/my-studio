"use client";

import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type { Group } from "three";
import type { LivePart } from "@/types/live";
import type { GarmentSpec } from "@/types/pattern";
import type { LiveClothLink } from "../_features/LiveClothLink";
import { VEST_MODEL_URL } from "../_features/vestModelUrl";
import { vestTrimMeshes } from "../_features/vestTrimMeshes";
import { vestTrimPoints } from "../_features/vestTrimPoints";

/**
 * The хантааз's knot button, cords and side buttons on the live cloth (D-77), as on the finished drape: each follows its button
 * place on the outer front every frame, so they move with the garment while it is sewn and falls. Drawn only, never simulated. Sewn
 * step by step, they go on at the last step (the buttons), not before.
 */
export default function LiveVestTrims({ link, spec }: { link: LiveClothLink; spec: GarmentSpec }) {
  const { scene } = useGLTF(VEST_MODEL_URL);
  const groups = useMemo(() => vestTrimMeshes(scene), [scene]);
  const holders = useRef<(Group | null)[]>([]);
  const found = useRef<{ part: LivePart; points: number[] } | null>(null);

  useFrame(() => {
    const outer = link.parts.find(({ pieceId }) => pieceId === "vestOuterFront"), stage = link.frame?.stage;
    const positions = stage && link.stages && stage.index < link.stages.length - 1 ? undefined : link.frame?.positions;
    if (outer && found.current?.part !== outer) found.current = { part: outer, points: vestTrimPoints(outer.uv, spec) };
    groups.forEach(({ button }, k) => {
      const holder = holders.current[k];
      if (!holder) return;
      holder.visible = Boolean(outer && positions);
      if (!outer || !positions || !found.current) return;
      const at = (outer.first + found.current.points[button]) * 3;
      holder.position.set(positions[at], positions[at + 1], positions[at + 2]);
    });
  });

  return (
    <>
      {groups.map(({ name, meshes }, k) => (
        <group key={name} ref={(holder) => { holders.current[k] = holder; }} visible={false}>
          {meshes.map((mesh) => <primitive key={mesh.uuid} object={mesh} />)}
        </group>
      ))}
    </>
  );
}
