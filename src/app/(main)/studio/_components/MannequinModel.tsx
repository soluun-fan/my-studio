import type { MannequinMesh } from "@/types/mannequin";
import type { LiveClothLink } from "../_features/LiveClothLink";
import { MANNEQUIN_GLOSS } from "../_features/mannequinGloss";
import { useLiveArms } from "../_features/useLiveArms";
import { useMannequinGeometry } from "../_features/useMannequinGeometry";
import { useStudioReflection } from "../_features/useStudioReflection";
import MannequinHead from "./MannequinHead";

const LINEN = { color: "#e9e4d9", roughness: 0.95 };
const WOOD = "#6e4b30";
const METAL = "#2b2b2b";

type MannequinModelProps = { mesh: MannequinMesh; live: LiveClothLink | null };

/** The mannequin: a body in black lacquer standing on the floor, or a linen dress form with a wooden neck cap and base on its stand. Live cloth moves its arms. */
export default function MannequinModel({ mesh, live }: MannequinModelProps) {
  const geometry = useMannequinGeometry(mesh, false);
  useLiveArms(geometry, live);
  const reflection = useStudioReflection(mesh.heads === null ? null : "gloss");
  const { neckEnd, bottomEnd, heads } = mesh;
  return (
    <group>
      <mesh geometry={geometry} castShadow receiveShadow userData={{ tape: "body" }}>
        <meshPhysicalMaterial key={heads ? "body" : "form"} {...(heads ? MANNEQUIN_GLOSS : LINEN)} envMap={reflection} />
      </mesh>
      {heads && <MannequinHead heads={heads} reflection={reflection} />}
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
