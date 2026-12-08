import type { Surface } from "@/types/mannequin";

/** Closes a cut surface with a flat end. The end has edge points of its own, so it meets the surface at a crisp edge. */
export function closeRim({ positions, triangles, parts }: Surface, rim: number[]): Surface {
  const size = rim.length;
  if (size < 3) return { positions, triangles, parts };
  const first = positions.length / 3, centre = first + size;
  const points = new Float64Array(positions.length + (size + 1) * 3);
  points.set(positions);
  const faces = new Uint32Array(triangles.length + size * 3);
  faces.set(triangles);
  rim.forEach((point, k) => {
    for (let axis = 0; axis < 3; axis++) {
      points[(first + k) * 3 + axis] = positions[point * 3 + axis];
      points[centre * 3 + axis] += positions[point * 3 + axis] / size;
    }
    faces.set([first + k, first + ((k + 1) % size), centre], triangles.length + k * 3);
  });
  return { positions: points, triangles: faces, parts: [...parts, ...Array<(typeof parts)[number]>(size + 1).fill(parts[rim[0]])] };
}
