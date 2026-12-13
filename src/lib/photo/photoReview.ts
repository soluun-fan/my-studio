import type { TeePhotoReading } from "@/types/ai";
import type { GarmentKind } from "@/types/pattern";
import type { PhotoMeasures, PhotoReview, PhotoReviewItem, ReviewField } from "@/types/photo";

type Field = TeePhotoReading["fit"];

const seen = (field: ReviewField, { confidence, source }: Pick<Field, "confidence" | "source">, note: "detected" | "estimated" = "detected"): PhotoReviewItem => ({
  field, confidence, note: source === "guessed" ? "guessed" : note,
});
const MEASURED = { confidence: "high", note: "measured" } as const;

/**
 * What the studio's review lists for a garment read from a photo: each style choice with how sure the AI was, and the length
 * and sleeve as measured on the body when the photo allowed it (`measures`), otherwise estimated from the AI's named lengths.
 * Skirts and trousers have no sleeve; only a dress has a skirt sewn on.
 */
export function photoReview(reading: TeePhotoReading, kind: GarmentKind, measures: PhotoMeasures | null): PhotoReview {
  const hasSleeve = kind !== "skirt" && kind !== "pants";
  const sleeve: PhotoReviewItem[] = !hasSleeve ? [] : typeof measures?.sleeveAt === "number" ? [{ field: "sleeve", ...MEASURED }] : [seen("sleeve", reading.sleeve)];
  const skirt = kind === "dress" ? [seen("skirt", reading.skirtShape)] : [];
  const length: PhotoReviewItem = measures?.hem ? { field: "length", ...MEASURED } : seen("length", reading.lengthClass, "estimated");
  return {
    // A deel is drafted from its own form, with no fit or neckline to choose.
    items: [...(kind === "deel" ? [] : [seen("fit", reading.fit), seen("neckline", reading.neckline)]), ...skirt, ...sleeve, length, seen("fabric", reading.fabric), seen("print", reading.print)],
    quality: measures?.quality ?? null,
    isPersonFound: measures !== null,
  };
}
