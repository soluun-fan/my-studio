import { Line } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import type { MannequinMesh } from "@/types/mannequin";
import type { Pen3D } from "../_features/usePen3D";
import { surfacePointAt } from "../_features/surfacePointAt";
import { surfacePosition } from "../_features/surfacePosition";
import { useMannequinGeometry } from "../_features/useMannequinGeometry";

/** Pen colours: the line being drawn, and closed loops. */
const DRAWING = "#ff4f9a", CLOSED = "#38bdf8";
const DOT_M = 0.006;

/**
 * The 3D pen on the avatar (CLO's 3D Pen): an invisible copy of the body takes the clicks, each a point on its surface; the
 * line being drawn and the closed loops are drawn over everything, so they show through the body's curve.
 */
export default function PenLayer3D({ body, pen }: { body: MannequinMesh; pen: Pen3D }) {
  const geometry = useMannequinGeometry(body, false);
  const { surface } = pen;
  if (!surface) return null;
  const place = (points: Pen3D["current"]) => points.map((point) => surfacePosition(surface, point));
  const pick = (event: ThreeEvent<MouseEvent>) => {
    if (event.faceIndex === undefined || event.faceIndex === null || event.delta > 4) return;
    event.stopPropagation();
    pen.addPoint(surfacePointAt(surface, event.faceIndex, [event.point.x, event.point.y, event.point.z]));
  };
  const drawing = place(pen.current);
  return (
    <group>
      <mesh geometry={geometry} onClick={pick} userData={{ isJointHandle: true }}>
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {drawing.length >= 2 && <Line points={drawing} color={DRAWING} lineWidth={2.5} depthTest={false} renderOrder={30} />}
      {drawing.map((at, k) => (
        <mesh key={k} position={at} renderOrder={31}>
          <sphereGeometry args={[DOT_M, 12, 8]} />
          <meshBasicMaterial color={k === 0 ? CLOSED : DRAWING} depthTest={false} />
        </mesh>
      ))}
      {pen.loops.map((loop, k) => {
        const points = place(loop);
        return <Line key={k} points={[...points, points[0]]} color={CLOSED} lineWidth={2.5} depthTest={false} renderOrder={30} />;
      })}
    </group>
  );
}
