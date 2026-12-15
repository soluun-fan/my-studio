import { Color, DoubleSide } from "three";
import type { FabricPreset, FabricTextures } from "@/types/fabric";
import { drawClothDetail } from "../_features/drawClothDetail";
import { drawUnevenDye } from "../_features/drawUnevenDye";
import { useScaledTextures } from "../_features/useScaledTextures";

/** `textureScale`: the texture drawn this many times its real size (render only). */
type ClothMaterialProps = { fabric: FabricPreset; textures: FabricTextures; isBand: boolean; textureScale?: number };

/**
 * How strongly the surface mirrors: smooth filament lying side by side (satin, silk) gleams more than one flat sheet of the same
 * stuff would, so a glossy fabric counts as a denser material.
 */
const MATTE_IOR = 1.5;
const GLOSS = 0.35;

/** How a fabric looks in the light: its woven texture, the sheen of its fibres, and its seams and edges. */
export default function ClothMaterial({ fabric, textures: shared, isBand, textureScale = 1 }: ClothMaterialProps) {
  const textures = useScaledTextures(shared, textureScale);
  // Fibres scatter a paler, softer version of the dye at grazing angles (the rim of a fold), not a mirror highlight.
  const sheenTint = new Color(textures.hex).lerp(new Color("#ffffff"), 0.3).getStyle();
  return (
    <meshPhysicalMaterial
      key={textures.weave}
      onBeforeCompile={(shader) => { drawClothDetail(shader); drawUnevenDye(shader, textures.weave); }}
      color="#ffffff"
      roughness={fabric.roughness}
      metalness={0}
      sheen={fabric.sheen}
      sheenRoughness={fabric.sheenRoughness}
      sheenColor={sheenTint}
      specularIntensity={fabric.specular}
      ior={MATTE_IOR + fabric.specular * GLOSS}
      map={textures.color}
      roughnessMap={textures.roughness}
      bumpMap={textures.height}
      anisotropy={fabric.anisotropy}
      bumpScale={isBand ? 0.0003 : fabric.bump}
      side={DoubleSide}
    />
  );
}
