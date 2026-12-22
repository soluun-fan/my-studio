import { Vector3 } from "three";
import type { CutGarment } from "@/lib/garment/cutGarment";
import type { GarmentDesign, GarmentPiece } from "@/types/garment";
import type { ArmRig } from "@/types/garment3d";
import { panelShare } from "./panelShare";
import { partSurface, type PartSurface } from "./partSurface";
import { ringCurve, type RingCurve } from "./ringCurve";

/** Legs' parts start this far (m) to their own side of the middle, at least, so the two do not start through each other. */
const BETWEEN_LEGS = 0.006;

/** The way a part hangs: down, or along the arm it is on. */
function axisOf({ placement: { round } }: GarmentPiece, arms: readonly ArmRig[]): Vector3 {
  const arm = arms.find(({ side }) => round === (side === 1 ? "armLeft" : "armRight"));
  return round.startsWith("arm") && arm ? arm.elbow.clone().sub(arm.joint).normalize() : new Vector3(0, -1, 0);
}

/**
 * The garment's loose points with every generated part laid out from the seam it is sewn into, as that seam lies now: each panel's sewn
 * edge on the garment's, the rest hanging clear of it (`partSurface`), so nothing has to be drawn together through anything
 * else. A tier follows from the part it hangs from. A garment without parts comes back as it is.
 */
export function placeParts(design: GarmentDesign, cut: CutGarment, loose: Float64Array, arms: readonly ArmRig[]): Float64Array {
  if (!design.pieces.some((piece) => piece.part)) return loose;
  const positions = loose.slice(), surfaces = new Map<string, { surface: PartSurface; curve: RingCurve }>();
  const index = new Map(design.pieces.map((piece, k) => [piece.key, k]));
  const pointAt = (k: number, local: number) => new Vector3().fromArray(positions, (cut.first[k] + local) * 3);
  design.pieces.forEach((piece, k) => {
    const { part } = piece;
    if (!part) return;
    if (!surfaces.has(part.ring)) {
      const axis = axisOf(piece, arms), parent = part.on === undefined ? undefined : surfaces.get(part.on);
      const curve = parent?.curve ?? ringCurve(design.pieces.flatMap((panel, j) => (panel.part?.ring !== part.ring ? [] : design.seams.filter(({ a, b }) => a[0] === panel.key && a[1].startsWith("sewn") && b[0] !== panel.key).flatMap(({ a, b }) => {
        const base = index.get(b[0])!, own = panel.part!;
        return cut.edges[j][a[1]].map((local, i) => ({
          share: own.from + (own.to - own.from) * panelShare(own.cut, cut.panels[j].points[local], own.from, own.to).along, at: pointAt(base, cut.edges[base][b[1]][i]),
        }));
      }))), axis);
      surfaces.set(part.ring, { curve, surface: partSurface(part, curve, axis, parent?.surface) });
    }
    const { surface } = surfaces.get(part.ring)!, leg = /(Left|Right)$/.exec(part.ring)?.[1], isLeg = piece.placement.round === "trunk" && leg;
    cut.panels[k].points.forEach((point, local) => {
      const { along, down } = panelShare(part.cut, point, part.from, part.to);
      const at = surface.at(part.from + (part.to - part.from) * along, down);
      if (isLeg) {
        const side = leg === "Left" ? 1 : -1, x = at.x * side;
        // Squeezed towards the middle, never past it: folds keep their order.
        at.x = side * (x < BETWEEN_LEGS * 2 ? BETWEEN_LEGS + BETWEEN_LEGS * Math.exp(x / (BETWEEN_LEGS * 2) - 1) : x);
      }
      at.toArray(positions, (cut.first[k] + local) * 3);
    });
  });
  return positions;
}
