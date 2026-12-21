import type { PieceFabrics } from "@/types/drape";
import type { PieceContacts } from "@/types/layers";
import type { FabricId, FabricLooks, FabricTuning } from "@/types/fabric";
import type { MannequinSettings } from "@/types/garment3d";
import type { GarmentSpec } from "@/types/pattern";
import type { EditPart } from "./editHistoryStep";
import type { SavedPieceLayout } from "./pieceLayoutSchema";
import type { PickedDye } from "./savedDesignSchema";
import type { OutfitGarment } from "@/types/outfit";
import type { PieceFlags } from "@/types/pieceFlags";
import type { SavedTopstitches } from "@/types/trims";
import type { SavedButtons } from "@/types/buttons";

/** Everything the user has made in the studio, as one value: what Undo and Redo step through. */
export type StudioSnapshot = {
  spec: GarmentSpec; picked: PickedDye; material: FabricId; tuning?: FabricTuning; pieceFabrics?: PieceFabrics;
  colours: Partial<Record<FabricId, string>>; looks: FabricLooks; mannequin: MannequinSettings;
  /** Each piece's layer and extra collision thickness (plan D3). */
  pieceContacts?: PieceContacts;
  /** Pieces moved, turned or flipped on the 2D sheet (layout only). */
  layout?: SavedPieceLayout | null;
  /** Garments worn under this one, innermost first (plan D12). */
  outfit?: OutfitGarment[];
  /** Pieces hidden or locked (A5). */
  pieceFlags?: PieceFlags;
  /** Topstitches (G3, render only). */
  topstitches?: SavedTopstitches;
  /** Buttons and buttonholes (G1); buttoned ones hold the cloth. */
  buttons?: SavedButtons;
};

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** What kind of edit turned `before` into `after`: the first part that differs, in the order a user would name it. */
export function editPartOf(before: StudioSnapshot, after: StudioSnapshot): EditPart {
  const { freePieces: drawnBefore, pointMoves: movedBefore, outlineEdits: editedBefore, measurements: sizeBefore, pieceScales: scaledBefore, internalLines: linesBefore, seams: seamsBefore, ...styleBefore } = before.spec;
  const { freePieces: drawnAfter, pointMoves: movedAfter, outlineEdits: editedAfter, measurements: sizeAfter, pieceScales: scaledAfter, internalLines: linesAfter, seams: seamsAfter, ...styleAfter } = after.spec;
  if (!same(before.outfit ?? [], after.outfit ?? [])) return "outfit";
  if (!same(before.pieceFlags ?? {}, after.pieceFlags ?? {})) return "pieceFlags";
  if (!same(before.spec.addedParts ?? [], after.spec.addedParts ?? [])) return "addedPart";
  if (!same(drawnBefore, drawnAfter)) return "pieces";
  if (!same(linesBefore ?? null, linesAfter ?? null)) return "lines";
  if (!same(seamsBefore ?? null, seamsAfter ?? null)) return "seams";
  if (!same(movedBefore, movedAfter)) return "points";
  if (!same(editedBefore, editedAfter)) return "curves";
  if (!same(scaledBefore, scaledAfter) || !same(before.layout ?? null, after.layout ?? null)) return "transform";
  if (!same(sizeBefore, sizeAfter)) return "size";
  if (!same(styleBefore, styleAfter)) return "style";
  if (before.material !== after.material) return "fabric";
  if (!same(before.tuning, after.tuning)) return "physics";
  if (!same(before.pieceFabrics, after.pieceFabrics)) return "pieceFabric";
  if (!same(before.pieceContacts, after.pieceContacts)) return "layer";
  if (!same(before.topstitches ?? null, after.topstitches ?? null)) return "topstitch";
  if (!same(before.buttons ?? null, after.buttons ?? null)) return "buttons";
  if (!same(before.looks, after.looks)) return "look";
  if (!same(before.mannequin.armPose, after.mannequin.armPose) || !same(before.mannequin.legPose, after.mannequin.legPose) || before.mannequin.pose !== after.mannequin.pose) return "pose";
  if (!same(before.mannequin, after.mannequin)) return "avatar";
  return "colour";
}
