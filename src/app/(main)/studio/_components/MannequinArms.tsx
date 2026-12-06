import type { ArmRig } from "@/types/garment3d";
import { useArmGeometry } from "../_features/useArmGeometry";

/** Posed mannequin arms: one smooth limb surface each (shoulder ball to wrist) and a stylised hand, in the body's finish. */
export default function MannequinArms({ rigs, color, roughness }: { rigs: ArmRig[]; color: string; roughness: number }) {
  const arms = useArmGeometry(rigs);
  return (
    <group>
      {arms.map((arm) => (
        <group key={arm.side}>
          <mesh geometry={arm.limb} castShadow receiveShadow>
            <meshStandardMaterial color={color} roughness={roughness} />
          </mesh>
          {arm.hand.map((part, index) => (
            <mesh key={index} position={part.position} quaternion={part.quaternion} scale={part.scale} castShadow receiveShadow>
              <sphereGeometry args={[1, 28, 20]} />
              <meshStandardMaterial color={color} roughness={roughness} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}
