import type { DrapeMesh, DrapeState, SeamThreads } from "@/types/drape";
import type { FabricPreset } from "@/types/fabric";
import { drapeHinges } from "./drapeHinges";
import { drapeTethers } from "./drapeTethers";
import { elasticGrip } from "./elasticGrip";
import { grainConstraints } from "./grainConstraints";
import { meshEdges } from "./meshEdges";
import { meshRings } from "./meshRings";
import { stayLengths } from "./stayLengths";
import { STRENGTHEN_BEND_FACTOR } from "@/lib/constants";

const GRAVITY = 9.81;
/** Cloth keeps this far off other cloth (about two fabric thicknesses) and never meets cloth within two edges of it. */
const CONTACT_DISTANCE = 0.004;
const CONTACT_RINGS = 2;
const CONTACT_CELL = 0.02;
const HASH_SIZE = 1 << 15;

/**
 * Drape state from a mesh and a fabric. Mass comes from each triangle's flat area × fabric weight × plies; each
 * triangle keeps its flat shape through weft, warp and shear constraints; bending rigidity is Peirce's
 * G = weight × bending length³ (N·m), so stiff denim and limp silk drape in proportion. Extra plies (hems, the folded
 * band, seam allowances) are heavier and bend stiffer (two loose plies ≈ 4×), which is what makes seams and hems read.
 */
export function createDrapeState(mesh: DrapeMesh, fabric: FabricPreset, threads?: SeamThreads): DrapeState {
  const { triangles, corners, layers } = mesh;
  const count = mesh.positions.length / 3;
  const mass = new Float64Array(count);
  for (let t = 0; t < triangles.length / 3; t++) {
    const x = (k: number) => corners[t * 6 + k * 2], y = (k: number) => corners[t * 6 + k * 2 + 1];
    const area = Math.abs((x(1) - x(0)) * (y(2) - y(0)) - (y(1) - y(0)) * (x(2) - x(0))) / 2;
    for (let k = 0; k < 3; k++) {
      const particle = triangles[t * 3 + k];
      mass[particle] += (area * (fabric.gsm / 1000) * layers[particle]) / 3;
    }
  }
  const rigidity = (fabric.gsm / 1000) * GRAVITY * (fabric.bendingLengthCm / 100) ** 3;
  const plies = (a: number, b: number) => (layers[a] + layers[b]) / 2;
  const inverseMass = mass.map((m) => (m > 0 ? 1 / m : 0));
  const rings = meshRings(triangles, count, CONTACT_RINGS, threads ?? mesh.stitches);
  const contact = {
    ringStart: rings.start, ringList: rings.list, ringNearest: rings.nearest, distance: CONTACT_DISTANCE, cellSize: CONTACT_CELL,
    cellStart: new Uint32Array(HASH_SIZE + 1), entries: new Uint32Array(triangles.length * 4),
    boxes: new Int32Array(triangles.length * 2), mark: new Int32Array(count).fill(-1),
    edges: meshEdges(triangles), tangled: new Uint8Array(count), isTangled: true, planes: new Float64Array((triangles.length / 3) * 4),
  };
  const grain = grainConstraints(mesh, fabric);
  return {
    positions: mesh.positions.slice(),
    previous: mesh.positions.slice(),
    moved: new Float64Array(count * 3),
    inverseMass,
    isBodice: mesh.isBodice,
    grain,
    grip: elasticGrip(mesh, grain, inverseMass),
    tethers: drapeTethers(mesh),
    hinges: drapeHinges(mesh, (a, b) => rigidity * plies(a, b) ** 2 * (mesh.isStrengthened?.[a] && mesh.isStrengthened[b] ? STRENGTHEN_BEND_FACTOR : 1)),
    contact,
    fabric,
    threads: null,
    stitches: mesh.stitches ? { ...mesh.stitches, start: new Float64Array(mesh.stitches.a.length), reach: new Float64Array(mesh.stitches.a.length), seconds: 1 } : undefined,
    stays: stayLengths(mesh),
    weight: 1,
    elapsed: 0,
  };
}
