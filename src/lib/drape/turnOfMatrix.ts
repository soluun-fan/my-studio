/** Most iterations of the rotation search per call; warm-started from the last substep's turn it stops after a few. */
const ITERATIONS = 20;

/** The quaternion (x y z w) `q` as a rotation matrix, column by column (`m[col * 3 + row]`). */
function matrixOf([x, y, z, w]: Float64Array, m: Float64Array) {
  m[0] = 1 - 2 * (y * y + z * z); m[1] = 2 * (x * y + z * w); m[2] = 2 * (x * z - y * w);
  m[3] = 2 * (x * y - z * w); m[4] = 1 - 2 * (x * x + z * z); m[5] = 2 * (y * z + x * w);
  m[6] = 2 * (x * z + y * w); m[7] = 2 * (y * z - x * w); m[8] = 1 - 2 * (x * x + y * y);
}

/**
 * The turn in the 3×3 matrix `a` (columns, `a[col * 3 + row]`), found in place in `rotation` (quaternion x y z w, the last
 * answer as the start): Müller, Bender, Chentanez and Macklin 2016, "A Robust Method to Extract the Rotational Part of
 * Deformations". It never flips a turn into a reflection, and a flat piece (a rank-2 matrix) still gets a steady answer.
 */
export function turnOfMatrix(a: Float64Array, rotation: Float64Array): void {
  const r = new Float64Array(9);
  for (let iteration = 0; iteration < ITERATIONS; iteration++) {
    matrixOf(rotation, r);
    let ox = 0, oy = 0, oz = 0, along = 0;
    for (let c = 0; c < 3; c++) {
      const [rx, ry, rz] = [r[c * 3], r[c * 3 + 1], r[c * 3 + 2]], [ax, ay, az] = [a[c * 3], a[c * 3 + 1], a[c * 3 + 2]];
      ox += ry * az - rz * ay; oy += rz * ax - rx * az; oz += rx * ay - ry * ax;
      along += rx * ax + ry * ay + rz * az;
    }
    const scale = 1 / (Math.abs(along) + 1e-9);
    ox *= scale; oy *= scale; oz *= scale;
    const angle = Math.sqrt(ox * ox + oy * oy + oz * oz);
    if (angle < 1e-9) return;
    const s = Math.sin(angle / 2) / angle, [tx, ty, tz, tw] = [ox * s, oy * s, oz * s, Math.cos(angle / 2)];
    const [x, y, z, w] = rotation;
    rotation[0] = tw * x + tx * w + ty * z - tz * y; rotation[1] = tw * y - tx * z + ty * w + tz * x;
    rotation[2] = tw * z + tx * y - ty * x + tz * w; rotation[3] = tw * w - tx * x - ty * y - tz * z;
    const length = Math.hypot(rotation[0], rotation[1], rotation[2], rotation[3]);
    for (let k = 0; k < 4; k++) rotation[k] /= length;
  }
}
