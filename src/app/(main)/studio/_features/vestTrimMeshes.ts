import { BufferGeometry, Float32BufferAttribute, Mesh, type Object3D } from "three";
import { VEST_TRIM_GROUPS } from "@/lib/garment/vestTrimGroups";

type TrimGroup = { name: string; button: number; meshes: Mesh[] };

/** The triangles of `mesh` whose middle lies between two heights, moved so `anchor` is at the origin. */
function slice(mesh: Mesh, lowest: number, highest: number, anchor: readonly number[]): Mesh | null {
  const source = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
  const position = source.getAttribute("position"), normal = source.getAttribute("normal");
  const kept: number[] = [], normals: number[] = [];
  for (let t = 0; t < position.count; t += 3) {
    const middle = (position.getY(t) + position.getY(t + 1) + position.getY(t + 2)) / 3;
    if (middle < lowest || middle >= highest) continue;
    for (let k = t; k < t + 3; k++) {
      kept.push(position.getX(k) - anchor[0], position.getY(k) - anchor[1], position.getZ(k) - anchor[2]);
      if (normal) normals.push(normal.getX(k), normal.getY(k), normal.getZ(k));
    }
  }
  if (!kept.length) return null;
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(kept, 3));
  if (normals.length) geometry.setAttribute("normal", new Float32BufferAttribute(normals, 3));
  else geometry.computeVertexNormals();
  const piece = new Mesh(geometry, mesh.material);
  piece.castShadow = true;
  return piece;
}

/** The owner's model's black cord and gold pieces (D-99), cut into its three fastenings, each centred on where it is fastened. */
export function vestTrimMeshes(scene: Object3D): TrimGroup[] {
  const sources = ["cord", "gold"].map((name) => scene.getObjectByName(name)).filter((found): found is Mesh => found instanceof Mesh);
  return VEST_TRIM_GROUPS.map(({ name, lowest, highest, anchor, button }) => ({
    name, button,
    meshes: sources.map((mesh) => slice(mesh, lowest, highest, anchor)).filter((piece): piece is Mesh => piece !== null),
  }));
}
