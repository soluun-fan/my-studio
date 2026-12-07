import type { ArmRig, Figure, MannequinDisplay, TorsoProfile } from "@/types/garment3d";
import type { BufferGeometry } from "three";
import { useMannequinBody } from "../_features/useMannequinBody";
import ArmPlates from "./ArmPlates";
import MannequinArms from "./MannequinArms";
import MannequinBody from "./MannequinBody";

type MannequinModelProps = { profile: TorsoProfile; torso: BufferGeometry; figure: Figure; display: MannequinDisplay; arms: ArmRig[]; plates: ArmRig[] };

const LINEN = "#d8d3c8";
/** A neutral, matte skin-like finish for the anatomical body. */
const SKIN = "#cfae96";
const WOOD = "#6e4b30";
const METAL = "#2b2b2b";

/**
 * The mannequin: a dress form (one lofted linen body, posed arms or arm plates, wooden neck cap, pole and base) or an
 * anatomical body (torso, arms, legs and head in a skin-like finish, standing on the floor).
 */
export default function MannequinModel({ profile, torso, figure, display, arms, plates }: MannequinModelProps) {
  const body = useMannequinBody(profile, figure);
  if (display === "none") return null;
  const isBody = figure.kind === "body";
  const finish = isBody ? { color: SKIN, roughness: 0.7 } : { color: LINEN, roughness: 0.95 };
  const bottomY = profile.hemY;
  const neckTop = profile.neckTopY ?? profile.neckY;

  return (
    <group>
      <mesh geometry={torso} castShadow receiveShadow>
        <meshStandardMaterial color={finish.color} roughness={finish.roughness} />
      </mesh>
      {arms.length > 0 && <MannequinArms rigs={arms} color={finish.color} roughness={finish.roughness} />}
      {plates.length > 0 && <ArmPlates plates={plates} color={LINEN} />}
      {isBody ? <MannequinBody legs={body.legs} parts={body.parts} color={SKIN} /> : <>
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
      </>}
    </group>
  );
}
