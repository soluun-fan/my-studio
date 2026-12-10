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
  isTightnessShown: boolean;
  onGrab: (event: ThreeEvent<PointerEvent>, first: number) => void;
};

/** One piece of live cloth, which can be taken hold of. */
export default function LivePartMesh({ link, part, fabric, textures, isTightnessShown, onGrab }: LivePartMeshProps) {
  const geometry = useLiveGeometry(link, part);
  const point = (cursor: string) => () => { if (document.body.style.cursor !== "grabbing") document.body.style.cursor = cursor; };
  return (
    <mesh geometry={geometry} frustumCulled={false} castShadow receiveShadow onPointerDown={(event) => onGrab(event, part.first)} onPointerOver={point("grab")} onPointerOut={point("")}>
      {isTightnessShown ? <TightnessMaterial /> : <ClothMaterial fabric={fabric} textures={textures} isBand={part.finish === "band"} />}
    </mesh>
  );
}
