import { Color, DoubleSide } from "three";
import type { FabricPreset, FabricTextures } from "@/types/fabric";

type ClothMaterialProps = { fabric: FabricPreset; textures: FabricTextures; isBand: boolean };

/** How a fabric looks in the light: its woven texture, and the sheen of its fibres. */
export default function ClothMaterial({ fabric, textures, isBand }: ClothMaterialProps) {
  // Fibres scatter a paler, softer version of the dye at grazing angles (the rim of a fold), not a mirror highlight.
  const sheenTint = new Color(textures.hex).lerp(new Color("#ffffff"), 0.3).getStyle();
  return (
    <meshPhysicalMaterial
      color="#ffffff"
      roughness={fabric.roughness}
      metalness={0}
      sheen={fabric.sheen}
      sheenRoughness={fabric.sheenRoughness}
      sheenColor={sheenTint}
      specularIntensity={fabric.specular}
      map={textures.color}
      roughnessMap={textures.roughness}
      bumpMap={textures.height}
      anisotropy={fabric.anisotropy}
      bumpScale={isBand ? 0.0003 : fabric.bump}
      side={DoubleSide}
    />
  );
}
