import { z } from "zod";
import type { ClothPieceId } from "@/types/freePiece";
import { pieceIdSchema } from "./pieceIdSchema";

/** A piece that becomes cloth: one the studio drafts (`PieceId`) or one drawn by hand (`free-<n>`, n up to 999). */
export const clothPieceIdSchema = z.custom<ClothPieceId>(
  (value) => typeof value === "string" && (pieceIdSchema.safeParse(value).success || /^free-[1-9]\d{0,2}$/.test(value)),
);
