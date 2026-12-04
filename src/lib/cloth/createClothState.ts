import type { Vector3 } from "three";
import type { ClothConstraint, ClothPatch, ClothState } from "@/types/cloth";
import type { FabricPreset } from "@/types/fabric";
import { FABRIC_PRESETS } from "./fabricPresets";

/**
 * A lightweight jersey preview, using the assembled surface as its rest metric.
 * Stretch/shear and compliant two-edge bending follow XPBD (Macklin et al., 2016):
 * https://matthias-research.github.io/pages/publications/XPBD.pdf
 * Particle mass scales with the fabric's weight (g/m², relative to 160 g/m² jersey) and bending compliance comes
 * from its weight and cantilever bending length (see fabricPresets); stretch and shear remain visual tuning values.
 */
export function createClothState(points: Vector3[], patches: ClothPatch[], fabric: FabricPreset = FABRIC_PRESETS.jersey): ClothState {
  const rest = new Float64Array(points.flatMap((point) => point.toArray()));
  const inverseMass = new Float64Array(points.length).fill(160 / fabric.gsm);
  const constraints: ClothConstraint[] = [];
  const add = (a: number, b: number, compliance: number, unilateral = false, length?: number) => {
    const distance = length ?? points[a].distanceTo(points[b]);
    if (distance > 1e-7) constraints.push({ a, b, rest: distance, compliance, lambda: 0, unilateral });
  };
  for (const patch of patches) {
    const { start, rows, columns } = patch;
    const at = (row: number, column: number) => start + row * columns + (column % columns);
    for (let column = 0; column < columns; column++) inverseMass[at(0, column)] = 0;
    for (let row = 0; row <= rows; row++) {
      for (let column = 0; column < columns; column++) {
        const a = at(row, column);
        add(a, at(row, column + 1), fabric.stretch);
        add(a, at(row, column + 2), fabric.bend);
        if (row < rows) {
          add(a, at(row + 1, column), fabric.stretch * 0.4);
          add(a, at(row + 1, column + 1), fabric.shear);
          add(at(row, column + 1), at(row + 1, column), fabric.shear);
        }
        if (row + 2 <= rows) add(a, at(row + 2, column), fabric.bend);
        // Long-range strain limits stop a low-iteration solve from stretching under its own weight.
        if (row > 1) {
          let length = 0;
          for (let r = 1; r <= row; r++) length += points[at(r, column)].distanceTo(points[at(r - 1, column)]);
          add(at(0, column), a, 0, true, length * fabric.maxStretch);
        }
      }
    }
  }
  return { positions: rest.slice(), previous: rest.slice(), rest, inverseMass, constraints, fabric, attachments: [] };
}
