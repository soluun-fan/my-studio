import type { ThreeEvent } from "@react-three/fiber";
import type { FabricPreset, FabricTextures } from "@/types/fabric";
import type { LivePart } from "@/types/live";
import type { LiveClothLink } from "../_features/LiveClothLink";
import { useLiveGeometry } from "../_features/useLiveGeometry";
import ClothDisplayLines from "./ClothDisplayLines";
import ClothMaterial from "./ClothMaterial";
import TightnessMaterial from "./TightnessMaterial";
import PieceGraphics from "./PieceGraphics";
import TopstitchThreads from "./TopstitchThreads";

type LivePartMeshProps = {
  link: LiveClothLink;
  part: LivePart;
  fabric: FabricPreset;
  textures: FabricTextures;
  /** The texture drawn this many times its real size. */
  textureScale: number;
  isTightnessShown: boolean;
  onGrab: (event: ThreeEvent<PointerEvent>, first: number) => void;
  onTap?: (event: ThreeEvent<MouseEvent>) => void;
};

/** One piece of live cloth, which can be taken hold of, with what 3D Garment › Display draws over it. */
export default function LivePartMesh({ link, part, fabric, textures, textureScale, isTightnessShown, onGrab, onTap }: LivePartMeshProps) {
  const geometry = useLiveGeometry(link, part);
  const point = (cursor: string) => () => { if (document.body.style.cursor !== "grabbing") document.body.style.cursor = cursor; };
  return (
    <>
      <mesh geometry={geometry} frustumCulled={false} castShadow receiveShadow onPointerDown={(event) => onGrab(event, part.first)} onClick={onTap} onPointerOver={point("grab")} onPointerOut={point("")}>
        {isTightnessShown ? <TightnessMaterial /> : <ClothMaterial fabric={fabric} textures={textures} textureScale={textureScale} isBand={part.finish === "band"} />}
      </mesh>
      <ClothDisplayLines geometry={geometry} hex={textures.hex} />
      <TopstitchThreads geometry={geometry} pieceId={part.pieceId} finish={part.finish} />
      <PieceGraphics geometry={geometry} pieceId={part.pieceId} finish={part.finish} />
    </>
  );
}
