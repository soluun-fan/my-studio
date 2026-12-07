import { useMemo } from "react";
import type { ArmRig } from "@/types/garment3d";
import { armPlateShape } from "../_features/armPlateShape";

/** The dress form's arm plates: short linen-covered caps closing the armholes, matching their colliders. */
export default function ArmPlates({ plates, color }: { plates: ArmRig[]; color: string }) {
  const shapes = useMemo(() => plates.map(armPlateShape), [plates]);
  return (
    <group>
      {shapes.map((shape) => (
        <mesh key={shape.side} position={shape.position} quaternion={shape.quaternion} castShadow receiveShadow>
          <capsuleGeometry args={[shape.radius, shape.length, 8, 32]} />
          <meshStandardMaterial color={color} roughness={0.95} />
        </mesh>
      ))}
    </group>
  );
}
