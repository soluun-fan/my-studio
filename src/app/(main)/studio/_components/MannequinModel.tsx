import type { ArmRig, MannequinDisplay, TorsoProfile } from "@/types/garment3d";
import type { BufferGeometry } from "three";
import MannequinArms from "./MannequinArms";

type MannequinModelProps = { profile: TorsoProfile; torso: BufferGeometry; display: MannequinDisplay; arms: ArmRig[] };

const LINEN = "#d8d3c8";
const WOOD = "#6e4b30";
const METAL = "#2b2b2b";

/** Dress form: one lofted body (torso, rounded shoulders, neck), optional posed arms, wooden neck cap, pole and base. */
export default function MannequinModel({ profile, torso, display, arms }: MannequinModelProps) {
  if (display === "none") return null;
  const bottomY = profile.hemY;
  const neckTop = profile.neckTopY ?? profile.neckY;

  return (
    <group>
      <mesh geometry={torso} castShadow receiveShadow>
        <meshStandardMaterial color={LINEN} roughness={0.95} />
      </mesh>
      {display === "full" && <MannequinArms rigs={arms} />}
      <mesh position={[0, bottomY, 0]} scale={[profile.hem.a, 1, profile.hem.b]}>
        <cylinderGeometry args={[1, 1, 0.012, 48]} />
        <meshStandardMaterial color={WOOD} roughness={0.6} />
      </mesh>
      <mesh position={[0, neckTop + 0.009, 0]} scale={[1, 1, profile.neck.b / profile.neck.a]} castShadow>
        <cylinderGeometry args={[profile.neck.a * 0.86, profile.neck.a * 1.01, 0.018, 48]} />
        <meshStandardMaterial color={WOOD} roughness={0.5} />
      </mesh>
      <mesh position={[0, bottomY / 2, 0]} castShadow>
        <cylinderGeometry args={[0.012, 0.012, bottomY, 16]} />
        <meshStandardMaterial color={METAL} metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.016, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.17, 0.18, 0.032, 64]} />
        <meshStandardMaterial color={WOOD} roughness={0.55} />
      </mesh>
    </group>
  );
}
