import type { ThreeEvent } from "@react-three/fiber";
import type { FabricPreset, FabricTextures } from "@/types/fabric";
import type { LivePart } from "@/types/live";
import type { LiveClothLink } from "../_features/LiveClothLink";
import { useLiveGeometry } from "../_features/useLiveGeometry";
import ClothMaterial from "./ClothMaterial";
import PartPrintDecals from "./PartPrintDecals";
import { usePartPrintShift } from "../_features/usePartPrintShift";
import TightnessMaterial from "./TightnessMaterial";
import TrimEdgeDecal from "./TrimEdgeDecal";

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
  const geometry = useLiveGeometry(link, part), printShift = usePartPrintShift(part.pieceId);
  return (
    <>
      <mesh geometry={geometry} frustumCulled={false} castShadow receiveShadow onClick={onTap}>
        {isTightnessShown ? <TightnessMaterial /> : <ClothMaterial fabric={fabric} textures={textures} textureScale={textureScale} isBand={part.finish === "band"} printShift={printShift} />}
      </mesh>
      {!isTightnessShown && <PartPrintDecals geometry={geometry} pieceId={part.pieceId} finish={part.finish} />}
      {!isTightnessShown && <TrimEdgeDecal geometry={geometry} pieceId={part.pieceId} />}
    </>
  );
}
