import type { MannequinGender, MannequinLook } from "@/types/garment3d";
import type { MannequinMesh } from "@/types/mannequin";
import type { LiveClothLink } from "../_features/LiveClothLink";
import { MANNEQUIN_FINISHES } from "../_features/mannequinFinishes";
import { useLiveArms } from "../_features/useLiveArms";
import { useMannequinGeometry } from "../_features/useMannequinGeometry";
import { useStudioReflection } from "../_features/useStudioReflection";
import MannequinHead from "./MannequinHead";
import MannequinStand from "./MannequinStand";

const LINEN = { color: "#e9e4d9", roughness: 0.95 };
const WOOD = "#6e4b30";
const METAL = "#2b2b2b";

type MannequinModelProps = { mesh: MannequinMesh; live: LiveClothLink | null; gender: MannequinGender; /** Of a body; a dress form is always linen. */ look: MannequinLook };

/** The mannequin: a body standing on the floor in the look that was picked, or a linen dress form with a wooden neck cap and base on its stand. Live cloth moves its arms. */
export default function MannequinModel({ mesh, live, gender, look }: MannequinModelProps) {
  const geometry = useMannequinGeometry(mesh);
  useLiveArms(geometry, live);
  const reflection = useStudioReflection(mesh.heads === null ? null : look === "chrome" ? "metal" : look === "gloss" ? "gloss" : null);
  const { neckEnd, bottomEnd, heads } = mesh;
  return (
    <group>
      <mesh geometry={geometry} castShadow receiveShadow userData={{ tape: "body" }}>
        <meshPhysicalMaterial key={heads ? look : "form"} {...(heads ? MANNEQUIN_FINISHES[look].skin : LINEN)} envMap={reflection} />
      </mesh>
      {heads && <MannequinHead heads={heads} gender={gender} look={look} reflection={reflection} />}
      {heads && look === "shop" && <MannequinStand />}
      {neckEnd && (
        <mesh position={[neckEnd.x, neckEnd.y + 0.009, neckEnd.z]} scale={[neckEnd.halfWidth, 1, neckEnd.halfDepth]} castShadow>
          <cylinderGeometry args={[0.86, 1.01, 0.018, 48]} />
          <meshStandardMaterial color={WOOD} roughness={0.5} />
        </mesh>
      )}
      {bottomEnd && <>
        <mesh position={[bottomEnd.x, bottomEnd.y / 2, bottomEnd.z]} castShadow>
          <cylinderGeometry args={[0.012, 0.012, bottomEnd.y, 16]} />
          <meshStandardMaterial color={METAL} metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[bottomEnd.x, 0.016, bottomEnd.z]} castShadow receiveShadow>
          <cylinderGeometry args={[0.17, 0.18, 0.032, 64]} />
          <meshStandardMaterial color={WOOD} roughness={0.55} />
        </mesh>
      </>}
    </group>
  );
}
