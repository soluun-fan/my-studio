import { z } from "zod";
export const pieceIdSchema = z.enum(["front", "back", "sleeve", "neckband", "skirtFront", "skirtBack", "pantsFront", "pantsBack", "waistband", "sash", "topBand"]);
