import type { ThreeEvent } from "@react-three/fiber";
import type { FabricPreset, FabricTextures } from "@/types/fabric";
import type { LivePart } from "@/types/live";
import type { LiveClothLink } from "../_features/LiveClothLink";
import { useLiveGeometry } from "../_features/useLiveGeometry";
import ClothMaterial from "./ClothMaterial";
import PartPrintDecals from "./PartPrintDecals";
import { usePartPrintShift } from "../_features/usePartPrintShift";
import TightnessMaterial from "./TightnessMaterial";
import { useContext, useMemo } from "react";
import { ClothLookContext } from "../_features/ClothLookContext";
import { sashFoldsOf } from "../_features/sashFoldsOf";
import SashFinish from "./SashFinish";
import BeltLeatherMaterial from "./BeltLeatherMaterial";
import { leatherBeltOf } from "../_features/leatherBeltOf";
import DeelCuffFlap from "./DeelCuffFlap";
import TrimEdgeDecal from "./TrimEdgeDecal";
import DeelKnots from "./DeelKnots";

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
  const folds = useMemo(() => (part.pieceId === "sash" ? sashFoldsOf(geometry) : null), [geometry, part.pieceId]);
  const beltStyle = useContext(ClothLookContext)?.spec.style, plied = beltStyle?.beltKind ? null : folds, leather = leatherBeltOf(part.pieceId, beltStyle);
  return (
    <>
      <mesh geometry={geometry} frustumCulled={false} castShadow receiveShadow onClick={onTap}>
        {isTightnessShown ? <TightnessMaterial /> : leather ? <BeltLeatherMaterial kind={leather} /> : <ClothMaterial fabric={fabric} textures={textures} textureScale={textureScale} isBand={part.finish === "band"} printShift={printShift} folds={plied} />}
      </mesh>
      {!isTightnessShown && folds && <SashFinish geometry={geometry} folds={folds} fabric={fabric} textures={textures} textureScale={textureScale} />}
      {!isTightnessShown && <PartPrintDecals geometry={geometry} pieceId={part.pieceId} finish={part.finish} partKey={part.key} />}
      {!isTightnessShown && part.pieceId === "deelSleeve" && <DeelCuffFlap geometry={geometry} fabric={fabric} textures={textures} textureScale={textureScale} />}
      {!isTightnessShown && <TrimEdgeDecal geometry={geometry} pieceId={part.pieceId} />}
      {!isTightnessShown && part.pieceId === "deelOuterFront" && <DeelKnots geometry={geometry} isGlossy={fabric.weave === "satin" || fabric.weave === "silk"} />}
    </>
  );
}
