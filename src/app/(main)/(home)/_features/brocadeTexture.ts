import { CanvasTexture, RepeatWrapping } from "three";

const SIZE = 256;

/**
 * A tone-on-tone silk brocade tile (grey, tinted in the shader): a fine twill, a diamond lattice, and in each cell a
 * knot of interlaced loops in the spirit of Mongolian хээ ornament (drawn here, not copied from any textile).
 */
export function brocadeTexture(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "rgb(128,128,128)";
    context.fillRect(0, 0, SIZE, SIZE);
    // Twill: fine diagonal ribs.
    context.strokeStyle = "rgba(0,0,0,0.07)";
    context.lineWidth = 1;
    for (let i = -SIZE; i < SIZE * 2; i += 4) {
      context.beginPath();
      context.moveTo(i, 0);
      context.lineTo(i + SIZE, SIZE);
      context.stroke();
    }
    const motif = (cx: number, cy: number, r: number) => {
      context.lineWidth = r * 0.16;
      context.strokeStyle = "rgba(255,255,255,0.42)";
      for (let k = 0; k < 4; k++) {
        const angle = (k * Math.PI) / 2;
        context.beginPath();
        context.arc(cx + Math.cos(angle) * r * 0.55, cy + Math.sin(angle) * r * 0.55, r * 0.45, 0, Math.PI * 2);
        context.stroke();
      }
      context.strokeStyle = "rgba(255,255,255,0.28)";
      context.strokeRect(cx - r * 0.42, cy - r * 0.42, r * 0.84, r * 0.84);
    };
    // Diamond lattice through the tile corners and edge midpoints, a knot in every cell (tiles seamlessly).
    context.strokeStyle = "rgba(255,255,255,0.18)";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(SIZE / 2, 0);
    context.lineTo(SIZE, SIZE / 2);
    context.lineTo(SIZE / 2, SIZE);
    context.lineTo(0, SIZE / 2);
    context.closePath();
    context.stroke();
    for (const [x, y] of [[SIZE / 2, SIZE / 2], [0, 0], [SIZE, 0], [0, SIZE], [SIZE, SIZE]]) motif(x, y, SIZE * 0.2);
  }
  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.anisotropy = 4;
  return texture;
}
