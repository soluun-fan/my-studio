import type { PieceFabrics } from "@/types/drape";
import type { FabricId, FabricLooks, FabricTuning } from "@/types/fabric";
import type { MannequinSettings } from "@/types/garment3d";
import type { GarmentSpec } from "@/types/pattern";
import type { EditPart } from "./editHistoryStep";
import type { PickedDye } from "./savedDesignSchema";

/** Everything the user has made in the studio, as one value: what Undo and Redo step through. */
export type StudioSnapshot = {
  spec: GarmentSpec; picked: PickedDye; material: FabricId; tuning?: FabricTuning; pieceFabrics?: PieceFabrics;
  colours: Partial<Record<FabricId, string>>; looks: FabricLooks; mannequin: MannequinSettings;
};

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** What kind of edit turned `before` into `after`: the first part that differs, in the order a user would name it. */
export function editPartOf(before: StudioSnapshot, after: StudioSnapshot): EditPart {
  const { pointMoves: movedBefore, measurements: sizeBefore, ...styleBefore } = before.spec;
  const { pointMoves: movedAfter, measurements: sizeAfter, ...styleAfter } = after.spec;
  if (!same(movedBefore, movedAfter)) return "points";
  if (!same(sizeBefore, sizeAfter)) return "size";
  if (!same(styleBefore, styleAfter)) return "style";
  if (before.material !== after.material) return "fabric";
  if (!same(before.tuning, after.tuning)) return "physics";
  if (!same(before.pieceFabrics, after.pieceFabrics)) return "pieceFabric";
  if (!same(before.looks, after.looks)) return "look";
  if (!same(before.mannequin.armPose, after.mannequin.armPose) || before.mannequin.pose !== after.mannequin.pose) return "pose";
  if (!same(before.mannequin, after.mannequin)) return "avatar";
  return "colour";
}
