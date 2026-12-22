import { CanvasTexture, ClampToEdgeWrapping, Color, SRGBColorSpace } from "three";

/** Pixels per metre of cloth, and the largest side drawn. */
const PX_PER_M = 600, MAX_PX = 2048;
/** A raised band's rim (m): the shadow it casts on the cloth beside it and the darker roll along its inner edge. */
const LIP_M = 0.0025;
/** How dark the cast shadow and the inner roll are drawn, and how light the highlight along the edge's fold. */
const SHADOW = { shade: 0.25, alpha: 0.4 }, ROLL = 0.72, SHINE = 0.18;

/**
 * Bands of colour along a piece's edges: `widthM` into the cloth from the edge (the stroke is twice that, its outer half off the
 * piece). `gapM` and `innerM`: two lines, the edge's `widthM` wide, then the cloth's own colour `gapM`, then a second line `innerM`.
 */
export type EdgeBand = { hex: string; widthM: number; segments: number[][]; gapM?: number; innerM?: number };
type UvBox = { minU: number; maxU: number; minV: number; maxV: number };
type Pen = CanvasRenderingContext2D;

/** One stroke along every segment. */
function stroke(pen: Pen, segments: number[][], at: (u: number, v: number) => [number, number], style: string, width: number, alpha = 1) {
  pen.globalAlpha = alpha;
  pen.strokeStyle = style;
  pen.lineWidth = Math.max(1, width);
  pen.beginPath();
  for (const [u0, v0, u1, v1] of segments) {
    pen.moveTo(...at(u0, v0));
    pen.lineTo(...at(u1, v1));
  }
  pen.stroke();
  pen.globalAlpha = 1;
}

/** A band that stands a little off the cloth: its shadow on the cloth past its inner edge, its colour, a darker roll inside that edge and a light fold at the edge. */
function raisedBand(pen: Pen, segments: number[][], at: (u: number, v: number) => [number, number], hex: string, widthPx: number, lipPx: number) {
  const colour = new Color(hex);
  stroke(pen, segments, at, colour.clone().multiplyScalar(SHADOW.shade).getStyle(), 2 * (widthPx + lipPx), SHADOW.alpha);
  stroke(pen, segments, at, colour.clone().multiplyScalar(ROLL).getStyle(), 2 * widthPx);
  stroke(pen, segments, at, colour.getStyle(), 2 * Math.max(widthPx - lipPx * 0.6, widthPx * 0.6));
  stroke(pen, segments, at, colour.clone().lerp(new Color("#ffffff"), SHINE).getStyle(), 2 * Math.min(lipPx * 0.7, widthPx * 0.35));
}

/**
 * A see-through picture over a piece's texture layout with bands of colour along the given edges, drawn in order, later over
 * earlier, each raised (`raisedBand`) so it reads as binding or a turned-out facing, not paint. Its transform maps the layout's m to
 * the picture. Null when there is nothing to draw or no canvas.
 */
export function edgeBandTexture(box: UvBox, bands: EdgeBand[]): CanvasTexture | null {
  if (!bands.some(({ segments }) => segments.length) || typeof document === "undefined") return null;
  const reachOf = ({ widthM, gapM = 0, innerM = 0 }: EdgeBand) => widthM + (innerM ? gapM + innerM : 0);
  const margin = Math.max(...bands.map(reachOf)) + LIP_M;
  const [minU, minV] = [box.minU - margin, box.minV - margin], [width, height] = [box.maxU - box.minU + 2 * margin, box.maxV - box.minV + 2 * margin];
  const scale = Math.min(PX_PER_M, MAX_PX / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * scale);
  canvas.height = Math.ceil(height * scale);
  const pen = canvas.getContext("2d");
  if (!pen) return null;
  const at = (u: number, v: number): [number, number] => [(u - minU) * scale, (minV + height - v) * scale];
  for (const band of bands) {
    // Each band on its own layer, so the gap of two lines clears only its own colour.
    const layer = document.createElement("canvas");
    [layer.width, layer.height] = [canvas.width, canvas.height];
    const own = layer.getContext("2d");
    if (!own) continue;
    own.lineCap = "round";
    own.lineJoin = "round";
    const lip = LIP_M * scale;
    raisedBand(own, band.segments, at, band.hex, reachOf(band) * scale, lip);
    if (band.innerM) {
      own.globalCompositeOperation = "destination-out";
      stroke(own, band.segments, at, "#000", 2 * (band.widthM + (band.gapM ?? 0)) * scale);
      own.globalCompositeOperation = "source-over";
      raisedBand(own, band.segments, at, band.hex, band.widthM * scale, lip * 0.6);
    }
    pen.drawImage(layer, 0, 0);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = texture.wrapT = ClampToEdgeWrapping;
  texture.repeat.set(1 / width, 1 / height);
  texture.offset.set(-minU / width, -minV / height);
  return texture;
}
