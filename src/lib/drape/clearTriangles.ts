import { pushOffBody } from "@/lib/cloth/pushOffBody";
import type { DrapeState } from "@/types/drape";
import type { DistanceField } from "@/types/mannequin";

/** How far (m) the middle of a triangle may sag below the distance its corners keep from the body before it is lifted. */
const SAG = 0.003;
const middle = new Float64Array(3), was = new Float64Array(3);

/**
 * Keeps the middle of every triangle off the body as well. Corners alone are not enough: a sharp edge of the body can come
 * through between them. The triangle is lifted whole and gets no speed from it.
 */
export function clearTriangles({ positions: p, previous: q, inverseMass: w, grain: { triangles } }: DrapeState, field: DistanceField): void {
  for (let t = 0; t < triangles.length; t += 3) {
    const a = triangles[t] * 3, b = triangles[t + 1] * 3, c = triangles[t + 2] * 3;
    for (let axis = 0; axis < 3; axis++) was[axis] = middle[axis] = (p[a + axis] + p[b + axis] + p[c + axis]) / 3;
    if (!pushOffBody(middle, 0, field)) continue;
    const x = middle[0] - was[0], y = middle[1] - was[1], z = middle[2] - was[2];
    const depth = Math.sqrt(x * x + y * y + z * z);
    if (depth <= SAG) continue;
    const share = (depth - SAG) / depth;
    for (const i of [a, b, c]) {
      if (w[i / 3] === 0) continue;
      p[i] += x * share; p[i + 1] += y * share; p[i + 2] += z * share;
      q[i] += x * share; q[i + 1] += y * share; q[i + 2] += z * share;
    }
  }
}
