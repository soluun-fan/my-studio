import type { SurfacePatch } from "@/types/flatten";
import type { MannequinMesh } from "@/types/mannequin";

/** The mannequin's body as a surface the 3D pen draws on and the flatten engine cuts (m; triangles as the mesh has them). */
export function surfaceOfMannequin(mesh: MannequinMesh): SurfacePatch {
  return { positions: Float64Array.from(mesh.position), triangles: Uint32Array.from(mesh.index) };
}
