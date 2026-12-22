import { BufferGeometry, Float32BufferAttribute } from "three";
import { plainClothAttributes } from "./plainClothAttributes";

const [ALONG_STEPS, ACROSS_STEPS] = [24, 6];
/** An end comes out of the knot gathered to this share of the sash's width and opens to this share at its foot. */
const [TOP_SHARE, FOOT_SHARE] = [0.4, 0.8];
/** How far (m) it stands out from the garment at its foot, over the deel's flare below the waist. */
const STAND_OUT = 0.04;
/** How far (m) it swings to its side as it falls, and how far (rad) it turns. */
const SWAY = 0.03;
const TWIST = 0.55;

/**
 * One end hanging from a sash's knot (local m: x round the sash, y up, z out), `length` long, to its `side` (-1 or 1): it leaves the
 * knot gathered, opens as it falls, swings and turns a little. Not simulated: it is drawn only. Texture in m.
 */
export function sashEndGeometry(width: number, length: number, side: number): BufferGeometry {
  const points: number[] = [], uvs: number[] = [], index: number[] = [];
  for (let i = 0; i <= ALONG_STEPS; i++) {
    const s = i / ALONG_STEPS, half = (width / 2) * (TOP_SHARE + (FOOT_SHARE - TOP_SHARE) * Math.sqrt(s));
    const turn = side * TWIST * s * s, [ax, az] = [Math.cos(turn), Math.sin(turn)];
    const [mx, my, mz] = [side * width * (0.18 + 0.12 * s) + side * SWAY * Math.sin(Math.PI * s), -s * length, 0.012 + STAND_OUT * s * s];
    for (let j = 0; j <= ACROSS_STEPS; j++) {
      const t = (j / ACROSS_STEPS) * 2 - 1, ripple = 0.004 * Math.sin(t * 3.1 + s * 5) * s;
      // The foot is cut on the slant, longer at the outer edge.
      const foot = i === ALONG_STEPS ? -side * t * width * 0.12 : 0;
      points.push(mx + ax * t * half, my + foot, mz + az * t * half + ripple);
      uvs.push(t * half, my + foot);
    }
  }
  const row = ACROSS_STEPS + 1;
  for (let i = 0; i < ALONG_STEPS; i++) {
    for (let j = 0; j < ACROSS_STEPS; j++) {
      const a = i * row + j;
      index.push(a, a + row, a + 1, a + 1, a + row, a + row + 1);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(points, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return plainClothAttributes(geometry);
}
