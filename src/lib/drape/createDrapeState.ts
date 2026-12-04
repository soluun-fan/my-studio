import type { DrapeMesh, DrapeState } from "@/types/drape";
import type { FabricPreset } from "@/types/fabric";
import { drapeHinges } from "./drapeHinges";

const GRAVITY = 9.81;
/** Solver stretch compliance (m/N) per unit of the preset's `stretch`: jersey ≈ 2,500 N/m, wovens ≈ 50,000 N/m. */
const STRETCH_SCALE = 2e3;
/** A seam folds about its stitch line (the allowances part), so hinges along it bend this much more easily. */
const SEAM_STIFFNESS = 0.05;
/**
 * 1×1 rib stretches far more easily than jersey and is sewn on stretched about 18% (the band is 85% of the neckline):
 * the band takes that stretch, instead of dragging the bodice up into the neck.
 */
const RIB_SOFTNESS = 40;
const RIB_MAX_STRETCH = 1.3;

/**
 * Drape state from a mesh and a fabric. Mass comes from each triangle's flat area × fabric weight × plies; edges keep
 * their flat pattern length; bending rigidity is Peirce's G = weight × bending length³ (N·m), the same number the
 * fabric presets are built on, so stiff denim and limp silk drape in proportion.
 */
export function createDrapeState(mesh: DrapeMesh, fabric: FabricPreset): DrapeState {
  const { triangles, corners, layers } = mesh;
  const count = mesh.positions.length / 3;
  const mass = new Float64Array(count);
  const edges = new Map<string, [number, number, number]>();
  for (let t = 0; t < triangles.length / 3; t++) {
    const x = (k: number) => corners[t * 6 + k * 2], y = (k: number) => corners[t * 6 + k * 2 + 1];
    const area = Math.abs((x(1) - x(0)) * (y(2) - y(0)) - (y(1) - y(0)) * (x(2) - x(0))) / 2;
    for (let k = 0; k < 3; k++) {
      const a = triangles[t * 3 + k], b = triangles[t * 3 + ((k + 1) % 3)];
      mass[a] += (area * (fabric.gsm / 1000) * layers[a]) / 3;
      const key = a < b ? `${a},${b}` : `${b},${a}`;
      if (!edges.has(key)) edges.set(key, [a, b, Math.hypot(x((k + 1) % 3) - x(k), y((k + 1) % 3) - y(k))]);
    }
  }
  // Each edge's first end is its higher one in the arrangement: the strain limit holds the cloth from above.
  const list = [...edges.values()].map(([a, b, rest]): [number, number, number] =>
    (mesh.positions[a * 3 + 1] >= mesh.positions[b * 3 + 1] ? [a, b, rest] : [b, a, rest]));
  const weight = (fabric.gsm / 1000) * GRAVITY;
  const rigidity = weight * (fabric.bendingLengthCm / 100) ** 3;
  const plies = (a: number, b: number) => (layers[a] + layers[b]) / 2;
  const isRib = (a: number, b: number) => mesh.isRib[a] === 1 && mesh.isRib[b] === 1;
  const top = list.map(([a]) => mesh.positions[a * 3 + 1]);
  return {
    positions: mesh.positions.slice(),
    previous: mesh.positions.slice(),
    inverseMass: mass.map((m) => (m > 0 ? 1 / m : 0)),
    isBodice: mesh.isBodice,
    edgeA: Uint32Array.from(list, (e) => e[0]),
    edgeB: Uint32Array.from(list, (e) => e[1]),
    edgeRest: Float64Array.from(list, (e) => e[2]),
    edgeStart: Float64Array.from(list, ([a, b]) => Math.hypot(
      mesh.positions[a * 3] - mesh.positions[b * 3], mesh.positions[a * 3 + 1] - mesh.positions[b * 3 + 1], mesh.positions[a * 3 + 2] - mesh.positions[b * 3 + 2])),
    edgeCompliance: Float64Array.from(list, ([a, b]) => (fabric.stretch * STRETCH_SCALE * (isRib(a, b) ? RIB_SOFTNESS : 1)) / plies(a, b)),
    edgeLimit: Float64Array.from(list, ([a, b]) => (isRib(a, b) ? RIB_MAX_STRETCH : fabric.maxStretch)),
    // Two loose plies bend about four times as stiffly as one; seams fold freely.
    limitOrder: Uint32Array.from(list.keys()).sort((e, f) => top[f] - top[e]),
    hinges: drapeHinges(mesh, (a, b) => rigidity * plies(a, b) ** 2 * (mesh.isSeam[a] && mesh.isSeam[b] ? SEAM_STIFFNESS : 1)),
    fabric,
    elapsed: 0,
  };
}
