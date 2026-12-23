import type { TeePhotoReading } from "@/types/ai";
import type { GarmentKind } from "@/types/pattern";
import type { PhotoGuides, PhotoMeasures, PhotoReview, PhotoReviewItem, ReviewField } from "@/types/photo";

type Field = TeePhotoReading["fit"];

const seen = (field: ReviewField, { confidence, source }: Pick<Field, "confidence" | "source">, note: "detected" | "estimated" = "detected"): PhotoReviewItem => ({
  field, confidence, note: source === "guessed" ? "guessed" : note,
});
const MEASURED = { confidence: "high", note: "measured" } as const;
/** A trim look a reading carries no answer for (one made before it was asked): asked as a guess. */
const UNREAD = { confidence: "low", source: "guessed" } as const;

/**
 * What the studio's review lists for a garment read from a photo: each style choice with how sure the AI was, and the length
 * and sleeve as measured on the body when the photo allowed it (`measures`), otherwise estimated from the AI's named lengths.
 * Skirts and trousers have no neckline or sleeve, a deel only its own standing collar; only a dress has a skirt sewn on. `guides`: the lines the user may drag on the photo;
 * a dress's sleeve is short or long, with no length to drag to (D-57), and an off-the-shoulder one has none.
 */
export function photoReview(reading: TeePhotoReading, kind: GarmentKind, measures: PhotoMeasures | null, guides: PhotoGuides | null = null): PhotoReview {
  const hasSleeve = kind !== "skirt" && kind !== "pants" && kind !== "vest";
  const isOffShoulder = kind === "dress" && reading.neckline.value === "off_shoulder";
  const sleeve: PhotoReviewItem[] = !hasSleeve || isOffShoulder ? [] : typeof measures?.sleeveAt === "number" ? [{ field: "sleeve", ...MEASURED }] : [seen("sleeve", reading.sleeve)];
  const neckline = kind === "tee" || kind === "dress" ? [seen("neckline", reading.neckline)] : [];
  const skirt = kind === "dress" ? [seen("skirt", reading.skirtShape)] : [];
  // A deel is nearly always worn with a sash, so one not seen is asked about; a dress only about a belt seen. A broad belt's
  // width is always asked: the reader called two of three 8 cm sashes wide (2026-12-22).
  const hasBelt = (kind === "dress" || kind === "deel") && reading.details.includes("belt");
  const belt: PhotoReviewItem[] = hasBelt ? [reading.beltWidth.value === "narrow" ? seen("belt", reading.beltWidth) : { field: "belt", confidence: "low", note: "estimated" }] : kind === "deel" ? [{ field: "belt", confidence: "low", note: "guessed" }] : [];
  // A deel's edging colour, knot buttons and cuffs, which the person can see on their own deel at a glance.
  const trims: PhotoReviewItem[] = kind === "deel" ? [seen("trim", reading.trimColour), ...(reading.trimColour.value === "contrast" ? [seen("trimWidth", reading.trimWidth ?? UNREAD)] : []), seen("buttons", reading.knotButtons), seen("cuff", reading.cuff)] : [];
  // What is worn at the waist and the sash's own surface (D-77), wherever the belt is asked.
  const beltLook: PhotoReviewItem[] = belt.length ? [seen("beltKind", reading.beltKind ?? UNREAD), seen("sashPattern", reading.sashPattern ?? UNREAD)] : [];
  // One ornament placed on it (D-79), when the reader said: a roundel, a border, sleeve bands or a badge.
  const motif: PhotoReviewItem[] = reading.placedMotif ? [seen("motif", reading.placedMotif)] : [];
  const length: PhotoReviewItem = measures?.hem ? { field: "length", ...MEASURED } : seen("length", reading.lengthClass, "estimated");
  const fit: PhotoReviewItem = measures?.fit ? { field: "fit", ...MEASURED } : seen("fit", reading.fit);
  return {
    items: [fit, ...neckline, ...skirt, ...belt, ...beltLook, ...sleeve, length, seen("fabric", reading.fabric), seen("print", reading.print), ...motif, ...trims],
    quality: measures?.quality ?? null,
    isPersonFound: measures !== null,
    ...(guides ? { guides: hasSleeve && kind !== "dress" ? guides : { ...guides, sleeveAt: null } } : {}),
  };
}
