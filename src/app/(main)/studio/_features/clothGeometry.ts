import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute } from "three";
import type { ClothTrim } from "@/types/trim";

type Piece = { uv: number[]; index: number[]; trim: ClothTrim };

/**
 * The mesh of a piece of cloth, without its shape yet (`shapeCloth` gives it one). Along free edges it has a lip: a narrow strip
 * from the cloth's face to its inside, so an edge is as thick as cloth is. The strip's points are copies of the edge's own
 * (`userData.copies` says of which) that `ClothMaterial` sinks into the cloth, so they move with it without further work.
 */
export function clothGeometry({ uv, index, trim: { lines, freeEdges } }: Piece): BufferGeometry {
  const count = uv.length / 2;
  const copies: number[] = [], sunk: number[] = [], faces = index.slice();
  for (let e = 0; e < freeEdges.length; e += 2) {
    const [a, b] = [freeEdges[e], freeEdges[e + 1]], first = count + copies.length;
    copies.push(a, b, a, b);
    sunk.push(0, 0, 1, 1);
    faces.push(first, first + 1, first + 3, first, first + 3, first + 2);
  }
  const source = [...Array.from({ length: count }, (_, v) => v), ...copies];
  const spread = (values: number[], size: number) => source.flatMap((v) => values.slice(v * size, v * size + size));
  const geometry = new BufferGeometry();
  geometry.setAttribute("uv", new Float32BufferAttribute(spread(uv, 2), 2));
  geometry.setAttribute("trim", new Float32BufferAttribute(spread(lines, 4), 4));
  // Is this point on the lip, and how far is it sunk (0 the face, 1 the inside)?
  geometry.setAttribute("lip", new Float32BufferAttribute(source.flatMap((_, k) => (k < count ? [0, 0] : [1, sunk[k - count]])), 2));
  geometry.setIndex(new Uint32BufferAttribute(faces, 1));
  geometry.userData = { count, copies: Uint32Array.from(copies) };
  return geometry;
}
