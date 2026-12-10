import { BufferGeometry, Float32BufferAttribute, Vector3 } from "three";
import type { DrawnSurface } from "@/types/mannequin";
import { subdivide } from "./subdivide";
import { surfaceNormals } from "./surfaceNormals";

/** A drawn surface as a three.js mesh, its facets smoothed out `rounds` times (each makes four triangles of one). Triangles with all corners `isCovered` are left out. */
export function drawnGeometry({ position, index, shown }: DrawnSurface, rounds: number, isCovered?: (at: Vector3) => boolean): BufferGeometry {
  let surface = { position, index };
  for (let round = 0; round < rounds; round++) surface = subdivide(surface);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(surface.position, 3));
  geometry.setAttribute("normal", new Float32BufferAttribute(surfaceNormals([surface])[0], 3));
  // Triangles are split in place, so the ones to show still come first.
  const drawn = surface.index.slice(0, shown * 4 ** rounds);
  if (!isCovered) { geometry.setIndex(drawn); return geometry; }
  const covered = Array.from({ length: surface.position.length / 3 }, (_, v) => isCovered(new Vector3().fromArray(surface.position, v * 3)));
  geometry.setIndex(drawn.filter((_, i) => { const first = i - (i % 3); return !(covered[drawn[first]] && covered[drawn[first + 1]] && covered[drawn[first + 2]]); }));
  return geometry;
}
