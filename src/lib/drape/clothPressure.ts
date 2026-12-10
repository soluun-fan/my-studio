import type { DrapeState } from "@/types/drape";

/**
 * How hard cloth that touches the body presses on it (Pa), by the membrane (Laplace) law: tension along each grain times the cloth's
 * curvature that way, added over both grains. Tension is the grain's stretch, up to its lock-up limit, times its stiffness (from the
 * solver's own compliance, so ribs, elastic and double plies count). `push` is the body's push at each particle (any length): where it
 * is zero the cloth does not touch, and it tells which way is out. Each particle takes the mean of the triangles round it.
 */
export function clothPressure({ positions: p, grain: { triangles, restInverse: d, compliance, limit } }: Pick<DrapeState, "positions" | "grain">, push: Float64Array): Float32Array {
  const count = p.length / 3, normal = new Float64Array(count * 3);
  for (let t = 0; t < triangles.length / 3; t++) {
    const [a, b, c] = [triangles[t * 3] * 3, triangles[t * 3 + 1] * 3, triangles[t * 3 + 2] * 3];
    const e = [0, 1, 2].map((k) => p[b + k] - p[a + k]), f = [0, 1, 2].map((k) => p[c + k] - p[a + k]);
    const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
    for (const v of [a, b, c]) for (let k = 0; k < 3; k++) normal[v + k] += n[k];
  }
  let facing = 0;
  for (let v = 0; v < count * 3; v += 3) {
    const length = Math.hypot(normal[v], normal[v + 1], normal[v + 2]) || 1;
    for (let k = 0; k < 3; k++) normal[v + k] /= length;
    facing += normal[v] * push[v] + normal[v + 1] * push[v + 1] + normal[v + 2] * push[v + 2];
  }
  // Normals pointing away from the body: a surface wrapped round it turns them the way one moves over it.
  const out = facing < 0 ? -1 : 1;
  const sum = new Float64Array(count), seen = new Uint8Array(count);
  for (let t = 0; t < triangles.length / 3; t++) {
    const corners = [triangles[t * 3] * 3, triangles[t * 3 + 1] * 3, triangles[t * 3 + 2] * 3];
    const [a, b, c] = corners, area = 0.5 / Math.abs(d[t * 4] * d[t * 4 + 3] - d[t * 4 + 1] * d[t * 4 + 2]);
    let pressure = 0;
    for (const grain of [0, 1]) {
      const k1 = d[t * 4 + grain], k2 = d[t * 4 + 2 + grain];
      const along = [0, 1, 2].map((k) => (p[b + k] - p[a + k]) * k1 + (p[c + k] - p[a + k]) * k2);
      const turn = [0, 1, 2].map((k) => ((normal[b + k] - normal[a + k]) * k1 + (normal[c + k] - normal[a + k]) * k2) * out);
      const stretch = Math.hypot(...along), strain = Math.min(Math.max(0, stretch - 1), limit[t * 2 + grain] - 1);
      const curvature = (turn[0] * along[0] + turn[1] * along[1] + turn[2] * along[2]) / (stretch * stretch);
      pressure += (strain / (compliance[t * 3 + grain] * area)) * curvature;
    }
    for (const v of corners) { sum[v / 3] += pressure; seen[v / 3]++; }
  }
  return Float32Array.from({ length: count }, (_, v) => {
    const touches = push[v * 3] !== 0 || push[v * 3 + 1] !== 0 || push[v * 3 + 2] !== 0;
    return touches && seen[v] ? Math.max(0, sum[v] / seen[v]) : 0;
  });
}
