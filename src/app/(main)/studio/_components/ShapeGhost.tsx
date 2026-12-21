import { Line } from "@react-three/drei";
import { useEffect, useMemo } from "react";
import { DoubleSide } from "three";
import type { GhostSheet } from "@/types/shaping";
import { sheetGeometry } from "../_features/sheetGeometry";
import { useStageColour } from "../_features/useStageColour";

/** A see-through preview of cloth not draped yet, with its free edge drawn clearly; brighter while it is the one being shaped. */
export default function ShapeGhost({ sheet, isPicked }: { sheet: GhostSheet; isPicked: boolean }) {
  const colour = useStageColour("--accent"), edge = useStageColour("--accent-strong");
  const { geometry, outline } = useMemo(() => sheetGeometry(sheet), [sheet]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <group>
      <mesh geometry={geometry} renderOrder={3} raycast={() => null}>
        <meshLambertMaterial color={colour} transparent opacity={isPicked ? 0.6 : 0.4} side={DoubleSide} depthWrite={false} />
      </mesh>
      <Line points={outline} color={edge} lineWidth={isPicked ? 2.5 : 1.5} renderOrder={4} raycast={() => null} />
    </group>
  );
}
