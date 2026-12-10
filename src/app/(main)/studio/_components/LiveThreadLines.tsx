import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { BufferAttribute, BufferGeometry, Color } from "three";
import type { LineSegments } from "three";
import type { LiveThreads } from "@/types/live";
import type { LiveClothLink } from "../_features/LiveClothLink";

/** One colour per seam, so it is clear which edges belong together. */
const SEAM_COLORS = ["#1f7aec", "#e23d6d", "#12a150", "#8b3fe0", "#f08c00", "#0aa2b5"];

/** The sewing threads while they pull the pieces together: a line from every point of an edge to the point it is sewn to. */
export default function LiveThreadLines({ link, threads }: { link: LiveClothLink; threads: LiveThreads }) {
  const lines = useRef<LineSegments>(null);
  const geometry = useMemo(() => {
    const built = new BufferGeometry(), color = new Color();
    const colors = Array.from(threads.seam).flatMap((seam) => { const rgb = color.set(SEAM_COLORS[seam % SEAM_COLORS.length]).toArray(); return [...rgb, ...rgb]; });
    built.setAttribute("position", new BufferAttribute(new Float32Array(threads.a.length * 6), 3));
    built.setAttribute("color", new BufferAttribute(Float32Array.from(colors), 3));
    return built;
  }, [threads]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame(() => {
    const { frame } = link;
    if (!lines.current || !frame) return;
    lines.current.visible = frame.phase === "sewing";
    if (!lines.current.visible) return;
    const position = geometry.getAttribute("position") as BufferAttribute;
    threads.a.forEach((from, i) => {
      position.setXYZ(i * 2, frame.positions[from * 3], frame.positions[from * 3 + 1], frame.positions[from * 3 + 2]);
      const to = threads.b[i] * 3;
      position.setXYZ(i * 2 + 1, frame.positions[to], frame.positions[to + 1], frame.positions[to + 2]);
    });
    position.needsUpdate = true;
  });
  return (
    <lineSegments ref={lines} geometry={geometry} frustumCulled={false}>
      <lineBasicMaterial vertexColors toneMapped={false} />
    </lineSegments>
  );
}
