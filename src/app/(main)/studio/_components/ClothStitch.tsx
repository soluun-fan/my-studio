import { Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { ComponentRef } from "react";
import type { Vector3 } from "three";

type ClothStitchProps = { points: Vector3[]; color: string; simulation: { revision: number } };

/** Keep the rendered thread on its deformed fabric without React updates every frame. */
export default function ClothStitch({ points, color, simulation }: ClothStitchProps) {
  const line = useRef<ComponentRef<typeof Line>>(null);
  const revision = useRef(-1);
  useFrame(() => {
    if (!line.current || revision.current === simulation.revision) return;
    line.current.geometry.setPositions(points.flatMap(point => point.toArray()));
    line.current.computeLineDistances();
    revision.current = simulation.revision;
  });
  return <Line ref={line} points={points} color={color} lineWidth={0.6} dashed dashSize={0.003} gapSize={0.0015} />;
}
