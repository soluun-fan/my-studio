import { Line } from "@react-three/drei";
import type { BufferGeometry, Vector3 } from "three";
import { MANNEQUIN } from "@/lib/constants";
import type { ArmRig, MannequinDisplay, TorsoProfile } from "@/types/garment3d";
import { useLinenTexture } from "../_features/useLinenTexture";
import MannequinArms from "./MannequinArms";
import MannequinStand from "./MannequinStand";

type MannequinModelProps = { profile: TorsoProfile; torso: BufferGeometry; tapes: Vector3[][]; display: MannequinDisplay; arms: ArmRig[] };

/**
 * Dress form: one lofted linen body (torso, rounded shoulders, neck) with style tapes, optional posed arms,
 * wooden neck cap and finial, wooden base plate, tripod stand.
 */
export default function MannequinModel({ profile, torso, tapes, display, arms }: MannequinModelProps) {
  // Torso UVs run once round the body and once up it: about 5 cm weave tiles.
  const linenMap = useLinenTexture(18, 15);
  if (display === "none") return null;
  const bottomY = profile.hemY;
  const capY = (profile.neckTopY ?? profile.neckY) + 0.009;
  const linen = <meshStandardMaterial color={MANNEQUIN.linen} roughness={0.95} map={linenMap ?? undefined} bumpMap={linenMap ?? undefined} bumpScale={0.4} />;
  const wood = <meshStandardMaterial color={MANNEQUIN.wood} roughness={0.5} />;

  return (
    <group>
      <mesh geometry={torso} castShadow receiveShadow>
        {linen}
      </mesh>
      {tapes.map((points, index) => (
        <Line key={index} points={points} color={MANNEQUIN.tape} lineWidth={1.3} />
      ))}
      {display === "full" && <MannequinArms rigs={arms} />}
      <mesh position={[0, bottomY, 0]} scale={[profile.hem.a, 1, profile.hem.b]}>
        <cylinderGeometry args={[1, 1, 0.012, 48]} />
        {wood}
      </mesh>
      <mesh position={[0, capY, 0]} scale={[1, 1, profile.neck.b / profile.neck.a]} castShadow>
        <cylinderGeometry args={[profile.neck.a * 0.86, profile.neck.a * 1.01, 0.018, 48]} />
        {wood}
      </mesh>
      <mesh position={[0, capY + 0.02, 0]} castShadow>
        <cylinderGeometry args={[0.006, 0.012, 0.022, 16]} />
        {wood}
      </mesh>
      <mesh position={[0, capY + 0.038, 0]} castShadow>
        <sphereGeometry args={[0.014, 20, 14]} />
        {wood}
      </mesh>
      <MannequinStand topY={bottomY - 0.006} />
    </group>
  );
}
