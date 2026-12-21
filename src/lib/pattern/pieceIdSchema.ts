import { z } from "zod";
import type { PieceId } from "@/types/pattern";

const PIECE_IDS: [PieceId, ...PieceId[]] = ["front", "back", "sleeve", "neckband", "skirtFront", "skirtBack", "pantsFront", "pantsBack", "waistband", "sash", "topBand", "armholeBand", "collar", "collarStand", "placket", "pocket", "cuff", "hood", "deelBody", "deelBack", "deelOuterFront", "deelInnerFront", "deelSleeve", "deelCollar", "facing", "hemBand"];

/** A pattern piece the studio drafts. */
export const pieceIdSchema = z.enum(PIECE_IDS);
