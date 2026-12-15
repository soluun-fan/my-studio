import type { DrapedGarment, DrapedPart } from "@/types/drape";

const number = (value: number) => (Math.abs(value) < 5e-7 ? "0" : value.toFixed(6));

/** Each point's normal: the area-weighted sum of its triangles' normals, unit length. */
function normalsOf({ position, index }: DrapedPart): number[] {
  const normals = new Array<number>(position.length).fill(0);
  for (let t = 0; t < index.length; t += 3) {
    const [a, b, c] = [index[t] * 3, index[t + 1] * 3, index[t + 2] * 3];
    const u = [0, 1, 2].map((k) => position[b + k] - position[a + k]), v = [0, 1, 2].map((k) => position[c + k] - position[a + k]);
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    for (const corner of [a, b, c]) for (let k = 0; k < 3; k++) normals[corner + k] += n[k];
  }
  for (let p = 0; p < normals.length; p += 3) {
    const length = Math.hypot(normals[p], normals[p + 1], normals[p + 2]) || 1;
    for (let k = 0; k < 3; k++) normals[p + k] /= length;
  }
  return normals;
}

/**
 * The draped garment as a Wavefront OBJ file (plan I3) for other 3D programs: one object per piece (`o`, named by its key,
 * an under-garment's pieces prefixed `under-`), metres with y up as it hangs on the avatar, with smooth normals and its
 * pattern coordinates as uv (metres of fabric, so a 1 m tile repeats once a metre). Each piece uses a material named after
 * its pattern piece; `mtl` names the material library to refer to (`garmentMtl` writes one).
 */
export function garmentObj({ parts, under = [] }: DrapedGarment, mtl?: string): string {
  const lines = ["# Uran draped garment, metres, y up", ...(mtl ? [`mtllib ${mtl}`] : [])];
  let base = 1;
  const pieces = [...parts.map((part) => ({ part, name: part.key })), ...under.map((part) => ({ part, name: `under-${part.key}` }))];
  for (const { part, name } of pieces) {
    const count = part.position.length / 3;
    const normals = normalsOf(part);
    lines.push(`o ${name.replace(/\s+/g, "_")}`, `usemtl ${String(part.pieceId).replace(/\s+/g, "_")}`);
    for (let p = 0; p < count; p++) lines.push(`v ${number(part.position[p * 3])} ${number(part.position[p * 3 + 1])} ${number(part.position[p * 3 + 2])}`);
    for (let p = 0; p < count; p++) lines.push(`vt ${number(part.uv[p * 2])} ${number(part.uv[p * 2 + 1])}`);
    for (let p = 0; p < count; p++) lines.push(`vn ${number(normals[p * 3])} ${number(normals[p * 3 + 1])} ${number(normals[p * 3 + 2])}`);
    for (let t = 0; t < part.index.length; t += 3) {
      const corner = (k: number) => { const at = part.index[t + k] + base; return `${at}/${at}/${at}`; };
      lines.push(`f ${corner(0)} ${corner(1)} ${corner(2)}`);
    }
    base += count;
  }
  return `${lines.join("\n")}\n`;
}
