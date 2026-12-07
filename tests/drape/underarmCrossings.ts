/** Mesh edges that pass through a triangle they don't touch (cloth through cloth), within 8 cm of the armpit. */
export function underarmCrossings(p: Float64Array, tri: ArrayLike<number>, armpit: number) {
  const near = new Map<number, Set<number>>();
  const edges: [number, number][] = [];
  for (let t = 0; t < tri.length; t += 3) for (let k = 0; k < 3; k++) {
    const a = tri[t + k], b = tri[t + ((k + 1) % 3)];
    if (a < b && Math.abs(p[a * 3 + 1] - armpit) < 0.08) edges.push([a, b]);
    for (const [x, y] of [[a, b], [b, a]]) { if (!near.has(x)) near.set(x, new Set([x])); near.get(x)!.add(y); }
  }
  const at = (v: number) => [p[v * 3], p[v * 3 + 1], p[v * 3 + 2]];
  const sub = (u: number[], v: number[]) => [u[0] - v[0], u[1] - v[1], u[2] - v[2]];
  const cross = (u: number[], v: number[]) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const dot = (u: number[], v: number[]) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  let count = 0;
  for (let t = 0; t < tri.length; t += 3) {
    const ids = [tri[t], tri[t + 1], tri[t + 2]];
    const [A, B, C] = ids.map(at);
    if (Math.abs(A[1] - armpit) > 0.1) continue;
    for (const [a, b] of edges) {
      if (ids.some((i) => near.get(a)!.has(i) || near.get(b)!.has(i))) continue;
      const X = at(a), d = sub(at(b), X), e1 = sub(B, A), e2 = sub(C, A);
      const h = cross(d, e2), det = dot(e1, h);
      if (Math.abs(det) < 1e-14) continue;
      const s = sub(X, A), u = dot(s, h) / det, q = cross(s, e1), v = dot(d, q) / det, along = dot(e2, q) / det;
      if (u >= 0 && v >= 0 && u + v <= 1 && along >= 0 && along <= 1) count++;
    }
  }
  return count;
}
