import { Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type { BufferAttribute, BufferGeometry } from "three";
import type { Line2 } from "three-stdlib";
import { anchoredPoints } from "@/lib/trims/anchoredPoints";
import type { Anchor } from "@/lib/trims/topstitchAnchors";
import type { TopstitchStyle } from "@/types/trims";

type TopstitchRunProps = { geometry: BufferGeometry; run: Anchor[]; stitch: TopstitchStyle };

/** Threads are drawn as if this many depth steps (about 2 mm) nearer, as the hem stitches are, so they do not sink into the cloth. */
const THREAD_OFFSET = -30;
/** Screen pixels of line per mm of thread, and the least drawn: a real 0.5 mm thread would be under a pixel. */
const PX_PER_MM = 3, LEAST_PX = 1;

/** Bumped by three each time the mesh's points are moved. */
const versionOf = (geometry: BufferGeometry) => (geometry.getAttribute("position") as BufferAttribute).version;
const pointsOf = (geometry: BufferGeometry, run: Anchor[]) => anchoredPoints(run, geometry.getAttribute("position").array, geometry.getAttribute("normal")?.array);

/**
 * One unbroken run of a topstitch row on the cloth (G3), dashed at its stitch length in its thread colour. It follows the cloth:
 * when the mesh's points move (the live cloth, every frame) the thread is put where they are now.
 */
export default function TopstitchRun({ geometry, run, stitch }: TopstitchRunProps) {
  const line = useRef<Line2>(null);
  const drawnAt = useRef(versionOf(geometry));
  const points = useMemo(() => {
    const flat = pointsOf(geometry, run);
    return run.map((_, i) => [flat[i * 3], flat[i * 3 + 1], flat[i * 3 + 2]] as [number, number, number]);
  }, [geometry, run]);
  useFrame(() => {
    const version = versionOf(geometry);
    if (!line.current || version === drawnAt.current) return;
    drawnAt.current = version;
    line.current.geometry.setPositions(pointsOf(geometry, run));
    line.current.computeLineDistances();
  });
  return (
    <Line ref={line} points={points} color={stitch.colour} lineWidth={Math.max(LEAST_PX, stitch.thickness * PX_PER_MM)} dashed frustumCulled={false}
      dashSize={(stitch.stitchLength / 1000) * 0.75} gapSize={(stitch.stitchLength / 1000) * 0.25} polygonOffset polygonOffsetUnits={THREAD_OFFSET} raycast={() => null} />
  );
}
