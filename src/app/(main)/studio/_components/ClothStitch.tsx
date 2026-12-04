import { Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { ComponentRef } from "react";
import type { Vector3 } from "three";

type ClothStitchProps = { points: Vector3[]; color: string; simulation: { revision: number }; isSeam?: boolean };

/** Keep the rendered thread (dashed stitch, or a thin solid seam) on its deformed fabric without React updates every frame. */
export default function ClothStitch({ points, color, simulation, isSeam = false }: ClothStitchProps) {
  const line = useRef<ComponentRef<typeof Line>>(null);
  const revision = useRef(-1);
  useFrame(() => {
    if (!line.current || revision.current === simulation.revision) return;
    line.current.geometry.setPositions(points.flatMap(point => point.toArray()));
    line.current.computeLineDistances();
    revision.current = simulation.revision;
  });
  if (isSeam) return <Line ref={line} points={points} color={color} lineWidth={0.9} transparent opacity={0.75} />;
  return <Line ref={line} points={points} color={color} lineWidth={0.8} dashed dashSize={0.0025} gapSize={0.002} />;
}
