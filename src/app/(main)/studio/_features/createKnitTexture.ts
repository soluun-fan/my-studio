import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import type { FabricId } from "@/types/fabric";
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";

/** Seamless 16-yarn swatches. Spacing stays in real fabric units even in the detail view. */
export function createKnitTexture(material: FabricId = "jersey", rib = false, channel: "height" | "color" | "roughness" = "height"): CanvasTexture | null {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const context = canvas.getContext("2d");
  if (!context) return null;
  const { texture: weave, yarnMm, contrast } = FABRIC_PRESETS[material];
  const pixels = context.createImageData(256, 256);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const u = x / 16;
      const v = y / 16;
      const chevron = Math.abs((u % 1) - 0.5) * 1.4;
      const loop = Math.cos((v + chevron) * Math.PI * 2);
      const wale = Math.cos(u * Math.PI * 2);
      const fibre = Math.sin(x * Math.PI / 2) * Math.cos(y * Math.PI / 2);
      const weft = Math.cos(v * Math.PI * 2);
      let pattern = 22 * loop + 10 * wale;
      if (weave === "plain") pattern = 22 * wale * weft;
      if (weave === "twill") pattern = 27 * Math.cos((u - v) * Math.PI * 2) + 6 * weft;
      if (weave === "wool") pattern = 13 * wale * weft + 12 * Math.sin((x * 5 + y * 3) * Math.PI / 16);
      if (weave === "satin") pattern = 16 * wale + 4 * weft;
      if (material === "linen") pattern += 12 * Math.sin(x * Math.PI / 32) * Math.cos(y * Math.PI / 64);
      const height = 128 + (rib ? 36 * wale : pattern) + 3 * fibre;
      const i = (y * 256 + x) * 4;
      // Low-contrast yarn variation reveals the weave close up without changing the chosen dye colour.
      const valley = Math.min(1, Math.max(0, (164 - height) / 72));
      const value = channel === "color" ? 255 * (1 - contrast * valley) : channel === "roughness" ? 230 + 25 * valley : height;
      pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = value;
      pixels.data[i + 3] = 255;
    }
  }
  context.putImageData(pixels, 0, 0);
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  const spacing = rib ? [0.9, 0.9] : yarnMm;
  texture.repeat.set(1000 / (16 * spacing[0]), 1000 / (16 * spacing[1]));
  if (channel === "color") texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
