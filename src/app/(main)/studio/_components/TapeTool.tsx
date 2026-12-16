import type { TapeMeasure } from "@/types/tape";
import { useTapeClicks } from "../_features/useTapeClicks";
import TapeLength from "./TapeLength";
import TapeRing from "./TapeRing";

/** The tape measure in the 3D window: takes its clicks and draws every tape placed, and the first end of a length waiting for its second. */
export default function TapeTool({ tape }: { tape: TapeMeasure }) {
  useTapeClicks(tape.isOn, tape.place);
  if (!tape.isOn) return null;
  return (
    <group>
      {tape.girths.map((girth, at) => <TapeRing key={`g${at}`} tape={girth} number={at + 1} />)}
      {tape.lengths.map((length, at) => <TapeLength key={`l${at}`} tape={length} number={at + 1} />)}
      {tape.lengthStart && (
        <mesh position={tape.lengthStart} renderOrder={10}>
          <sphereGeometry args={[0.006, 12, 8]} />
          <meshBasicMaterial color="#f2b134" depthTest={false} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
}
