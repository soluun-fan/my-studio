import type { DrapeMesh } from "@/types/drape";
import type { FabricPreset } from "@/types/fabric";

/** The fabric a particle is cut from: its piece's own (`mesh.cloth`), else the garment's. */
export function fabricAt(mesh: DrapeMesh, main: FabricPreset, particle: number): FabricPreset {
  return mesh.fabrics && mesh.cloth ? mesh.fabrics[mesh.cloth[particle]] : main;
}
