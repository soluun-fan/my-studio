import { Vector3 } from "three";
import { createClothState } from "@/lib/cloth/createClothState";
import { gridBinding } from "@/lib/cloth/gridBinding";
import { nearestBinding } from "@/lib/cloth/nearestBinding";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import type { FabricId } from "@/types/fabric";
import type { ClothBinding, ClothLimb, ClothPatch, ClothSurface } from "@/types/cloth";
import type { ArmRig, TorsoProfile } from "@/types/garment3d";
import type { GarmentPart } from "./useGarmentGeometry";
import { torsoPoint } from "./torsoPoint";
import { ellipseDepth } from "./ellipseDepth";
import { torsoEllipseAt } from "./torsoEllipseAt";
import { torsoRowYs } from "./torsoRowYs";
import { armSegments } from "./armSegments";
import { pinNeckline } from "./pinNeckline";
import { tileNoise } from "./tileNoise";

const BODY_ROWS = 48;
const BODY_COLUMNS = 72;
/** Sleeve cage: divides the 48 × 64 sleeve mesh exactly, so every cage point is a mesh point. */
const SLEEVE_ROWS = 24;
const SLEEVE_COLUMNS = 32;

/** The mannequin arms as tapered capsules matching the drawn limbs. */
const limbsOf = (arms: ArmRig[], besideBodyY: number): ClothLimb[] => arms.flatMap(armSegments).map(({ from, to, startRadius, endRadius }) => (
  { ax: from.x, ay: from.y, az: from.z, bx: to.x, by: to.y, bz: to.z, ra: startRadius, rb: endRadius, besideBodyY }));

/**
 * Simulation cages transfer displacement to the detailed meshes without altering their flat patterns. The body cage
 * runs from the neckline (held, like the neckband holds a real tee) over the shoulders to the hem, rows spaced along
 * the surface, so the garment hangs from the whole shoulder line and slides nowhere it would not in life.
 */
export function createGarmentCloth(parts: GarmentPart[], profile: TorsoProfile, material: FabricId = "jersey", arms: ArmRig[] = [], body?: TorsoProfile) {
  const points: Vector3[] = [];
  const patches: ClothPatch[] = [];
  const surfaces: ClothSurface[] = [];
  const attachments: { vertex: number; binding: ClothBinding }[] = [];
  const rowYs = torsoRowYs(profile, BODY_ROWS, profile.neckY);
  const bodyPatch: ClothPatch = { start: 0, rows: BODY_ROWS, columns: BODY_COLUMNS };
  for (const y of rowYs) {
    for (let column = 0; column < bodyPatch.columns; column++) {
      points.push(new Vector3(...torsoPoint(profile, column / bodyPatch.columns * Math.PI * 2, y)));
    }
  }
  patches.push(bodyPatch);
  const rowAt = (y: number) => {
    let row = 0;
    while (row < BODY_ROWS - 1 && rowYs[row + 1] > y) row++;
    return row + Math.min(1, Math.max(0, (rowYs[row] - y) / Math.max(1e-9, rowYs[row] - rowYs[row + 1])));
  };
  const bodyBinding = (point: Vector3) => {
    const ellipse = torsoEllipseAt(profile, point.y);
    return gridBinding(bodyPatch, rowAt(point.y), Math.atan2(point.x / ellipse.a, point.z / ellipseDepth(ellipse, point.z)) / (2 * Math.PI) * bodyPatch.columns);
  };

  for (const part of parts) {
    if (part.finish === "band") continue;
    const position = part.geometry.getAttribute("position");
    const rest = part.geometry.userData.sewnPositions as Float32Array;
    const stitchRest = part.geometry.userData.sewnStitches as Vector3[][];
    let patch = bodyPatch;
    let bindings;
    if (part.clothGrid) {
      const grid = part.clothGrid.wrapped;
      patch = { start: points.length, rows: SLEEVE_ROWS, columns: SLEEVE_COLUMNS };
      const lastRow = grid.length - 1;
      const lastColumn = grid[0].length - 1;
      for (let row = 0; row <= patch.rows; row++) {
        for (let column = 0; column < patch.columns; column++) {
          points.push(grid[Math.round(row * lastRow / patch.rows)][Math.round(column * lastColumn / patch.columns)].clone());
        }
      }
      patches.push(patch);
      for (let column = 0; column < patch.columns; column++) {
        attachments.push({ vertex: patch.start + column, binding: bodyBinding(points[patch.start + column]) });
      }
      bindings = Array.from({ length: position.count }, (_, vertex) => gridBinding(patch,
        Math.floor(vertex / (lastColumn + 1)) / lastRow * patch.rows,
        vertex % (lastColumn + 1) / lastColumn * patch.columns));
      // Use the same field on both sides of the seam, including vertices between cage columns.
      for (let column = 0; column <= lastColumn; column++) bindings[column] = bodyBinding(grid[0][column]);
    } else {
      bindings = Array.from({ length: position.count }, (_, i) => bodyBinding(new Vector3().fromArray(rest, i * 3)));
    }
    surfaces.push({
      geometry: part.geometry, bindings, rest,
      isSleeve: !!part.clothGrid,
      supportVertexCount: part.clothGrid?.wrapped[0].length ?? 0,
      stitches: part.stitches, stitchRest,
      stitchBindings: stitchRest.map(line => line.map(point => part.clothGrid
        ? nearestBinding(point, points, patch) : bodyBinding(point))),
    });
  }
  const state = createClothState(points, patches, FABRIC_PRESETS[material]);
  state.attachments = attachments;
  state.bodyPatch = bodyPatch;
  state.sleevePatches = patches.slice(1);
  state.limbs = limbsOf(arms, profile.armpitY);
  const neckSeam = parts.find(part => part.finish === "band")?.geometry.userData.neckSeam as Vector3[] | undefined;
  if (neckSeam) pinNeckline(state, bodyPatch, rowYs, neckSeam, profile, body);
  // Irregular few-millimetre nudges (no mirror symmetry): real cloth never hangs perfectly even, and these seed
  // where the folds form, so the front, back and the two sides each fold in their own way.
  for (let vertex = 0; vertex < state.inverseMass.length; vertex++) {
    if (!state.inverseMass[vertex]) continue;
    const i = vertex * 3;
    const angle = Math.atan2(state.rest[i], state.rest[i + 2]);
    const turn = (angle / (2 * Math.PI) + 1) * 16;
    const nudge = 0.003 * (tileNoise(turn, state.rest[i + 1] * 30, 16, 1000, 5) - 0.5);
    state.positions[i] += Math.sin(angle) * nudge;
    state.positions[i + 2] += Math.cos(angle) * nudge;
  }
  state.previous.set(state.positions);
  return { state, surfaces, elapsed: 0, accumulator: 0, revision: 0 };
}
