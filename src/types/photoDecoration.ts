import type { DECORATION_VALUES } from "@/lib/ai/decorationValues";

/** What a decoration seen on a photographed garment is (D-82): an appliqué, embroidery, beading, lace, a badge, flower, bow, brooch or print panel. */
export type DecorationKind = (typeof DECORATION_VALUES.kind)[number];
/** Where on the garment the photo reader saw it. */
export type DecorationOn = (typeof DECORATION_VALUES.on)[number];
/** A box on a photo in shares (0–1) of its width (`left`, `right`) and height (`top`, `bottom`). */
export type DecorationBox = { left: number; top: number; right: number; bottom: number };
/** A point on a photo in shares of its width and height. */
type Share = { x: number; y: number };

/**
 * The wearer's body in a photo, kept so a box drawn on the photo can be found on the garment (D-82): the joints in shares of the
 * photo, its width over its height, and the garment's top and hem heights (shares; null: from the shoulders, or unseen).
 */
export type DecorationFrame = {
  aspect: number;
  joints: Record<"shoulderL" | "shoulderR" | "elbowL" | "elbowR" | "wristL" | "wristR" | "hipL" | "hipR", Share>;
  top: number | null;
  hem: number | null;
};

/**
 * Where a decoration lies on the garment, read off the body (D-82): the region; the wearer's side (`left` is the wearer's own);
 * on the torso, cm from the centre line (+ to the wearer's left) and the share of the way from the garment's top to its hem; on a
 * sleeve, cm down the arm from the shoulder joint; its width (cm) and height over width.
 */
export type DecorationSpot = {
  region: "front" | "back" | "sleeve" | "collar";
  side: "left" | "right";
  acrossCm: number;
  downShare: number;
  downCm: number;
  widthCm: number;
  aspect: number;
};

/** A decoration cut from the photo for the studio: what it is, where it lies, its picture (a small PNG data URL, its ground clear) and its colour. */
export type PhotoDecoration = { kind: DecorationKind; spot: DecorationSpot; src: string; hex?: string };
