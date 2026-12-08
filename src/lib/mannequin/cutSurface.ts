import type { Surface } from "@/types/mannequin";

/**
 * Cuts a surface where `side` changes sign and keeps the negative part. `rim` lists the new edge's points in order
 * round the cut (empty when nothing was cut): the place to close the surface or to continue it.
 */
export function cutSurface({ positions, triangles, parts }: Surface, side: (point: number) => number): { surface: Surface; rim: number[] } {
  const count = positions.length / 3;
  const distance = Float64Array.from({ length: count }, (_, point) => side(point) || 1e-12);
  const points: number[] = [];
  const keptParts: Surface["parts"] = [];
  const renamed = new Map<number, number>();
  const add = (x: number, y: number, z: number, from: number) => { keptParts.push(parts[from]); return points.push(x, y, z) / 3 - 1; };
  const keep = (point: number) => {
    const known = renamed.get(point);
    if (known !== undefined) return known;
    const created = add(positions[point * 3], positions[point * 3 + 1], positions[point * 3 + 2], point);
    renamed.set(point, created);
    return created;
  };
  const split = (a: number, b: number) => {
    const key = -(Math.min(a, b) * count + Math.max(a, b)) - 1;
    const known = renamed.get(key);
    if (known !== undefined) return known;
    const s = distance[a] / (distance[a] - distance[b]);
    const mix = (axis: number) => positions[a * 3 + axis] + (positions[b * 3 + axis] - positions[a * 3 + axis]) * s;
    const created = add(mix(0), mix(1), mix(2), distance[a] < 0 ? a : b);
    renamed.set(key, created);
    return created;
  };

  const kept: number[] = [];
  const next = new Map<number, number>();
  for (let t = 0; t < triangles.length; t += 3) {
    const corners = [triangles[t], triangles[t + 1], triangles[t + 2]];
    const inside = corners.filter((corner) => distance[corner] < 0).length;
    if (inside === 0) continue;
    if (inside === 3) { kept.push(...corners.map(keep)); continue; }
    // Turn the triangle so that its lone corner (the one on its own side of the cut) comes first.
    const lone = corners.findIndex((corner) => distance[corner] < 0 === (inside === 1));
    const [a, b, c] = [corners[lone], corners[(lone + 1) % 3], corners[(lone + 2) % 3]];
    const ab = split(a, b), ac = split(a, c);
    if (inside === 1) { kept.push(keep(a), ab, ac); next.set(ac, ab); }
    else { kept.push(ab, keep(b), keep(c), ab, keep(c), ac); next.set(ab, ac); }
  }

  let rim: number[] = [];
  const seen = new Set<number>();
  for (const start of next.keys()) {
    const loop: number[] = [];
    for (let point: number | undefined = start; point !== undefined && !seen.has(point); point = next.get(point)) { seen.add(point); loop.push(point); }
    if (loop.length > rim.length) rim = loop;
  }
  return { surface: { positions: Float64Array.from(points), triangles: Uint32Array.from(kept), parts: keptParts }, rim };
}
