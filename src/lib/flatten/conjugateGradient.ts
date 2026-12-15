import type { SparseMatrix } from "./SparseMatrix";

/**
 * Solves matrix × x = right for a symmetric positive (semi)definite matrix by conjugate gradients with a Jacobi (diagonal)
 * preconditioner, starting from `start`; stops when the residual falls below `tolerance` × |right| or after `maxSteps`.
 */
export function conjugateGradient(matrix: SparseMatrix, right: Float64Array, start?: Float64Array, tolerance = 1e-10, maxSteps = 4000): Float64Array {
  const n = matrix.size;
  const x = start ? Float64Array.from(start) : new Float64Array(n);
  const inverse = matrix.diagonal().map((d) => (d > 0 ? 1 / d : 1));
  const residual = new Float64Array(n), product = new Float64Array(n), z = new Float64Array(n), direction = new Float64Array(n);
  matrix.multiply(x, product);
  let rightNorm = 0;
  for (let i = 0; i < n; i++) {
    residual[i] = right[i] - product[i];
    z[i] = residual[i] * inverse[i];
    direction[i] = z[i];
    rightNorm += right[i] * right[i];
  }
  const limit = tolerance * tolerance * Math.max(rightNorm, 1e-300);
  let rz = 0;
  for (let i = 0; i < n; i++) rz += residual[i] * z[i];
  for (let step = 0; step < maxSteps; step++) {
    let rr = 0;
    for (let i = 0; i < n; i++) rr += residual[i] * residual[i];
    if (rr <= limit) break;
    matrix.multiply(direction, product);
    let dAd = 0;
    for (let i = 0; i < n; i++) dAd += direction[i] * product[i];
    if (!(dAd > 0)) break;
    const alpha = rz / dAd;
    for (let i = 0; i < n; i++) {
      x[i] += alpha * direction[i];
      residual[i] -= alpha * product[i];
      z[i] = residual[i] * inverse[i];
    }
    let next = 0;
    for (let i = 0; i < n; i++) next += residual[i] * z[i];
    const beta = next / rz;
    rz = next;
    for (let i = 0; i < n; i++) direction[i] = z[i] + beta * direction[i];
  }
  return x;
}
