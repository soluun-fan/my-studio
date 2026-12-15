import type { DrapeMesh, DrapeState, SeamThreads } from "@/types/drape";
import type { FabricPreset } from "@/types/fabric";
import { drapeHinges } from "./drapeHinges";
import { drapeTethers } from "./drapeTethers";
import { elasticGrip } from "./elasticGrip";
import { fabricAt } from "./fabricAt";
import { grainConstraints } from "./grainConstraints";
import { meshEdges } from "./meshEdges";
import { meshRings } from "./meshRings";
import { nearLists } from "./nearLists";
import { stayLengths } from "./stayLengths";

const GRAVITY = 9.81;
/** Cloth keeps this far off other cloth (about two fabric thicknesses) and never meets cloth within two edges of it. */
const CONTACT_DISTANCE = 0.004;
const CONTACT_REACH = 0.012;
const CONTACT_CELL = 0.02;
const HASH_SIZE = 1 << 15;

/**
 * Edges a particle's untouchable neighbourhood spans: enough to cover the contact reach along the cloth (at least one, two while
 * threads pull pieces together). Cloth that near along its own surface could only meet it by folding tighter than its bending allows,
 * and on finer cloth one ring no longer covers the reach, so every substep checked thousands of pairs that can never touch.
 */
function ringDepth(corners: Float64Array, isSewing: boolean) {
  const lengths: number[] = [];
  for (let t = 0; t < corners.length; t += 6) lengths.push(Math.hypot(corners[t + 2] - corners[t], corners[t + 3] - corners[t + 1]));
  lengths.sort((a, b) => a - b);
  return Math.max(isSewing ? 2 : 1, Math.ceil(CONTACT_REACH / (lengths[lengths.length >> 1] || CONTACT_REACH)));
}

/**
 * Drape state from a mesh and a fabric. Mass comes from each triangle's flat area × fabric weight × plies; each
 * triangle keeps its flat shape through weft, warp and shear constraints; bending rigidity is Peirce's
 * G = weight × bending length³ (N·m), so stiff denim and limp silk drape in proportion. Extra plies (hems, the folded
 * band, seam allowances) are heavier and bend stiffer (two loose plies ≈ 4×), which is what makes seams and hems read.
 */
export function createDrapeState(mesh: DrapeMesh, fabric: FabricPreset, threads?: SeamThreads): DrapeState {
  const { triangles, corners, layers, worn } = mesh;
  const own = mesh.positions.length / 3, count = own + (worn ? worn.positions.length / 3 : 0);
  // Garments worn underneath come after this one's particles: they have no mass to move and no cloth constraints, only contact.
  const positions = worn ? Float64Array.from([...mesh.positions, ...worn.positions]) : mesh.positions;
  const touchable = worn ? Uint32Array.from([...triangles, ...worn.triangles.map((id) => id + own)]) : triangles;
  const mass = new Float64Array(count);
  for (let t = 0; t < triangles.length / 3; t++) {
    const x = (k: number) => corners[t * 6 + k * 2], y = (k: number) => corners[t * 6 + k * 2 + 1];
    const area = Math.abs((x(1) - x(0)) * (y(2) - y(0)) - (y(1) - y(0)) * (x(2) - x(0))) / 2;
    for (let k = 0; k < 3; k++) {
      const particle = triangles[t * 3 + k];
      mass[particle] += (area * (fabricAt(mesh, fabric, particle).gsm / 1000) * layers[particle]) / 3;
    }
  }
  const rigidityOf = ({ gsm, bendingLengthCm }: FabricPreset) => (gsm / 1000) * GRAVITY * (bendingLengthCm / 100) ** 3;
  // Pieces of other fabrics bend as their own; across a seam between two, halfway.
  const rigidity = (a: number, b: number) => (rigidityOf(fabricAt(mesh, fabric, a)) + rigidityOf(fabricAt(mesh, fabric, b))) / 2;
  const plies = (a: number, b: number) => (layers[a] + layers[b]) / 2;
  const inverseMass = mass.map((m) => (m > 0 ? 1 / m : 0));
  const rings = meshRings(touchable, count, ringDepth(corners, Boolean(threads ?? mesh.stitches)), threads ?? mesh.stitches);
  const edges = meshEdges(touchable);
  // Layers (D3): worn cloth underneath is layer 0 with no extra thickness; in an outfit (D12) this garment lies one layer over it.
  // Thicker pieces look farther round them.
  const over = worn?.isBelow ? 1 : 0;
  const clothLayers = (mesh.contactLayers || over) ? {
    layer: Int8Array.from({ length: count }, (_, v) => (v < own ? (mesh.contactLayers?.layer[v] ?? 0) + over : 0)),
    extra: Float64Array.from({ length: count }, (_, v) => mesh.contactLayers?.extra[v] ?? 0),
  } : undefined;
  const reach = CONTACT_REACH + 2 * (clothLayers ? clothLayers.extra.reduce((most, value) => Math.max(most, value), 0) : 0);
  const contact = {
    triangles: touchable, own, ringStart: rings.start, ringList: rings.list, ringNearest: rings.nearest, distance: CONTACT_DISTANCE, reach, cellSize: CONTACT_CELL, ...(clothLayers ? { layers: clothLayers } : {}),
    cellStart: new Uint32Array(HASH_SIZE + 1), entries: new Uint32Array(touchable.length * 4),
    boxes: new Int32Array(touchable.length * 2), mark: new Int32Array(count).fill(-1),
    near: nearLists(count, edges.a.length, touchable.length / 3),
    edges, tangled: new Uint8Array(count), touched: new Uint8Array(count), isTangled: true, isFirm: false, planes: new Float64Array((touchable.length / 3) * 4),
  };
  const grain = grainConstraints(mesh, fabric);
  return {
    positions: positions.slice(),
    previous: positions.slice(),
    moved: new Float64Array(count * 3),
    inverseMass,
    isBodice: worn ? Uint8Array.from({ length: count }, (_, v) => mesh.isBodice[v] ?? 0) : mesh.isBodice,
    grain,
    grip: elasticGrip(mesh, grain, inverseMass),
    tethers: drapeTethers(mesh, fabric),
    chatter: { last: positions.slice(), drift: new Float64Array(count * 3), pace: new Float64Array(count) },
    hinges: drapeHinges(mesh, (a, b) => rigidity(a, b) * plies(a, b) ** 2 * (mesh.stiffen ? (mesh.stiffen[a] + mesh.stiffen[b]) / 2 : 1)),
    contact,
    fabric,
    threads: null,
    stitches: mesh.stitches ? { ...mesh.stitches, start: new Float64Array(mesh.stitches.a.length), reach: new Float64Array(mesh.stitches.a.length), seconds: 1 } : undefined,
    stays: stayLengths(mesh),
    weight: 1,
    elapsed: 0,
  };
}
