import type { StayLengths } from "@/types/construction";

/** Tape and interfacing resist extension along their material rows, while the band can bend around the wearer. */
export function solveStayLengths(p: Float64Array, w: Float64Array, { a, b, rest }: StayLengths) {
  let largestError = 0;
  for (let edge = 0; edge < a.length; edge++) {
    const i = a[edge] * 3, j = b[edge] * 3, total = w[a[edge]] + w[b[edge]];
    const dx = p[j] - p[i], dy = p[j + 1] - p[i + 1], dz = p[j + 2] - p[i + 2];
    const length = Math.hypot(dx, dy, dz);
    if (length < 1e-12 || total === 0) continue;
    largestError = Math.max(largestError, Math.abs(length - rest[edge]) / rest[edge]);
    const correction = (length - rest[edge]) / (length * total);
    const one = correction * w[a[edge]], other = correction * w[b[edge]];
    p[i] += dx * one; p[i + 1] += dy * one; p[i + 2] += dz * one;
    p[j] -= dx * other; p[j + 1] -= dy * other; p[j + 2] -= dz * other;
  }
  return largestError;
}
