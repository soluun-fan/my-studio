import type { PieceId } from "./pattern";

/** A part of the garment that takes one colour in the Parts & colours list (it may be cut from several pieces). */
export type ColourRegion = "body" | "collar" | "hood" | "sleeves" | "cuffs" | "bands" | "edging" | "sash" | "knots" | "pockets";

/** One row of the Parts & colours list: its pattern pieces as cut (`cut`, the ones a colour is set on) and the 3D parts drawn from them (`shown`). */
export type ColourRegionRow = { region: ColourRegion; cut: PieceId[]; shown: PieceId[] };
