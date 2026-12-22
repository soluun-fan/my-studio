import type { FabricPreset, FabricTextures } from "@/types/fabric";
import { Line, Outlines } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import { useContext, useEffect, useMemo, useState } from "react";
import { ClothLookContext } from "../_features/ClothLookContext";
import { Color } from "three";
import type { ClothPieceId } from "@/types/freePiece";
import type { FitMap, FitReading, GarmentPart } from "@/types/garment3d";
import { fitMapShares } from "../_features/fitMapShares";
import { fitReadingOf } from "../_features/fitReadingOf";
import { nearestCorner } from "../_features/nearestCorner";
import { useTightnessColors } from "../_features/useTightnessColors";
import ClothMaterial from "./ClothMaterial";
import PartPrintDecals from "./PartPrintDecals";
import DeelKnots from "./DeelKnots";
import PieceHighlight from "./PieceHighlight";
import { usePartPrintShift } from "../_features/usePartPrintShift";
import TightnessMaterial from "./TightnessMaterial";
import { sashFoldsOf } from "../_features/sashFoldsOf";
import SashFinish from "./SashFinish";
import BeltLeatherMaterial from "./BeltLeatherMaterial";
import { leatherBeltOf } from "../_features/leatherBeltOf";
import DeelCuffFlap from "./DeelCuffFlap";
import TrimEdgeDecal from "./TrimEdgeDecal";

type GarmentPartMeshProps = {
  part: GarmentPart;
  fabric: FabricPreset;
  textures: FabricTextures;
  /** The texture drawn this many times its real size. */
  textureScale: number;
  isSelected: boolean;
  /** The fit map shown, if any: the piece is coloured by it, and a click reads it instead of picking the piece. */
  fitMap: FitMap | null;
  onPick: (piece: ClothPieceId, isAdding: boolean) => void;
  onRead: (reading: FitReading) => void;
};

/** Outline colours: the logo pink for the selected piece, a neutral ink for hover. The cloth keeps its own colour. */
const SELECTED_OUTLINE = "#dc7584";
const HOVER_OUTLINE = "#3a3a3a";
/** Outline shells (m), thinner than the drape's 4 mm cloth-to-cloth gap so they never poke through neighbouring cloth. */
const SELECTED_WIDTH = 0.0028;
const HOVER_WIDTH = 0.0018;
/** Threads are drawn as if this many depth steps (about 2 mm) nearer, so they do not sink into the rounded cloth. */
const THREAD_OFFSET = -30;
const DRAG_TOLERANCE_PX = 5;

/** One clickable fabric part with a hover/selected outline and its stitching. */
export default function GarmentPartMesh({ part, fabric, textures, textureScale, fitMap, isSelected, onPick, onRead }: GarmentPartMeshProps) {
  const [isHovered, setIsHovered] = useState(false), printShift = usePartPrintShift(part.pieceId);
  const folds = useMemo(() => (part.pieceId === "sash" ? sashFoldsOf(part.geometry) : null), [part]);
  // Wound plies only on a tied cloth sash, not a leather, corded or corset belt (D-77).
  const beltStyle = useContext(ClothLookContext)?.spec.style, plied = beltStyle?.beltKind ? null : folds, leather = leatherBeltOf(part.pieceId, beltStyle);
  const shares = useMemo(() => (fitMap ? fitMapShares(part, fitMap) : part.tightness), [part, fitMap]);
  useTightnessColors(part.geometry, shares, fitMap !== null);
  const fabricHex = textures.hex;
  // Threads are drawn unlit, so they are dyed darker than the cloth to sit tone-on-tone on its shaded surface.
  const thread = new Color(fabricHex).multiplyScalar(0.5).getStyle();
  // An outline, not a tint: tinting the whole piece hid the fabric colour it is meant to show.
  const outline = isSelected ? { color: SELECTED_OUTLINE, metres: SELECTED_WIDTH } : isHovered ? { color: HOVER_OUTLINE, metres: HOVER_WIDTH } : null;
  useEffect(() => () => { document.body.style.cursor = ""; }, []);

  const pick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    // A drag (orbiting the camera) is not a click.
    if (event.delta > DRAG_TOLERANCE_PX) return;
    if (fitMap && part.fit && event.face) {
      onRead(fitReadingOf(part.fit, nearestCorner(part.geometry, event.face, event.point)));
      return;
    }
    // Shift adds the piece to the selection or takes it away (A8).
    onPick(part.pieceId, event.nativeEvent.shiftKey);
  };

  const hover = (isOver: boolean) => (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    setIsHovered(isOver);
    document.body.style.cursor = isOver ? "pointer" : "";
  };

  return (
    <group>
      <mesh geometry={part.geometry} onUpdate={(mesh) => mesh.updateMorphTargets()} castShadow receiveShadow userData={{ tape: "cloth", pieceId: part.pieceId }} onClick={pick} onPointerOver={hover(true)} onPointerOut={hover(false)}>
        {fitMap ? <TightnessMaterial /> : leather ? <BeltLeatherMaterial kind={leather} /> : <ClothMaterial fabric={fabric} textures={textures} textureScale={textureScale} isBand={part.finish === "band"} printShift={printShift} folds={plied} />}
        {/* angle 0 shares the piece's own geometry. Thickness is along the surface normal
            (world space), so the shell lies behind the cloth's inside: a screen-space shell stays at the cloth's own depth
            and showed through the inside of the shirt (neck, sleeves, hem) as dark patches. */}
        {outline && <Outlines angle={0} thickness={outline.metres} color={outline.color} />}
      </mesh>
      {!fitMap && folds && <SashFinish geometry={part.geometry} folds={folds} fabric={fabric} textures={textures} textureScale={textureScale} />}
      {!fitMap && (isSelected || isHovered) && <PieceHighlight geometry={part.geometry} isSelected={isSelected} />}
      {!fitMap && <PartPrintDecals geometry={part.geometry} pieceId={part.pieceId} finish={part.finish} partKey={part.key} />}
      {!fitMap && part.pieceId === "deelOuterFront" && <DeelKnots geometry={part.geometry} isGlossy={fabric.weave === "satin" || fabric.weave === "silk"} />}
      {!fitMap && part.pieceId === "deelSleeve" && <DeelCuffFlap geometry={part.geometry} fabric={fabric} textures={textures} textureScale={textureScale} />}
      {!fitMap && <TrimEdgeDecal geometry={part.geometry} pieceId={part.pieceId} />}
      <group userData={{ showWhen: "sewn" }}>
        {part.stitches.map((points, index) => (
          <Line key={index} points={points} color={thread} lineWidth={0.8} dashed dashSize={0.003} gapSize={0.0012} polygonOffset polygonOffsetUnits={THREAD_OFFSET} />
        ))}
      </group>
    </group>
  );
}
