import { BufferAttribute } from "three";
import type { BufferGeometry } from "three";
import type { DrapedPart } from "@/types/drape";
import { clothGeometry } from "./clothGeometry";
import { spreadToLip } from "./spreadToLip";
import { surfaceNormals } from "./surfaceNormals";

/**
 * Render mesh of a draped piece: the cloth at rest; morph target 0 is the piece laid flat. It carries no shading of its own:
 * shadows come only from the lights, so a piece laid flat is clean cloth. `normals` are its own unless it is drawn as part of a garment.
 */
export function drapedPartGeometry(part: DrapedPart, normals = surfaceNormals([part])[0]): BufferGeometry {
  const { position, flat, index } = part;
  const geometry = clothGeometry(part);
  const spread = (values: ArrayLike<number>) => new BufferAttribute(spreadToLip(geometry, values), 3);
  geometry.setAttribute("position", spread(position));
  geometry.setAttribute("normal", spread(normals));
  geometry.morphAttributes.position = [spread(flat)];
  geometry.morphAttributes.normal = [spread(surfaceNormals([{ position: flat, index }])[0])];
  geometry.computeBoundingSphere();
  return geometry;
}
