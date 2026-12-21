import type { Anchor } from "./topstitchAnchors";

/** Threads float this far (m) off the cloth, as the hem stitches do. */
const LIFT_M = 0.0007;

/**
 * A run of thread anchors where the cloth is now (G3): x, y, z (m) per anchor, lifted off the cloth along its normals when they
 * are known. Written into `into` when given (one array reused frame after frame on the moving cloth).
 */
export function anchoredPoints(run: readonly Anchor[], position: ArrayLike<number>, normal?: ArrayLike<number>, into = new Float32Array(run.length * 3)): Float32Array {
  run.forEach(({ corners, weights }, i) => {
    for (let axis = 0; axis < 3; axis++) {
      let sum = 0;
      for (let k = 0; k < 3; k++) sum += (position[corners[k] * 3 + axis] + (normal ? normal[corners[k] * 3 + axis] * LIFT_M : 0)) * weights[k];
      into[i * 3 + axis] = sum;
    }
  });
  return into;
}
