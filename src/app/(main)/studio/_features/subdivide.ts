/**
 * One round of Loop subdivision (1987): every triangle becomes four and every point moves to the average that makes the surface smooth all
 * over, the way modelled bodies are meant to be shown. Triangles are split in place, in order.
 */
export function subdivide({ position, index }: { position: number[]; index: number[] }): { position: number[]; index: number[] } {
  const count = position.length / 3, edges = new Map<number, { a: number; b: number; across: number[]; at: number }>();
  const edge = (a: number, b: number) => edges.get(Math.min(a, b) * count + Math.max(a, b))!;
  for (let t = 0; t < index.length; t += 3) for (let k = 0; k < 3; k++) {
    const a = index[t + k], b = index[t + ((k + 1) % 3)], key = Math.min(a, b) * count + Math.max(a, b);
    if (!edges.has(key)) edges.set(key, { a, b, across: [], at: count + edges.size });
    edges.get(key)!.across.push(index[t + ((k + 2) % 3)]);
  }
  const ring = Array.from({ length: count }, (): number[] => []), border = Array.from({ length: count }, (): number[] => []);
  for (const { a, b, across } of edges.values()) {
    ring[a].push(b); ring[b].push(a);
    if (across.length === 1) { border[a].push(b); border[b].push(a); }
  }
  const points = new Array<number>((count + edges.size) * 3);
  const mix = (at: number, shares: [point: number, share: number][]) => {
    for (let axis = 0; axis < 3; axis++) points[at * 3 + axis] = shares.reduce((sum, [point, share]) => sum + position[point * 3 + axis] * share, 0);
  };
  for (let v = 0; v < count; v++) {
    const n = ring[v].length;
    if (border[v].length > 0 || n < 3) { mix(v, border[v].length === 2 ? [[v, 0.75], [border[v][0], 0.125], [border[v][1], 0.125]] : [[v, 1]]); continue; }
    const share = (5 / 8 - (3 / 8 + Math.cos((2 * Math.PI) / n) / 4) ** 2) / n;
    mix(v, [[v, 1 - n * share], ...ring[v].map((point): [number, number] => [point, share])]);
  }
  for (const { a, b, across, at } of edges.values()) mix(at, across.length === 2 ? [[a, 0.375], [b, 0.375], [across[0], 0.125], [across[1], 0.125]] : [[a, 0.5], [b, 0.5]]);
  const faces: number[] = [];
  for (let t = 0; t < index.length; t += 3) {
    const [a, b, c] = [index[t], index[t + 1], index[t + 2]], ab = edge(a, b).at, bc = edge(b, c).at, ca = edge(c, a).at;
    faces.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
  }
  return { position: points, index: faces };
}
