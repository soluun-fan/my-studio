"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { AdditiveBlending, BufferAttribute, BufferGeometry } from "three";
import type { LineSegments, Mesh } from "three";
import type { LiveClothLink } from "../_features/LiveClothLink";
import { stageStitches } from "../_features/stageStitches";

/** The edge being sewn glows logo pink; the thread left behind the needle and the needle's light are gold (owner, 2026-12-23). */
const GLOW = "#ff3d8b", THREAD = "#ffc94d", NEEDLE = "#ffe08a";
const NEEDLE_M = 0.0035, HALO_M = 0.008;
/** Most edges one assembly step sews along at once. */
const MOST_LINES = 10;

const linesOf = (count: number) => {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(count * 6), 3));
  return geometry;
};

/**
 * The assembly step being sewn in «Амьдаар оёх» (a garment sewn step by step, `design.sewing`): each of its edges glows, and a gold
 * needle light runs along it from its start to its end, leaving the thread behind it. The needle follows `stageStitches`, as the
 * machine heard does, so both start and stop together.
 */
export default function LiveStageLines({ link }: { link: LiveClothLink }) {
  const glow = useRef<LineSegments>(null), thread = useRef<LineSegments>(null);
  const needles = useRef<(Mesh | null)[]>([]);
  const most = useMemo(() => Math.max(1, ...(link.stages ?? []).flatMap(({ lines: edges }) => edges.map((edge) => edge.length))), [link.stages]);
  const [edgeGeometry, threadGeometry] = useMemo(() => [linesOf(MOST_LINES * most), linesOf(MOST_LINES * most)], [most]);
  useEffect(() => () => { edgeGeometry.dispose(); threadGeometry.dispose(); }, [edgeGeometry, threadGeometry]);

  useFrame(() => {
    const frame = link.frame, stage = frame?.stage, edges = ((stage && link.stages?.[stage.index]?.lines) || []).slice(0, MOST_LINES);
    const isShown = edges.length > 0;
    if (glow.current) glow.current.visible = isShown;
    if (thread.current) thread.current.visible = isShown;
    needles.current.forEach((needle) => { if (needle) needle.visible = false; });
    if (!frame || !stage || !isShown) return;
    const edgeLines = edgeGeometry.getAttribute("position") as BufferAttribute, threadLines = threadGeometry.getAttribute("position") as BufferAttribute;
    const at = (v: number) => [frame.positions[v * 3], frame.positions[v * 3 + 1], frame.positions[v * 3 + 2]] as const;
    edgeLines.array.fill(0);
    threadLines.array.fill(0);
    stageStitches(link, stage).forEach((along, k) => {
      const edge = edges[k], reach = along * (edge.length - 1), whole = Math.floor(reach);
      for (let i = 0; i < edge.length - 1; i++) {
        edgeLines.setXYZ((k * most + i) * 2, ...at(edge[i]));
        edgeLines.setXYZ((k * most + i) * 2 + 1, ...at(edge[i + 1]));
        if (i < whole) {
          threadLines.setXYZ((k * most + i) * 2, ...at(edge[i]));
          threadLines.setXYZ((k * most + i) * 2 + 1, ...at(edge[i + 1]));
        }
      }
      // The needle between two points, so it runs smoothly; shown only while it is sewing that edge.
      const needle = needles.current[k], from = at(edge[whole]), to = at(edge[Math.min(whole + 1, edge.length - 1)]), part = reach - whole;
      if (needle && along > 0 && along < 1) {
        needle.visible = true;
        needle.position.set(from[0] + (to[0] - from[0]) * part, from[1] + (to[1] - from[1]) * part, from[2] + (to[2] - from[2]) * part);
      }
    });
    edgeLines.needsUpdate = true;
    threadLines.needsUpdate = true;
  });

  return (
    <>
      <lineSegments ref={glow} geometry={edgeGeometry} frustumCulled={false} renderOrder={2}>
        <lineBasicMaterial color={GLOW} toneMapped={false} depthTest={false} transparent opacity={0.45} />
      </lineSegments>
      <lineSegments ref={thread} geometry={threadGeometry} frustumCulled={false} renderOrder={3}>
        <lineBasicMaterial color={THREAD} toneMapped={false} depthTest={false} transparent opacity={0.95} />
      </lineSegments>
      {Array.from({ length: MOST_LINES }, (_, k) => (
        <mesh key={k} ref={(needle) => { needles.current[k] = needle; }} visible={false} renderOrder={4}>
          <sphereGeometry args={[NEEDLE_M, 12, 8]} />
          <meshBasicMaterial color={NEEDLE} toneMapped={false} depthTest={false} />
          <mesh renderOrder={4}>
            <sphereGeometry args={[HALO_M, 16, 10]} />
            <meshBasicMaterial color={THREAD} toneMapped={false} depthTest={false} transparent opacity={0.35} blending={AdditiveBlending} depthWrite={false} />
          </mesh>
        </mesh>
      ))}
    </>
  );
}
