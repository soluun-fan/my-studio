import { CanvasTexture, ClampToEdgeWrapping, SRGBColorSpace } from "three";

/** Pixels per metre of cloth, and the largest side drawn. */
const PX_PER_M = 600, MAX_PX = 2048;

export type EdgeBand = { hex: string; widthM: number; segments: number[][] };
type UvBox = { minU: number; maxU: number; minV: number; maxV: number };

/**
 * A see-through picture over a piece's texture layout with bands of colour along the given edges (each `widthM` into the cloth:
 * the stroke is twice that, its outer half off the piece), drawn in order, later over earlier. Its transform maps the layout's m to
 * the picture. Null when there is nothing to draw or no canvas.
 */
export function edgeBandTexture(box: UvBox, bands: EdgeBand[]): CanvasTexture | null {
  if (!bands.some(({ segments }) => segments.length) || typeof document === "undefined") return null;
  const margin = Math.max(...bands.map(({ widthM }) => widthM));
  const [minU, minV] = [box.minU - margin, box.minV - margin], [width, height] = [box.maxU - box.minU + 2 * margin, box.maxV - box.minV + 2 * margin];
  const scale = Math.min(PX_PER_M, MAX_PX / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * scale);
  canvas.height = Math.ceil(height * scale);
  const pen = canvas.getContext("2d");
  if (!pen) return null;
  const at = (u: number, v: number): [number, number] => [(u - minU) * scale, (minV + height - v) * scale];
  pen.lineCap = "round";
  pen.lineJoin = "round";
  for (const { hex, widthM, segments } of bands) {
    pen.strokeStyle = hex;
    pen.lineWidth = 2 * widthM * scale;
    pen.beginPath();
    for (const [u0, v0, u1, v1] of segments) {
      pen.moveTo(...at(u0, v0));
      pen.lineTo(...at(u1, v1));
    }
    pen.stroke();
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = texture.wrapT = ClampToEdgeWrapping;
  texture.repeat.set(1 / width, 1 / height);
  texture.offset.set(-minU / width, -minV / height);
  return texture;
}
