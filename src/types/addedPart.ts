import type { Point } from "./pattern";

/** Where a generated part is sewn on: an edge every garment of the kind may have, or the free edge of another part (tiers). */
export type PartEdge = "neckline" | "sleeveHem" | "waist" | "hem";

/** Fields every generated part has. `source`: seen in a photo, or added by the user in the studio. */
type PartBase = { id: `part-${number}`; name?: string; source: "photo" | "user" };

/**
 * A part sewn on along an edge: ruffle, tier, flounce, peplum, cape collar, bell or long cuff, contrast band. One recipe for them
 * all, so each number can be dragged: how far it hangs from the edge (`depth`, cm), how much longer it is cut than the edge it is
 * gathered into (`gather`, 1 = plain) and how much longer its free edge is than its sewn one (`flare`, 1 = straight).
 */
export type EdgePart = PartBase & { kind: "edge"; on: PartEdge | `part-${number}`; depth: number; gather: number; flare: number };

/** A part sewn onto the front or back: a pocket, badge or yoke patch. `at`: its middle as shares (0–1) of the piece's width and height. */
export type PatchPart = PartBase & { kind: "patch"; on: "front" | "back"; at: Point; width: number; depth: number };

/** A part generated from a few numbers (never from an AI's geometry): our code drafts it, sews it on and drapes it like any piece. */
export type AddedPart = EdgePart | PatchPart;
export type AddedPartId = AddedPart["id"];
