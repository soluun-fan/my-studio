"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { BufferAttribute, BufferGeometry } from "three";
import type { LineSegments, Mesh } from "three";
import type { LiveClothLink } from "../_features/LiveClothLink";

/** The stitching line's glow and the needle at its head (logo pink, bright: not shaded). */
const GLOW = "#ff3d8b";
const NEEDLE_M = 0.006;
/** Most edges one assembly step sews along at once. */
const MOST_LINES = 10;

/**
 * The assembly step being sewn in «Амьдаар оёх» (a garment sewn step by step, `design.sewing`): each of its edges lit up from its start
 * to its end as the step goes on, a needle running at the head of the stitching.
 */
export default function LiveStageLines({ link }: { link: LiveClothLink }) {
  const lines = useRef<LineSegments>(null);
  const needles = useRef<(Mesh | null)[]>([]);
  const most = useMemo(() => Math.max(1, ...(link.stages ?? []).flatMap(({ lines: edges }) => edges.map((edge) => edge.length))), [link.stages]);
  const geometry = useMemo(() => {
    const built = new BufferGeometry();
    built.setAttribute("position", new BufferAttribute(new Float32Array(MOST_LINES * most * 6), 3));
    return built;
  }, [most]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(() => {
    const frame = link.frame, stage = frame?.stage, edges = (stage && link.stages?.[stage.index]?.lines) || [];
    if (lines.current) lines.current.visible = edges.length > 0;
    needles.current.forEach((needle, k) => { if (needle) needle.visible = k < edges.length; });
    if (!frame || !stage || edges.length === 0) return;
    const position = geometry.getAttribute("position") as BufferAttribute;
    const at = (v: number) => [frame.positions[v * 3], frame.positions[v * 3 + 1], frame.positions[v * 3 + 2]] as const;
    position.array.fill(0);
    edges.slice(0, MOST_LINES).forEach((edge, k) => {
      const reached = Math.max(1, Math.round(stage.share * (edge.length - 1)));
      for (let i = 0; i < Math.min(reached, edge.length - 1); i++) {
        position.setXYZ((k * most + i) * 2, ...at(edge[i]));
        position.setXYZ((k * most + i) * 2 + 1, ...at(edge[i + 1]));
      }
      needles.current[k]?.position.set(...at(edge[Math.min(reached, edge.length - 1)]));
    });
    position.needsUpdate = true;
  });

  return (
    <>
      <lineSegments ref={lines} geometry={geometry} frustumCulled={false} renderOrder={2}>
        <lineBasicMaterial color={GLOW} toneMapped={false} depthTest={false} transparent opacity={0.95} />
      </lineSegments>
      {Array.from({ length: MOST_LINES }, (_, k) => (
        <mesh key={k} ref={(needle) => { needles.current[k] = needle; }} visible={false} renderOrder={3}>
          <sphereGeometry args={[NEEDLE_M, 12, 8]} />
          <meshBasicMaterial color={GLOW} toneMapped={false} depthTest={false} />
        </mesh>
      ))}
    </>
  );
}
