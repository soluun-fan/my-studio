import type { ClothPieceId } from "./freePiece";
import type { GarmentKind, Point } from "./pattern";

/** How a button looks (G1, CLO's Button): its width (mm), two or four thread holes, and its colour. */
export type ButtonStyle = { sizeMm: number; holes: 2 | 4; colour: string };

/**
 * A buttonhole (G1): its middle (`at`, cm in the piece's 2D frame, as its outline is drawn), its slit length (mm) and which
 * way the slit runs (degrees from the piece's x axis: 0 across, 90 along the grain).
 */
export type Buttonhole = { id: `buttonhole-${number}`; piece: ClothPieceId; at: Point; lengthMm: number; angle: number };

/**
 * A button sewn on a piece at `at` (cm, the piece's 2D frame). `holeId` buttons it through that buttonhole: in 3D the button's
 * spot of cloth is held to the hole's (CLO's Buttoning); without it the button only sits on the cloth.
 */
export type Button = ButtonStyle & { id: `button-${number}`; piece: ClothPieceId; at: Point; holeId?: Buttonhole["id"] };

/** The buttons and buttonholes of a garment, with the kind of garment they belong to (as topstitches are kept). */
export type SavedButtons = { kind: GarmentKind; buttons: Button[]; holes: Buttonhole[] };

/** Where a button is on the draped cloth (m) and which way the cloth faces there, so it is drawn lying on it. */
export type DrapedButton = { position: [number, number, number]; normal: [number, number, number] };
