import { GARMENT_HIGHLIGHT_HEX } from "@/lib/constants";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import type { FabricId, FabricTextures } from "@/types/fabric";
import { Line } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import { useEffect, useState } from "react";
import { Color, DoubleSide } from "three";
import type { PieceId } from "@/types/pattern";
import type { GarmentPart } from "../_features/useGarmentGeometry";
import ClothStitch from "./ClothStitch";

type GarmentPartMeshProps = {
  part: GarmentPart;
  fabricHex: string;
  material: FabricId;
  knit: FabricTextures;
  simulation: { revision: number };
  isSelected: boolean;
  isInspecting: boolean;
  onPick: (piece: PieceId) => void;
};

const DRAG_TOLERANCE_PX = 5;

/** One clickable fabric part with hover/selected glow, its seam lines and stitching (sewn) and its seam/cut lines (flat). */
export default function GarmentPartMesh({ part, fabricHex, material, knit, simulation, isInspecting, isSelected, onPick }: GarmentPartMeshProps) {
  const fabric = FABRIC_PRESETS[material];
  const [isHovered, setIsHovered] = useState(false);
  const base = part.finish === "band" ? new Color(fabricHex).multiplyScalar(0.9).getStyle() : fabricHex;
  const stitch = new Color(fabricHex).multiplyScalar(0.72).getStyle();
  // Lines are unlit and this factor applies in linear colour, so it is strong to read darker than shaded fabric.
  const seam = new Color(fabricHex).multiplyScalar(0.16).getStyle();
  const glow = isInspecting ? 0 : isSelected ? 0.32 : isHovered ? 0.14 : 0;
  useEffect(() => {
    if (isInspecting) document.body.style.cursor = "";
    return () => { document.body.style.cursor = ""; };
  }, [isInspecting]);

  const pick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (isInspecting) return;
    // A drag (orbiting the camera) is not a click.
    if (event.delta > DRAG_TOLERANCE_PX) return;
    onPick(part.pieceId);
  };

  const hover = (isOver: boolean) => (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    setIsHovered(isOver);
    document.body.style.cursor = isOver && !isInspecting ? "pointer" : "";
  };

  return (
    <group>
      <mesh geometry={part.geometry} onUpdate={(mesh) => mesh.updateMorphTargets()} castShadow receiveShadow onClick={pick} onPointerOver={hover(true)} onPointerOut={hover(false)}>
        <meshPhysicalMaterial
          color={base}
          roughness={fabric.roughness}
          metalness={0}
          sheen={fabric.sheen}
          sheenRoughness={fabric.sheenRoughness}
          sheenColor={fabricHex}
          specularIntensity={fabric.specular}
          map={knit.color ?? undefined}
          roughnessMap={knit.roughness ?? undefined}
          bumpMap={knit.height ?? undefined}
          anisotropy={material === "satin" ? 0.45 : material === "silk" ? 0.2 : 0}
          bumpScale={part.finish === "band" ? 0.0003 : fabric.bump}
          emissive={GARMENT_HIGHLIGHT_HEX}
          emissiveIntensity={glow}
          side={DoubleSide}
        />
      </mesh>
      <group userData={{ showWhen: "sewn" }}>
        {part.seams.map((points, index) => (
          <ClothStitch key={`seam-${index}`} points={points} color={seam} simulation={simulation} isSeam />
        ))}
        {part.stitches.map((points, index) => (
          <ClothStitch key={index} points={points} color={stitch} simulation={simulation} />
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
