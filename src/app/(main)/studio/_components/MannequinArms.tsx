import { MANNEQUIN } from "@/lib/constants";
import type { ArmRig } from "@/types/garment3d";
import { useArmGeometry } from "../_features/useArmGeometry";

/** Posed mannequin arms: one smooth limb surface each (shoulder ball to wrist) and a stylised hand. */
export default function MannequinArms({ rigs }: { rigs: ArmRig[] }) {
  const arms = useArmGeometry(rigs);
  const linen = <meshStandardMaterial color={MANNEQUIN.linen} roughness={0.95} />;
  return (
    <group>
      {arms.map((arm) => (
        <group key={arm.side}>
          <mesh geometry={arm.limb} castShadow receiveShadow>
            {linen}
          </mesh>
          {arm.hand.map((part, index) => (
            <mesh key={index} position={part.position} quaternion={part.quaternion} scale={part.scale} castShadow receiveShadow>
              <sphereGeometry args={[1, 28, 20]} />
              {linen}
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}
