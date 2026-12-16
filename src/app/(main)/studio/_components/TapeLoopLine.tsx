import { Line } from "@react-three/drei";
import type { TapeLoop } from "@/types/tape";

/** One tape drawn round at its height, through the cloth (so the body's tape shows under the garment). */
export default function TapeLoopLine({ loop, y, color }: { loop: TapeLoop; y: number; color: string }) {
  const points = [...loop.points, loop.points[0]].map(([x, z]) => [x, y, z] as [number, number, number]);
  return <Line points={points} color={color} lineWidth={2.5} depthTest={false} transparent opacity={0.95} renderOrder={10} />;
}
