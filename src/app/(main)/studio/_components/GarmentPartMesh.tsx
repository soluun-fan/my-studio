import { Line } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import { useState } from "react";
import { Color, DoubleSide } from "three";
import type { CanvasTexture } from "three";
import type { PieceId } from "@/types/pattern";
import type { GarmentPart } from "../_features/useGarmentGeometry";

type GarmentPartMeshProps = {
  part: GarmentPart;
  fabricHex: string;
  knit: CanvasTexture | null;
  isSelected: boolean;
  onPick: (piece: PieceId) => void;
};

const HIGHLIGHT = "#b8495a";
const DRAG_TOLERANCE_PX = 5;

/** One clickable fabric part with hover/selected glow, its stitching (sewn) and its seam/cut lines (flat). */
export default function GarmentPartMesh({ part, fabricHex, knit, isSelected, onPick }: GarmentPartMeshProps) {
  const [isHovered, setIsHovered] = useState(false);
  const base = part.finish === "band" ? new Color(fabricHex).multiplyScalar(0.9).getStyle() : fabricHex;
  const stitch = new Color(fabricHex).multiplyScalar(0.72).getStyle();
  const glow = isSelected ? 0.32 : isHovered ? 0.14 : 0;

  const pick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    // A drag (orbiting the camera) is not a click.
    if (event.delta > DRAG_TOLERANCE_PX) return;
    onPick(part.pieceId);
  };

  const hover = (isOver: boolean) => (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    setIsHovered(isOver);
    document.body.style.cursor = isOver ? "pointer" : "";
  };

  return (
    <group>
      <mesh geometry={part.geometry} castShadow receiveShadow onClick={pick} onPointerOver={hover(true)} onPointerOut={hover(false)}>
        <meshPhysicalMaterial
          color={base}
          roughness={0.88}
          sheen={0.7}
          sheenRoughness={0.75}
          sheenColor="#ffffff"
          bumpMap={part.finish === "fabric" ? (knit ?? undefined) : undefined}
          bumpScale={0.6}
          emissive={HIGHLIGHT}
          emissiveIntensity={glow}
          side={DoubleSide}
        />
      </mesh>
      <group userData={{ showWhen: "sewn" }}>
        {part.stitches.map((points, index) => (
          <Line key={index} points={points} color={stitch} lineWidth={1.2} dashed dashSize={0.006} gapSize={0.004} />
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
