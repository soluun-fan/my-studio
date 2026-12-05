import { DRAPE_PARTICLE_DISTANCE, HEM_TURN, NECKBAND_FINISHED_CM } from "@/lib/constants";
import { orientPanels } from "@/lib/drape/orientPanels";
import { weldPanels } from "@/lib/drape/weldPanels";
import type { DrapeMesh, StitchBinding } from "@/types/drape";
import type { ArmRig } from "@/types/garment3d";
import type { DraftedPattern, GarmentSpec, PieceId } from "@/types/pattern";
import { buildGarmentGeometry } from "./buildGarmentGeometry";
import { createGridLocator } from "./createGridLocator";
import { hemEdgeY } from "./hemEdgeY";
import { hemStitchBindings } from "./hemStitchBindings";
import { panelGeometry } from "./panelGeometry";
import { teeEdgeCurves } from "./teeEdgeCurves";
import { teePanelOutlines } from "./teePanelOutlines";
import type { GarmentPart } from "@/types/garment3d";

/**
 * The tee as one cloth to drape, the way CLO builds it: every flat pattern piece is meshed at the particle distance,
 * seams are welded point for point, and each triangle remembers its flat shape. The pieces start where the arranged
 * preview puts them (wrapped round the body or the posed arms); the simulation then lets the flat cloth find its drape.
 */
export function buildTeeDrape(spec: GarmentSpec, pattern: DraftedPattern, arms: ArmRig[] = [], spacing = DRAPE_PARTICLE_DISTANCE) {
  const arranged = buildGarmentGeometry(spec, pattern, arms);
  const pieceOf = (id: PieceId) => pattern.pieces.find((piece) => piece.id === id);
  const [front, back, sleeve, band] = (["front", "back", "sleeve", "neckband"] as const).map(pieceOf);
  arranged.parts.forEach((part) => part.geometry.dispose());
  if (!front || !back || !sleeve || !band) return { profile: arranged.profile, mesh: null, panels: [], parts: [], stitches: [] };

  const bandLength = band.outline[0].to.x / 100;
  const outlines = teePanelOutlines(teeEdgeCurves(front, back, sleeve), bandLength, NECKBAND_FINISHED_CM / 100, spacing);
  const { panels, particleCount } = weldPanels(outlines.panels, outlines.seams, spacing);

  const positions = new Float64Array(particleCount * 3);
  const shared = new Float64Array(particleCount);
  const layers = new Float64Array(particleCount).fill(1);
  const isBodice = new Uint8Array(particleCount);
  const isRib = new Uint8Array(particleCount);
  const located = panels.map((panel) => {
    const part = arranged.parts.find((candidate) => candidate.key === panel.key);
    if (!part?.grids) throw new Error(`No arrangement for ${panel.key}`);
    const locate = createGridLocator(part.grids);
    const isBand = panel.key === "neckband";
    const uvs = panel.points.map((point): [number, number] => (isBand ? [point.x, point.y] : [point.x, -point.y]));
    const hem = hemEdgeY(panel);
    const spots = uvs.map(([u, v]) => locate(u, v));
    panel.particleOf.forEach((particle, local) => {
      positions[particle * 3] += spots[local].wrapped.x;
      positions[particle * 3 + 1] += spots[local].wrapped.y;
      positions[particle * 3 + 2] += spots[local].wrapped.z;
      shared[particle]++;
      const plies = isBand || panel.points[local].y > hem(panel.points[local].x) - HEM_TURN ? 2 : 1;
      layers[particle] = Math.max(layers[particle], plies);
      if (panel.key === "front" || panel.key === "back") isBodice[particle] = 1;
      if (isBand) isRib[particle] = 1;
    });
    return { part, uvs, flat: spots.map((spot) => spot.flat) };
  });
  for (let particle = 0; particle < particleCount; particle++) {
    for (let axis = 0; axis < 3; axis++) positions[particle * 3 + axis] /= shared[particle] || 1;
    // Sewn seams carry their pressed allowances: an extra ply along the stitch line.
    if (shared[particle] > 1) layers[particle] = Math.max(layers[particle], 2);
  }
  // Wind every piece the same way, outward: the front panel's triangles must face +z (away from the body).
  orientPanels(panels, (panel) => {
    let facing = 0;
    for (let t = 0; t < panel.triangles.length; t += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => panel.particleOf[panel.triangles[t + k]] * 3);
      const ux = positions[b] - positions[a], uy = positions[b + 1] - positions[a + 1];
      const vx = positions[c] - positions[a], vy = positions[c + 1] - positions[a + 1];
      facing += ux * vy - uy * vx;
    }
    return facing > 0;
  });

  const triangles: number[] = [];
  const corners: number[] = [];
  for (const panel of panels) {
    for (const local of panel.triangles) {
      triangles.push(panel.particleOf[local]);
      corners.push(panel.points[local].x, panel.points[local].y);
    }
  }
  const isSeam = Uint8Array.from(shared, (pieces) => (pieces > 1 ? 1 : 0));
  const mesh: DrapeMesh = { positions, triangles: Uint32Array.from(triangles), corners: Float64Array.from(corners), layers, isBodice, isSeam, isRib };

  const stitches: StitchBinding[][] = panels.map((panel) =>
    panel.key === "front" || panel.key === "back" ? hemStitchBindings(panel, [0.014, 0.02]) : panel.key.startsWith("sleeve") ? hemStitchBindings(panel, [0.018]) : []);
  const parts: GarmentPart[] = panels.map((panel, k) => ({
    key: panel.key,
    pieceId: located[k].part.pieceId,
    // The back is seen from behind: its texture runs mirrored so the cloth's face reads the same way (denim's twill
    // rising to the right) on both sides of the garment.
    geometry: panelGeometry(panel, positions, located[k].flat, panel.key === "back" ? located[k].uvs.map(([u, v]): [number, number] => [-u, v]) : located[k].uvs),
    offset: located[k].part.offset,
    stitches: stitches[k].map((binding) => binding.line),
    patternLines: located[k].part.patternLines,
    finish: located[k].part.finish,
  }));
  return { profile: arranged.profile, mesh, panels, parts, stitches };
}
