/**
 * Evens a surface out by moving every point towards the middle of its neighbours, `passes` times, each point as much as
 * its `amount` (0 … 1) says. Following each push in by a push out (`regain`, Taubin 1995) keeps the volume, so the body
 * stays its size while small detail goes; without it hollows fill and bumps sink.
 */
export function smoothSurface(positions: Float64Array, triangles: ArrayLike<number>, amount: Float32Array, passes: number, regain = 0.61): void {
  const count = amount.length;
  const links: Set<number>[] = Array.from({ length: count }, () => new Set());
  for (let t = 0; t < triangles.length; t += 3) {
    for (let k = 0; k < 3; k++) {
      const a = triangles[t + k], b = triangles[t + ((k + 1) % 3)];
      links[a].add(b);
      links[b].add(a);
    }
  }
  const neighbours = links.map((set) => Uint32Array.from(set));
  const shift = new Float64Array(count * 3);
  for (let pass = 0; pass < passes * 2; pass++) {
    const step = pass % 2 === 0 ? 0.6 : -regain;
    if (step === 0) continue;
    for (let v = 0; v < count; v++) {
      const ring = neighbours[v];
      if (amount[v] === 0 || ring.length === 0) continue;
      for (let axis = 0; axis < 3; axis++) {
        let sum = 0;
        for (const n of ring) sum += positions[n * 3 + axis];
        shift[v * 3 + axis] = (sum / ring.length - positions[v * 3 + axis]) * step * amount[v];
      }
    }
    for (let i = 0; i < shift.length; i++) positions[i] += shift[i];
  }
}
