import type { ArmRig } from "@/types/garment3d";
import { useArmGeometry } from "../_features/useArmGeometry";

const LINEN = "#d8d3c8";

/** Posed mannequin arms: one smooth limb surface each (shoulder ball to wrist) and a stylised hand. */
export default function MannequinArms({ rigs }: { rigs: ArmRig[] }) {
  const arms = useArmGeometry(rigs);
  return (
    <group>
      {arms.map((arm) => (
        <group key={arm.side}>
          <mesh geometry={arm.limb} castShadow receiveShadow>
            <meshStandardMaterial color={LINEN} roughness={0.95} />
          </mesh>
          {arm.hand.map((part, index) => (
            <mesh key={index} position={part.position} quaternion={part.quaternion} scale={part.scale} castShadow receiveShadow>
              <sphereGeometry args={[1, 28, 20]} />
              <meshStandardMaterial color={LINEN} roughness={0.95} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}
