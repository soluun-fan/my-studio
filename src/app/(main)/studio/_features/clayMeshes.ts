import { type BufferAttribute, Matrix4, type Mesh, type Object3D, Vector3 } from "three";
import type { ClayCloth } from "@/types/shaping";

/** The garment's cloth meshes under `root`, read when a clay drag starts: to preview the drag on and to put back as they were. */
export type ClayMeshes = {
  cloth: ClayCloth[];
  /** The garment's highest and lowest point (m), its sleeves left out. */
  top: number; bottom: number;
  /** The garment's upright middle (x, z): the mean of its points, its sleeves left out. */
  middle: [number, number];
  /** Draws the cloth at these points (m, in the room, one array per mesh as `cloth`). */
  show: (points: Float32Array[]) => void;
  /** Puts every mesh back as it was when pressed. */
  restore: () => void;
};

const SLEEVES = new Set(["sleeve", "cuff", "deelSleeve"]);

/**
 * The cloth meshes under `root` (those `GarmentPartMesh` marks with their `pieceId`), their points copied into the room. Null when
 * there are none. The preview writes into the meshes' own points, so the garment itself moves under the finger.
 */
export function clayMeshes(root: Object3D): ClayMeshes | null {
  const meshes: { mesh: Mesh; pieceId: string; kept: Float32Array; inverse: Matrix4 }[] = [];
  root.updateWorldMatrix(true, true);
  root.traverse((object) => {
    const mesh = object as Mesh, pieceId = mesh.userData?.pieceId;
    if (!mesh.isMesh || typeof pieceId !== "string" || !mesh.visible) return;
    const kept = Float32Array.from((mesh.geometry.getAttribute("position") as BufferAttribute).array);
    meshes.push({ mesh, pieceId, kept, inverse: mesh.matrixWorld.clone().invert() });
  });
  if (meshes.length === 0) return null;
  const point = new Vector3();
  let top = -Infinity, bottom = Infinity, sumX = 0, sumZ = 0, count = 0;
  const cloth = meshes.map(({ mesh, pieceId, kept }): ClayCloth => {
    const from = new Float32Array(kept.length);
    for (let i = 0; i < kept.length; i += 3) {
      point.set(kept[i], kept[i + 1], kept[i + 2]).applyMatrix4(mesh.matrixWorld);
      from[i] = point.x; from[i + 1] = point.y; from[i + 2] = point.z;
      if (!SLEEVES.has(pieceId)) { top = Math.max(top, point.y); bottom = Math.min(bottom, point.y); sumX += point.x; sumZ += point.z; count++; }
    }
    return { pieceId, from };
  });
  const write = (index: number, values: ArrayLike<number>, isRoom: boolean) => {
    const { mesh, inverse } = meshes[index], position = mesh.geometry.getAttribute("position") as BufferAttribute;
    const target = position.array as Float32Array;
    for (let i = 0; i < values.length; i += 3) {
      if (isRoom) point.set(values[i], values[i + 1], values[i + 2]).applyMatrix4(inverse);
      else point.set(values[i], values[i + 1], values[i + 2]);
      target[i] = point.x; target[i + 1] = point.y; target[i + 2] = point.z;
    }
    position.needsUpdate = true;
    mesh.geometry.computeBoundingSphere();
  };
  return {
    cloth, top, bottom, middle: count ? [sumX / count, sumZ / count] : [0, 0],
    show: (points) => points.forEach((values, index) => write(index, values, true)),
    restore: () => meshes.forEach(({ kept }, index) => write(index, kept, false)),
  };
}
