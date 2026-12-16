import { Color, DoubleSide } from "three";
import { SHEER_OPACITY } from "@/lib/cloth/sheerOpacity";
import type { FabricPreset, FabricTextures } from "@/types/fabric";
import { drawClothDetail } from "../_features/drawClothDetail";
import { drawUnevenDye } from "../_features/drawUnevenDye";
import { useScaledTextures } from "../_features/useScaledTextures";
import { useShownDisplay } from "../_features/useShownDisplay";

/** `textureScale`: the texture drawn this many times its real size (render only). */
type ClothMaterialProps = { fabric: FabricPreset; textures: FabricTextures; isBand: boolean; textureScale?: number };

/**
 * How strongly the surface mirrors: smooth filament lying side by side (satin, silk) gleams more than one flat sheet of the same
 * stuff would, so a glossy fabric counts as a denser material.
 */
const MATTE_IOR = 1.5;
const GLOSS = 0.35;
/** How much of the garment is left to see in X-ray (3D Garment › Display), so the body shows through it. */
const XRAY_OPACITY = 0.3;

/**
 * How a fabric looks in the light: its woven texture, the sheen of its fibres, and its seams and edges. A sheer fabric lets the
 * body show through (`SHEER_OPACITY`); a net's holes are in its colour map's alpha. See-through cloth does not hide what is behind it.
 */
export default function ClothMaterial({ fabric, textures: shared, isBand, textureScale = 1 }: ClothMaterialProps) {
  const textures = useScaledTextures(shared, textureScale);
  // Fibres scatter a paler, softer version of the dye at grazing angles (the rim of a fold), not a mirror highlight.
  const sheenTint = new Color(textures.hex).lerp(new Color("#ffffff"), 0.3).getStyle();
  const sheer = textures.fabric ? (SHEER_OPACITY[textures.fabric] ?? 1) : 1;
  const isXray = useShownDisplay().xray;
  const opacity = isXray ? Math.min(sheer, XRAY_OPACITY) : sheer;
  const isSeeThrough = opacity < 1 || textures.weave === "net" || textures.weave === "mesh";
  return (
    <meshPhysicalMaterial
      // A new material when X-ray turns on or off: whether it is opaque is fixed in its shader.
      key={`${textures.weave} ${isXray}`}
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
      transparent={isSeeThrough}
      opacity={opacity}
      depthWrite={!isSeeThrough}
    />
  );
}
