import type { ThreeEvent } from "@react-three/fiber";
import type { FabricPreset, FabricTextures } from "@/types/fabric";
import type { LivePart } from "@/types/live";
import type { LiveClothLink } from "../_features/LiveClothLink";
import { useLiveGeometry } from "../_features/useLiveGeometry";
import ClothMaterial from "./ClothMaterial";
import TightnessMaterial from "./TightnessMaterial";

type LivePartMeshProps = {
  link: LiveClothLink;
  part: LivePart;
  fabric: FabricPreset;
  textures: FabricTextures;
  /** The texture drawn this many times its real size. */
  textureScale: number;
  isTightnessShown: boolean;
  onTap?: (event: ThreeEvent<MouseEvent>) => void;
};

/** One piece of live cloth, as it is simulated. */
export default function LivePartMesh({ link, part, fabric, textures, textureScale, isTightnessShown, onTap }: LivePartMeshProps) {
  const geometry = useLiveGeometry(link, part);
  return (
    <mesh geometry={geometry} frustumCulled={false} castShadow receiveShadow onClick={onTap}>
      {isTightnessShown ? <TightnessMaterial /> : <ClothMaterial fabric={fabric} textures={textures} textureScale={textureScale} isBand={part.finish === "band"} />}
    </mesh>
  );
}
