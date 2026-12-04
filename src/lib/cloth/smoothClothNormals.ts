import type { BufferGeometry } from "three";

/** Average normals across UV splits (centre folds and sleeve joins) without welding the pattern UVs. */
export function smoothClothNormals(geometry: BufferGeometry) {
  let groups = geometry.userData.normalGroups as number[][] | undefined;
  if (!groups) {
    const positions = geometry.userData.sewnPositions as Float32Array;
    const vertices = new Map<string, number[]>();
    for (let i = 0; i < positions.length; i += 3) {
      const key = `${Math.round(positions[i] * 1e6)},${Math.round(positions[i + 1] * 1e6)},${Math.round(positions[i + 2] * 1e6)}`;
      const group = vertices.get(key);
      if (group) group.push(i / 3);
      else vertices.set(key, [i / 3]);
    }
    groups = [...vertices.values()].filter(group => group.length > 1);
    geometry.userData.normalGroups = groups;
  }
  const normal = geometry.getAttribute("normal");
  for (const group of groups) {
    let x = 0, y = 0, z = 0;
    for (const vertex of group) { x += normal.getX(vertex); y += normal.getY(vertex); z += normal.getZ(vertex); }
    const length = Math.hypot(x, y, z) || 1;
    for (const vertex of group) normal.setXYZ(vertex, x / length, y / length, z / length);
  }
  normal.needsUpdate = true;
}
