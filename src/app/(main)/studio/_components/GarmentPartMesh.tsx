import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import type { FabricId, FabricTextures } from "@/types/fabric";
import { Line, Outlines } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import { useEffect, useState } from "react";
import { Color, DoubleSide } from "three";
import type { PieceId } from "@/types/pattern";
import type { GarmentPart } from "@/types/garment3d";
import ClothStitch from "./ClothStitch";

type GarmentPartMeshProps = {
  part: GarmentPart;
  fabricHex: string;
  material: FabricId;
  textures: FabricTextures;
  simulation: { revision: number };
  isSelected: boolean;
  isInspecting: boolean;
  onPick: (piece: PieceId) => void;
};

/** Outline colours: the accent coral for the selected piece, a neutral ink for hover. The cloth keeps its own colour. */
const SELECTED_OUTLINE = "#f2542d";
const HOVER_OUTLINE = "#3a3a3a";
/** Outline shells (m), thinner than the drape's 4 mm cloth-to-cloth gap so they never poke through neighbouring cloth. */
const SELECTED_WIDTH = 0.0028;
const HOVER_WIDTH = 0.0018;
const DRAG_TOLERANCE_PX = 5;

/** One clickable fabric part with a hover/selected outline, its stitching (sewn) and its seam/cut lines (flat). */
export default function GarmentPartMesh({ part, fabricHex, material, textures, simulation, isInspecting, isSelected, onPick }: GarmentPartMeshProps) {
  const fabric = FABRIC_PRESETS[material];
  const [isHovered, setIsHovered] = useState(false);
  // The colour map carries the dye (and denim's white weft); without it, fall back to the plain colour.
  const base = textures.color ? "#ffffff" : fabricHex;
  const stitch = new Color(fabricHex).multiplyScalar(0.72).getStyle();
  // Threads are drawn unlit, so they are dyed darker than the cloth to sit tone-on-tone on its shaded surface.
  const thread = new Color(fabricHex).multiplyScalar(0.5).getStyle();
  // Fibres scatter a paler, softer version of the dye at grazing angles (the rim of a fold), not a mirror highlight.
  const sheenTint = new Color(fabricHex).lerp(new Color("#ffffff"), 0.3).getStyle();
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
          sheenColor={sheenTint}
          specularIntensity={fabric.specular}
          map={textures.color ?? undefined}
          roughnessMap={textures.roughness ?? undefined}
          bumpMap={textures.height ?? undefined}
          anisotropy={fabric.anisotropy}
          bumpScale={part.finish === "band" ? 0.0003 : fabric.bump}
          side={DoubleSide}
          vertexColors
        />
        {/* angle 0 shares the live geometry, so the outline follows the simulation. Thickness is along the surface normal
            (world space), so the shell lies behind the cloth's inside: a screen-space shell stays at the cloth's own depth
            and showed through the inside of the shirt (neck, sleeves, hem) as dark patches. */}
        {outline && <Outlines angle={0} thickness={outline.metres} color={outline.color} />}
      </mesh>
      <group userData={{ showWhen: "sewn" }}>
        {part.stitches.map((points, index) => (
          <ClothStitch key={index} points={points} color={thread} simulation={simulation} />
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
