import type { MannequinMesh } from "@/types/mannequin";
import type { LiveClothLink } from "../_features/LiveClothLink";
import { useLiveArms } from "../_features/useLiveArms";
import { useMannequinGeometry } from "../_features/useMannequinGeometry";

const LINEN = { color: "#e9e4d9", roughness: 0.95 };
/** A shop mannequin's matte lacquer for the body: pale and neutral, so the eye goes to the garment and every dye shows true beside it. */
const LACQUER = { color: "#e7e3de", roughness: 0.55 };
const WOOD = "#6e4b30";
const METAL = "#2b2b2b";

/** The mannequin: a body standing on the floor, or a linen dress form with a wooden neck cap and base on its stand. Live cloth moves its arms. */
export default function MannequinModel({ mesh, live }: { mesh: MannequinMesh; live: LiveClothLink | null }) {
  const geometry = useMannequinGeometry(mesh);
  useLiveArms(geometry, live);
  const { neckEnd, bottomEnd } = mesh;
  return (
    <group>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial {...(bottomEnd ? LINEN : LACQUER)} />
      </mesh>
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
