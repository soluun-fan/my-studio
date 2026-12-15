import { DRAPE_SUBSTEP } from "@/lib/constants";
import { createDrapeState } from "@/lib/drape/createDrapeState";
import { meshPolygon } from "@/lib/drape/meshPolygon";
import { stepDrape } from "@/lib/drape/stepDrape";
import type { FabricPreset } from "@/types/fabric";

/** BS 5058 / ISO 9073-9 Cusick drape test: a 30 cm disc of cloth clamped between two 18 cm discs, left to hang for its shadow. */
const SPECIMEN = 0.15, SUPPORT = 0.09;
/** Shadow raster cell (m). */
const CELL = 0.002;
const nothing = { field: null, limbs: [], holdsSleeves: false };

/**
 * The drape coefficient of a fabric (0 hangs straight down, 1 stays flat): the share of the ring outside the support that the
 * hanging cloth's shadow still covers, after `seconds` of hanging at particle spacing `spacing` (m).
 */
export function cusickDrape(fabric: FabricPreset, seconds = 3, spacing = 0.015): number {
  const sides = Math.round((2 * Math.PI * SPECIMEN) / spacing);
  const outline = Array.from({ length: sides }, (_, k) => ({ x: SPECIMEN * Math.cos((2 * Math.PI * k) / sides), y: SPECIMEN * Math.sin((2 * Math.PI * k) / sides) }));
  const { points, triangles } = meshPolygon(outline, spacing);
  const count = points.length, positions = new Float64Array(count * 3);
  // Flat, with a whisker of waviness so the folds can choose where to form, as a real specimen does.
  points.forEach(({ x, y }, i) => positions.set([x, 1 + 1e-4 * Math.sin(7 * Math.atan2(y, x)), y], i * 3));
  const corners = new Float64Array(triangles.length * 2);
  triangles.forEach((id, k) => corners.set([points[id].x, points[id].y], k * 2));
  const flags = () => new Uint8Array(count);
  const mesh = { positions, triangles: Uint32Array.from(triangles), corners, layers: new Float64Array(count).fill(1), isBodice: flags(), isSeam: flags(), isRib: flags() };
  const state = createDrapeState(mesh, fabric);
  state.elapsed = 1;
  points.forEach(({ x, y }, i) => { if (Math.hypot(x, y) <= SUPPORT + 1e-9) state.inverseMass[i] = 0; });
  for (let step = 0; step < Math.round(seconds / DRAPE_SUBSTEP); step++) stepDrape(state, nothing, DRAPE_SUBSTEP);

  const size = Math.ceil((2 * SPECIMEN) / CELL), covered = new Uint8Array(size * size);
  const cellOf = (value: number) => (value + SPECIMEN) / CELL;
  for (let t = 0; t < triangles.length; t += 3) {
    const [a, b, c] = [triangles[t], triangles[t + 1], triangles[t + 2]].map((id) => [cellOf(state.positions[id * 3]), cellOf(state.positions[id * 3 + 2])]);
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
    if (Math.abs(area) < 1e-12) continue;
    for (let row = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))); row <= Math.min(size - 1, Math.ceil(Math.max(a[1], b[1], c[1]))); row++) {
      for (let col = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))); col <= Math.min(size - 1, Math.ceil(Math.max(a[0], b[0], c[0]))); col++) {
        const [px, py] = [col + 0.5, row + 0.5];
        const u = ((b[0] - px) * (c[1] - py) - (c[0] - px) * (b[1] - py)) / area, v = ((c[0] - px) * (a[1] - py) - (a[0] - px) * (c[1] - py)) / area;
        if (u >= 0 && v >= 0 && u + v <= 1) covered[row * size + col] = 1;
      }
    }
  }
  let ring = 0;
  covered.forEach((isCovered, cell) => {
    const x = (cell % size + 0.5) * CELL - SPECIMEN, y = (Math.floor(cell / size) + 0.5) * CELL - SPECIMEN, r = Math.hypot(x, y);
    if (isCovered && r > SUPPORT && r <= SPECIMEN) ring++;
  });
  return (ring * CELL * CELL) / (Math.PI * (SPECIMEN ** 2 - SUPPORT ** 2));
}
