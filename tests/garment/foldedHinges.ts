/** Hinges (two triangles sharing an edge) folded back past `degrees`, counted where they touch a seam and elsewhere. */
export function foldedHinges(p: Float64Array, triangles: Uint32Array, isSeam: Uint8Array, degrees = 100) {
  const normal = (t: number) => {
    const [a, b, c] = [triangles[t * 3] * 3, triangles[t * 3 + 1] * 3, triangles[t * 3 + 2] * 3];
    const u = [p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]], v = [p[c] - p[a], p[c + 1] - p[a + 1], p[c + 2] - p[a + 2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], length = Math.hypot(...n) || 1;
    return n.map((value) => value / length);
  };
  const first = new Map<string, number>(), limit = Math.cos((degrees * Math.PI) / 180);
  let atSeams = 0, elsewhere = 0;
  for (let t = 0; t < triangles.length / 3; t++) for (let k = 0; k < 3; k++) {
    const a = triangles[t * 3 + k], b = triangles[t * 3 + ((k + 1) % 3)], key = a < b ? `${a},${b}` : `${b},${a}`, other = first.get(key);
    if (other === undefined) { first.set(key, t); continue; }
    const [m, n] = [normal(t), normal(other)];
    if (m[0] * n[0] + m[1] * n[1] + m[2] * n[2] >= limit) continue;
    if (isSeam[a] || isSeam[b]) atSeams++; else elsewhere++;
  }
  return { atSeams, elsewhere };
}
