import { Line } from "@react-three/drei";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { LengthTape } from "@/types/tape";
import TapeLabel from "./TapeLabel";

const LENGTH_TAPE = "#f2b134";

/** A straight length between two points on the cloth, with its ends marked and its length in cm. */
export default function TapeLength({ tape, number }: { tape: LengthTape; number: number }) {
  const dictionary = useDictionary(), t = dictionary.toolbar, unit = dictionary.pattern.units.cm;
  const { from, to } = tape;
  const metres = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  const middle: [number, number, number] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2];
  return (
    <group>
      <Line points={[from, to]} color={LENGTH_TAPE} lineWidth={2.5} depthTest={false} renderOrder={10} />
      {[from, to].map((end) => (
        <mesh key={end.join(" ")} position={end} renderOrder={10}>
          <sphereGeometry args={[0.006, 12, 8]} />
          <meshBasicMaterial color={LENGTH_TAPE} depthTest={false} toneMapped={false} />
        </mesh>
      ))}
      <TapeLabel position={middle} lines={[`${t.tapeLength} ${number}: ${(metres * 100).toFixed(1)} ${unit}`]} tone="length" />
    </group>
  );
}
