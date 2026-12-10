import { CanvasTexture, LinearFilter } from "three";
import type { ClothBase } from "@/types/clothStory";
import type { Point } from "@/types/pattern";
import type { ClothQuarters } from "./clothQuarters";

/** Mask pixels per mm (the cut edge is read from this, smoothed by linear filtering). */
const PX_PER_MM = 0.75;

/**
 * Where the deel is on the cloth: white inside the whole cut (four quarters, back with its own neck), black outside.
 * Row 0 is the grid's lowest v and column 0 its lowest u (flipY off), matching the shader's lookup.
 */
export function clothMask(quarters: ClothQuarters, bounds: ClothBase["bounds"]): CanvasTexture {
  const [minU, minV, width, height] = bounds;
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * PX_PER_MM);
  canvas.height = Math.ceil(height * PX_PER_MM);
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "#000";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#fff";
    const fill = (polygon: Point[], side: 1 | -1) => {
      context.beginPath();
      polygon.forEach((p, i) => {
        const x = (side * p.x - minU) * PX_PER_MM;
        const y = (p.y - minV) * PX_PER_MM;
        if (i === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      });
      context.closePath();
      context.fill();
    };
    for (const side of [1, -1] as const) {
      fill(quarters.front, side);
      fill(quarters.back, side);
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.flipY = false;
  texture.minFilter = LinearFilter;
  texture.generateMipmaps = false;
  return texture;
}
