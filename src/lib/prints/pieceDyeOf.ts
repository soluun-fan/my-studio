import type { FabricDye } from "@/types/fabric";
import type { ClothPieceId } from "@/types/freePiece";
import type { PrintPlan } from "@/types/prints";

/** A piece's colours as cut (D-72): its own where it has them, else the garment's. */
export function pieceDyeOf(garment: FabricDye, plan: PrintPlan | undefined, piece: ClothPieceId): FabricDye {
  const own = plan?.pieces?.[piece];
  return own ? { hex: own.hex ?? garment.hex, print: own.print ?? garment.print, printHex: own.printHex ?? garment.printHex } : garment;
}
