import type { DrapeHinges, DrapeMesh } from "@/types/drape";
import type { FabricPreset } from "@/types/fabric";
import { fabricAt } from "./fabricAt";

/**
 * The stiffness each hinge keeps once its fold has buckled (J3): its fabric's `bucklingRatio` (across a seam between two fabrics,
 * the mean), 1 where the fabric sets none. Undefined when no fabric of the garment buckles, so the solver is unchanged.
 */
export function hingeBuckling(mesh: DrapeMesh, main: FabricPreset, { a, b }: DrapeHinges): Float32Array | undefined {
  if ([main, ...(mesh.fabrics ?? [])].every((fabric) => fabric.bucklingRatio === undefined)) return undefined;
  const own = mesh.positions.length / 3;
  const ratioAt = (v: number) => (v < own ? fabricAt(mesh, main, v).bucklingRatio ?? 1 : 1);
  return Float32Array.from(a, (from, h) => (ratioAt(from) + ratioAt(b[h])) / 2);
}
