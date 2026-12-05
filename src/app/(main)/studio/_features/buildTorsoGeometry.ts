import { BufferGeometry, Float32BufferAttribute } from "three";
import type { TorsoProfile } from "@/types/garment3d";
import { dressFormPoint } from "./dressFormPoint";
import { torsoRowYs } from "./torsoRowYs";

const SEGMENTS = 128;
const ROWS = 220;

/**
 * Lofts the sculpted dress-form torso (`dressFormPoint`) from hem to the top of its neck as one closed surface (theta = 0 faces front).
 * Rows follow the surface, so the rounded shoulder cap and the neck blend stay smooth.
 */
export function buildTorsoGeometry(profile: TorsoProfile): BufferGeometry {
  const rowYs = torsoRowYs(profile, ROWS, profile.neckTopY ?? profile.neckY).reverse();

  const positions: number[] = [];
  const uvs: number[] = [];
  rowYs.forEach((rowY, row) => {
    for (let column = 0; column <= SEGMENTS; column++) {
      const theta = -Math.PI + (Math.PI * 2 * column) / SEGMENTS;
      positions.push(...dressFormPoint(profile, theta, rowY));
      uvs.push(column / SEGMENTS, row / (rowYs.length - 1));
    }
  });

  const indices: number[] = [];
  const stride = SEGMENTS + 1;
  for (let row = 0; row < rowYs.length - 1; row++) {
    for (let column = 0; column < SEGMENTS; column++) {
      const a = row * stride + column;
      const b = a + stride;
      indices.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
