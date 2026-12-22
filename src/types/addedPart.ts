import type { PieceId, Point } from "./pattern";

/** Where a generated part is sewn on: an edge every garment of the kind may have, or the free edge of another part (tiers). */
export type PartEdge = "neckline" | "armhole" | "sleeveHem" | "waist" | "hem";

/** Fields every generated part has. `source`: seen in a photo, or added by the user in the studio. */
type PartBase = { id: `part-${number}`; name?: string; source: "photo" | "user" };

/**
 * A part sewn on along an edge: ruffle, tier, flounce, peplum, cape collar, bell or long cuff, contrast band. One recipe for them
 * all, so each number can be dragged: how far it hangs from the edge (`depth`, cm), how much longer it is cut than the edge it is
 * gathered into (`gather`, 1 = plain) and how much longer its free edge is than its sewn one (`flare`, 1 = straight).
 */
export type EdgePart = PartBase & { kind: "edge"; on: PartEdge | `part-${number}`; depth: number; gather: number; flare: number; look?: KeptLook };

/** A part sewn onto the front or back: a pocket, badge or yoke patch. `at`: its middle as shares (0–1) of the piece's width and height. */
export type PatchPart = PartBase & { kind: "patch"; on: "front" | "back"; at: Point; width: number; depth: number; look?: PatchLook };
/**
 * What a patch is (D-71): a plain pocket-like patch (none), an appliqué cut round or as a diamond, or a bow or ribbon tie made from a
 * folded strip and tacked on where the patch lies (its box is the tied bow's size).
 */
export type PatchLook = "circle" | "diamond" | "bow" | "ribbonTie";

/** An edge of a deel (or another open garment) that a binding can wrap (D-71): the front opening (энгэр), the collar's edge, the sleeve ends, the hem. */
export type TrimEdge = "opening" | "collarEdge" | "sleeveHem" | "hem";
/** Anywhere a part can be put: an edge, a deel's edge for a binding, or a side for a patch. */
export type PartPlace = PartEdge | TrimEdge | "front" | "back";
/** A contrast edge binding (эмжээр, D-71): a bias strip wrapping one edge, `width` cm showing on each face. */
export type BindingPart = PartBase & { kind: "binding"; on: TrimEdge; width: number };
/** Fabric knot buttons with their loops (товч, гогцоо, D-71), `count` of them at even spacing down the front opening, each made from bias tubing. */
export type KnotPart = PartBase & { kind: "knots"; on: "opening"; count: number };

/** A part generated from a few numbers (never from an AI's geometry): our code drafts it, sews it on and drapes it like any piece. */
export type AddedPart = EdgePart | PatchPart | BindingPart | KnotPart;
export type AddedPartId = AddedPart["id"];
/** A part before it has its id: any kind. */
export type NewAddedPart = AddedPart extends infer Part ? (Part extends AddedPart ? Omit<Part, "id"> : never) : never;

/**
 * How a part sewn along an edge is cut (cm), worked out by `partCut` from its numbers and the edge it is sewn to: `panels` equal
 * pieces to each of `rings` closed rings (two on sleeves and trouser legs), each `sewn` long at its sewn edge and `free` at its free
 * one, `depth` deep. `radius`: of the sewn edge's arc on a flounce (`flare` over 1); null on a straight strip.
 */
export type PartCut = { kind: "edge"; on: EdgePart["on"]; panels: number; rings: number; sewn: number; free: number; depth: number; radius: number | null; sailor?: SailorCut };
/**
 * A sailor collar's cut (D-67): `depth` deep at the back, narrowing in a straight line over the front to a tip at centre front. `front`:
 * the share of each half of the neckline that is the front's. Its two panels meet at centre front and back, mirror images of each other.
 */
export type SailorCut = { front: number };

/** Where a patch lies: the drafted piece it is sewn to and its box there (cm, the piece opened out: x grows to the wearer's left on a piece cut on the fold). `leg`: which of a pair of legs. */
export type PatchPlace = { kind: "patch"; piece: PieceId; leg?: "Left" | "Right"; left: number; right: number; top: number; bottom: number };
/**
 * How a binding is cut (D-71, cm): `strips` bias strips, each `length` long and `cutWidth` wide (four times the width that shows: the seam,
 * the front, the back and the turn under), joined end to end round `edgeLength` of edge. Every number ours: TODO(pattern-maker).
 */
export type BindingCut = { kind: "binding"; on: TrimEdge; width: number; edgeLength: number; strips: number; length: number; cutWidth: number };
/**
 * How knot buttons are cut (D-71, cm): bias tubing, `strips` strips `length` long and `cutWidth` wide, sewn into tubes, turned and then
 * cut into `count` lengths of `knotLength` (each tied into a knot) and `count` of `loopLength` (each folded into its loop); `at`: each
 * button's place as a share of the opening, from its top, `spacing` cm apart along it.
 */
export type KnotCut = { kind: "knots"; on: "opening"; count: number; knotLength: number; loopLength: number; cutWidth: number; at: number[]; spacing: number; strips: number; length: number };
export type PartShape = PartCut | PatchPlace | BindingCut | KnotCut;

/** What a generated part looks like, by its numbers and place: picks the name shown when it was given none. */
export type PartLook = "ruffle" | "tier" | "peplum" | "flounce" | "capeCollar" | "bellCuff" | "band" | "patch" | KeptLook | "flutterSleeve" | "capSleeve" | OrnamentLook;
/** The ornaments of D-71: a binding, knot buttons, and the patch looks. */
export type OrnamentLook = "binding" | "knots" | PatchLook;
/**
 * What a part was made as when its numbers alone cannot tell (D-67), kept however it is shaped: a frill is a narrow ruffle, a Peter Pan
 * collar a narrow flat collar, a sailor collar one cut deeper at the back.
 */
export type KeptLook = "frill" | "peterPanCollar" | "sailorCollar";
