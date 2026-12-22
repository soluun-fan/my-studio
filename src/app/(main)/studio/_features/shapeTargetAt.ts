import type { ClothPieceId } from "@/types/freePiece";
import type { GarmentSpec } from "@/types/pattern";
import type { ShapeTarget } from "@/types/shaping";
import { shapeRange } from "./shapeRange";

/** What tapping a piece of the 3D garment takes hold of: the generated part it belongs to, the sleeves, or the garment's length. */
export function shapeTargetAt(spec: GarmentSpec, piece: ClothPieceId): ShapeTarget {
  const part = spec.addedParts?.find(({ id }) => id === (piece as string));
  if (part) return { kind: "part", id: part.id };
  const isSleeve = piece === "sleeve" || piece === "cuff";
  return isSleeve && shapeRange(spec, { kind: "sleeve" }, "long") ? { kind: "sleeve" } : { kind: "length" };
}
