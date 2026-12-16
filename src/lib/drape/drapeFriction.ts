import type { DrapeMesh, DrapeState } from "@/types/drape";
import type { FabricPreset } from "@/types/fabric";
import { fabricAt } from "./fabricAt";
import { FORM_FRICTION } from "./formFriction";

/**
 * Each particle's friction on the smooth form (plan J4): static and kinetic μ from the fabric it is cut from (`friction`,
 * `kineticFriction`; kinetic defaults to static, both to the solver's `FORM_FRICTION.body`). Undefined when no fabric of the garment
 * sets either, so the solver keeps its one long-standing value. `count` includes worn cloth underneath, which never moves.
 */
export function drapeFriction(mesh: DrapeMesh, main: FabricPreset, count: number): DrapeState["friction"] {
  const fabrics = [main, ...(mesh.fabrics ?? [])];
  if (fabrics.every((fabric) => fabric.friction === undefined && fabric.kineticFriction === undefined)) return undefined;
  const own = mesh.positions.length / 3;
  const friction = { static: new Float32Array(count).fill(FORM_FRICTION.body), kinetic: new Float32Array(count).fill(FORM_FRICTION.body) };
  for (let v = 0; v < own; v++) {
    const fabric = fabricAt(mesh, main, v);
    const held = fabric.friction ?? FORM_FRICTION.body;
    friction.static[v] = held;
    friction.kinetic[v] = Math.min(held, fabric.kineticFriction ?? held);
  }
  return friction;
}
