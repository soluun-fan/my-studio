/** How far a new point moves from the straight middle of an edge towards the curve its ends face along (Boubekeur & Alexa 2008, "Phong tessellation"). */
const ROUNDING = 0.75;

/**
 * Splits every triangle of a surface in four, the new points on its curve rather than on its flat facets. The old points keep their place
 * and number; `ends` are the two each new one lies between, and `middle` finds the new point of an edge.
 */
export function splitRounded({ position, index }: { position: number[]; index: number[] }, normals: Float32Array) {
  const count = position.length / 3, middles = new Map<number, number>(), ends: [number, number][] = [];
  const middle = (a: number, b: number) => {
    const key = Math.min(a, b) * count + Math.max(a, b);
    const known = middles.get(key) ?? count + ends.push([a, b]) - 1;
    middles.set(key, known);
    return known;
  };
  const faces: number[] = [];
  for (let t = 0; t < index.length; t += 3) {
    const [a, b, c] = [index[t], index[t + 1], index[t + 2]], ab = middle(a, b), bc = middle(b, c), ca = middle(c, a);
    faces.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
  }
  const curved = [...position];
  for (const [a, b] of ends) {
    // How far the middle lies above the plane the surface faces along at each end.
    const above = [a, b].map((end) => [0, 1, 2].reduce((sum, axis) => sum + ((position[(a + b - end) * 3 + axis] - position[end * 3 + axis]) / 2) * normals[end * 3 + axis], 0));
    for (let axis = 0; axis < 3; axis++) curved.push((position[a * 3 + axis] + position[b * 3 + axis]) / 2 - (ROUNDING / 2) * (above[0] * normals[a * 3 + axis] + above[1] * normals[b * 3 + axis]));
  }
  return { position: curved, index: faces, ends, middle };
}
