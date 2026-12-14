import { DRAPE_SUBSTEP } from "@/lib/constants";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { createDrapeState } from "@/lib/drape/createDrapeState";
import { meshPolygon } from "@/lib/drape/meshPolygon";
import { stepDrape } from "@/lib/drape/stepDrape";
import { rectangleOutline } from "./rectangleOutline";

/** Width (m) of the strip. */
const WIDTH = 0.04;

/**
 * Droop (degrees) after 3 s of a 4 cm poplin strip with bending length `bending` (m), cut `degrees` off the grain, clamped
 * level along 3 cm and overhanging `overhang` (m). Bending is the same in every direction, so the true droop does not depend
 * on the cut: only the mesh can make it. `strengthen` makes the strip bend that many times stiffer (a strengthened piece).
 */
export function droopAt(degrees: number, spacing: number, passes: number, bending: number, overhang: number, strengthen = 1) {
  const fabric = { ...FABRIC_PRESETS.poplin, bendingLengthCm: bending * 100 };
  const turn = (degrees * Math.PI) / 180, cos = Math.cos(turn), sin = Math.sin(turn);
  const outline = rectangleOutline(-0.03, -WIDTH / 2, overhang + 0.03, WIDTH, spacing)
    .map(({ x, y }) => ({ x: x * cos - y * sin, y: x * sin + y * cos }));
  // The clamp's edge is a line of the mesh, as it is a straight line in the rig, so the overhang is exact on any mesh.
  const across = Math.max(2, Math.round(WIDTH / spacing) + 1), inset = 0.3 * spacing;
  const clampLine = Array.from({ length: across }, (_, k) => -WIDTH / 2 + inset + ((WIDTH - 2 * inset) * k) / (across - 1))
    .map((y) => ({ x: -y * sin, y: y * cos }));
  const internal = { points: clampLine, segments: clampLine.slice(1).map((_, k): [number, number] => [outline.length + k, outline.length + k + 1]) };
  const { points, triangles } = meshPolygon(outline, spacing, internal);
  const along = points.map(({ x, y }) => x * cos + y * sin);
  const count = points.length, flags = () => new Uint8Array(count);
  const positions = new Float64Array(count * 3);
  // Laid out in 3D along x whatever the cut, so the strip hangs the same way.
  points.forEach(({ x, y }, i) => positions.set([along[i], 1, -x * sin + y * cos], i * 3));
  const corners = new Float64Array(triangles.length * 2);
  triangles.forEach((id, k) => corners.set([points[id].x, points[id].y], k * 2));
  const mesh = { positions, triangles: Uint32Array.from(triangles), corners, layers: new Float64Array(count).fill(1), isBodice: flags(), isSeam: flags(), isRib: flags(), stiffen: strengthen === 1 ? undefined : new Float64Array(count).fill(strengthen) };
  const state = createDrapeState(mesh, fabric);
  state.elapsed = 1;
  state.bendPasses = passes;
  along.forEach((value, i) => { if (value < 1e-6) state.inverseMass[i] = 0; });
  const nothing = { field: null, limbs: [], holdsSleeves: false };
  for (let s = 0; s < Math.round(3 / DRAPE_SUBSTEP); s++) stepDrape(state, nothing, DRAPE_SUBSTEP);
  const tip = along.flatMap((value, i) => (value > overhang - 1e-6 ? [i] : []));
  const mean = (axis: number) => tip.reduce((sum, i) => sum + state.positions[i * 3 + axis], 0) / tip.length;
  return (Math.atan2(1 - mean(1), mean(0)) * 180) / Math.PI;
}

