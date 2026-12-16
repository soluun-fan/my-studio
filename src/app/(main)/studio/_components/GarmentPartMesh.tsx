import type { FabricPreset, FabricTextures } from "@/types/fabric";
import { Line, Outlines } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useState } from "react";
import { Color } from "three";
import type { ClothPieceId } from "@/types/freePiece";
import type { FitMap, FitReading, GarmentPart } from "@/types/garment3d";
import { fitMapShares } from "../_features/fitMapShares";
import { fitReadingOf } from "../_features/fitReadingOf";
import { nearestCorner } from "../_features/nearestCorner";
import { tackPointOf } from "../_features/tackPointOf";
import { tackTool } from "../_features/tackTool";
import { useTightnessColors } from "../_features/useTightnessColors";
import ClothDisplayLines from "./ClothDisplayLines";
import ClothMaterial from "./ClothMaterial";
import TightnessMaterial from "./TightnessMaterial";

type GarmentPartMeshProps = {
  part: GarmentPart;
  fabric: FabricPreset;
  textures: FabricTextures;
  /** The texture drawn this many times its real size. */
  textureScale: number;
  isSelected: boolean;
  isInspecting: boolean;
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

/** One clickable fabric part with a hover/selected outline, its stitching (sewn) and its seam/cut lines (flat). */
export default function GarmentPartMesh({ part, fabric, textures, textureScale, isInspecting, fitMap, isSelected, onPick, onRead }: GarmentPartMeshProps) {
  const [isHovered, setIsHovered] = useState(false);
  const shares = useMemo(() => (fitMap ? fitMapShares(part, fitMap) : part.tightness), [part, fitMap]);
  useTightnessColors(part.geometry, shares, fitMap !== null);
  const fabricHex = textures.hex;
  const stitch = new Color(fabricHex).multiplyScalar(0.72).getStyle();
  // Threads are drawn unlit, so they are dyed darker than the cloth to sit tone-on-tone on its shaded surface.
  const thread = new Color(fabricHex).multiplyScalar(0.5).getStyle();
  // An outline, not a tint: tinting the whole piece hid the fabric colour it is meant to show.
  const outline = isInspecting ? null : isSelected ? { color: SELECTED_OUTLINE, metres: SELECTED_WIDTH } : isHovered ? { color: HOVER_OUTLINE, metres: HOVER_WIDTH } : null;
  useEffect(() => {
    if (isInspecting) document.body.style.cursor = "";
    return () => { document.body.style.cursor = ""; };
  }, [isInspecting]);

  const pick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (isInspecting) return;
    // A drag (orbiting the camera) is not a click.
    if (event.delta > DRAG_TOLERANCE_PX) return;
    // The Tack tool (D8): the click is a tack's start (it also selects the piece, whose panel keeps the tack) or its other end.
    if (tackTool.snapshot().isOn && event.uv) {
      const { x, y, z } = event.object.worldToLocal(event.point.clone());
      // Added as Shift adds (the panel shows the last picked), so the view is not taken apart as a plain click would.
      if (!tackTool.snapshot().start && !isSelected) onPick(part.pieceId, true);
      // A piece cut twice (sleeves) names the cut clicked, so the tack holds that one, not the nearer (`Tack.cut`).
      const cut = part.key !== part.pieceId ? part.key : undefined;
      tackTool.clickCloth({ piece: part.pieceId, at: tackPointOf(part.geometry, event.uv), ...(cut ? { cut } : {}) }, [x, y, z]);
      return;
    }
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
    document.body.style.cursor = isOver && !isInspecting ? "pointer" : "";
  };

  return (
    <group>
      <mesh geometry={part.geometry} onUpdate={(mesh) => mesh.updateMorphTargets()} castShadow receiveShadow userData={{ tape: "cloth" }} onClick={pick} onPointerOver={hover(true)} onPointerOut={hover(false)}>
        {fitMap ? <TightnessMaterial /> : <ClothMaterial fabric={fabric} textures={textures} textureScale={textureScale} isBand={part.finish === "band"} />}
        {/* angle 0 shares the piece's own geometry. Thickness is along the surface normal
            (world space), so the shell lies behind the cloth's inside: a screen-space shell stays at the cloth's own depth
            and showed through the inside of the shirt (neck, sleeves, hem) as dark patches. */}
        {outline && <Outlines angle={0} thickness={outline.metres} color={outline.color} />}
      </mesh>
      <ClothDisplayLines geometry={part.geometry} hex={fabricHex} />
      <group userData={{ showWhen: "sewn" }}>
        {part.stitches.map((points, index) => (
          <Line key={index} points={points} color={thread} lineWidth={0.8} dashed dashSize={0.003} gapSize={0.0012} polygonOffset polygonOffsetUnits={THREAD_OFFSET} />
        ))}
      </group>
      <group userData={{ showWhen: "flat" }} visible={false}>
        {part.patternLines.map((line, index) =>
          line.isCut ? (
            <Line key={index} points={line.points} color={stitch} lineWidth={1.4} />
          ) : (
            <Line key={index} points={line.points} color={stitch} lineWidth={1.1} dashed dashSize={0.008} gapSize={0.005} />
          ),
        )}
      </group>
    </group>
  );
}
