import { BufferAttribute } from "three";
import type { BufferGeometry } from "three";

/** How strongly a fold valley darkens (per unit of how far its neighbours rise above it), and the darkest it gets. */
const STRENGTH = 1.6;
const DARKEST = 0.6;

/**
 * Darkens the cloth in its fold valleys: less of the sky and the room reaches into a crease, the cue that tells real
 * fabric from a smooth plastic shell. Each point is shaded by how far its mesh neighbours rise above its tangent plane
 * on the outside (concave: dark; flat or a ridge: untouched), smoothed once over the neighbours. Written to the
 * `color` attribute, which the material multiplies in (`vertexColors`). Call after the normals are up to date.
 */
export function foldShade(geometry: BufferGeometry) {
  const position = geometry.getAttribute("position");
  const normal = geometry.getAttribute("normal");
  const index = geometry.getIndex();
  if (!index) return;
  const count = position.count;
  const rise = new Float32Array(count);
  const links = new Float32Array(count);
  const add = (a: number, b: number) => {
    const dx = position.getX(b) - position.getX(a), dy = position.getY(b) - position.getY(a), dz = position.getZ(b) - position.getZ(a);
    const length = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
    rise[a] += (dx * normal.getX(a) + dy * normal.getY(a) + dz * normal.getZ(a)) / length;
    links[a]++;
  };
  for (let k = 0; k < index.count; k += 3) {
    const [a, b, c] = [index.getX(k), index.getX(k + 1), index.getX(k + 2)];
    add(a, b); add(b, a); add(b, c); add(c, b); add(c, a); add(a, c);
  }
  const shade = Float32Array.from(rise, (value, v) => Math.max(DARKEST, 1 - STRENGTH * Math.max(0, value / (links[v] || 1))));
  const smooth = new Float32Array(count);
  const weight = new Float32Array(count);
  for (let k = 0; k < index.count; k += 3) {
    const corners = [index.getX(k), index.getX(k + 1), index.getX(k + 2)];
    for (const a of corners) for (const b of corners) { smooth[a] += shade[b]; weight[a]++; }
  }
  let colour = geometry.getAttribute("color") as BufferAttribute | undefined;
  if (!colour) {
    colour = new BufferAttribute(new Float32Array(count * 3), 3);
    geometry.setAttribute("color", colour);
  }
  for (let v = 0; v < count; v++) {
    const value = smooth[v] / (weight[v] || 1);
    colour.setXYZ(v, value, value, value);
  }
  colour.needsUpdate = true;
}
