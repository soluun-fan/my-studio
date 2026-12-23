import { DEEL_DEMO_INPUT } from "@/lib/deel/deelDemoInput";
import { KIND_DEFAULT_LENGTH_CM } from "@/lib/constants";
import { KIND_PHOTO_LENGTHS_CM } from "@/lib/pattern/kindPhotoLengths";
import { TEE_PHOTO_LENGTHS_CM } from "@/lib/pattern/teePhotoLengths";
import { jacketFromReading } from "@/lib/pattern/jacketFromReading";
import type { TeePhotoReading } from "@/types/ai";
import type { Collar } from "@/types/collar";
import type { DressSleeve, GarmentSpec, StyleOptions } from "@/types/pattern";

/** Sleeves seen on a dress (D-57): short, three-quarter (D-81) and long as read; none when sleeveless or not seen. */
const dressSleeveOf = ({ sleeve, details }: TeePhotoReading): DressSleeve | undefined =>
  details.includes("sleeveless") || sleeve.source !== "detected" ? undefined : sleeve.value === "three_quarter" ? "threeQuarter" : sleeve.value;

/** A dress's neckline, skirt and sleeves as read, with a sash when a belt was seen (D-38). */
const dressStyle = (reading: TeePhotoReading): Partial<StyleOptions> => {
  const { neckline, skirtShape, details, beltWidth } = reading, dressSleeve = dressSleeveOf(reading);
  return {
    neckline: neckline.value === "off_shoulder" ? "offShoulder" : neckline.value,
    ...(skirtShape.value !== "straight" && { skirt: skirtShape.value }),
    ...(details.includes("belt") && { hasSash: true, sashWidth: beltWidth.value }),
    dressSleeve,
  };
};

/**
 * The collar read (plan E1); a collar named only among the details opens as the polo (D-49). A zip seen on a tee is a quarter zip
 * (D-53), on a mandarin collar when no collar was read. A hood seen opens as the hood (D-58), sewn to the whole neckline: no placket
 * or zip (a zip all the way down the front is not drafted).
 */
const collarOf = ({ collar, details }: TeePhotoReading): Pick<StyleOptions, "collar" | "closure"> => {
  if (details.includes("hood")) return { collar: "hood", closure: undefined };
  const read: Collar | undefined = collar.value !== "none" ? collar.value : details.includes("collar") ? "polo" : undefined;
  return details.includes("zip") ? { collar: read ?? "mandarin", closure: "zip" } : { collar: read, closure: undefined };
};

/** A skirt in the shape read (D-81): flared opens as the half circle, gathered as the dirndl; straight leaves no field. */
function skirtStyle(style: StyleOptions, { skirtShape }: TeePhotoReading): StyleOptions {
  const drafted: StyleOptions = { ...style };
  delete drafted.skirt;
  return skirtShape.value === "straight" ? drafted : { ...drafted, skirt: skirtShape.value };
}

/** Trousers in the leg shape read (D-56); a straight leg, as drafted, leaves no field. */
function legStyle(style: StyleOptions, { legShape }: TeePhotoReading): StyleOptions {
  const drafted: StyleOptions = { ...style };
  delete drafted.legShape;
  return legShape.value === "straight" ? drafted : { ...drafted, legShape: legShape.value };
}

/** The sleeve's cut as read (E1); one the reader only guessed at stays the plain set-in sleeve. */
const sleeveStyleRead = ({ sleeveStyle }: TeePhotoReading): StyleOptions["sleeveStyle"] =>
  sleeveStyle.source === "detected" && sleeveStyle.confidence !== "low" && sleeveStyle.value !== "setIn" ? sleeveStyle.value : undefined;

/**
 * Applies a photo reading to a spec. A tee takes fit, neckline, its hem style and slits (D-54), a chest pocket (D-55), a named sleeve length and a
 * body length (hip length keeps the spec's own); a dress, skirt or pair of trousers takes its fit and a named length, a dress also its neckline,
 * skirt, sash and sleeves; a deel its length, long sleeve and sash; a jacket what `jacketFromReading` says. Chest, waist and hip are
 * never touched. A garment the studio cannot draft
 * ("other") opens as the closest tee.
 */
export function readingToSpec(reading: TeePhotoReading, spec: GarmentSpec): GarmentSpec {
  const kind = reading.garment === "other" ? "tee" : reading.garment;
  const style = { ...spec.style, fit: reading.fit.value };

  // A deel (plan P1): its named length, its long sleeve (centre back to the wrist) and a sash when a belt is seen. Its collar, front
  // lapping to the right and plain sleeve end are how it is drafted; a collarless deel, a left opening or a hoof cuff are not yet.
  if (kind === "deel") {
    const sash = reading.details.includes("belt") ? { hasSash: true, sashWidth: reading.beltWidth.value } : {};
    const plain: StyleOptions = { ...style };
    delete plain.hasSash;
    delete plain.sashWidth;
    return {
      kind, deel: spec.deel,
      style: { ...plain, ...sash },
      measurements: { ...spec.measurements, length: KIND_PHOTO_LENGTHS_CM.deel[reading.lengthClass.value], sleeve: DEEL_DEMO_INPUT.measurements.sleeve },
    };
  }

  if (kind === "jacket") return jacketFromReading(reading, spec);

  if (kind !== "tee") {
    // A хантааз on a hanger has no body to measure its length against: a guessed length keeps its usual one (D-98).
    const isGuessedVest = kind === "vest" && reading.lengthClass.source === "guessed";
    const length = isGuessedVest ? KIND_DEFAULT_LENGTH_CM.vest : KIND_PHOTO_LENGTHS_CM[kind][reading.lengthClass.value];
    return {
      kind,
      style: kind === "dress" ? { ...style, ...dressStyle(reading) } : kind === "pants" ? legStyle(style, reading) : kind === "skirt" ? skirtStyle(style, reading) : style,
      measurements: { ...spec.measurements, length },
    };
  }

  // A tee keeps a crew or V neck; the open necklines are a dress's (the closest tee neck is the round one).
  const neck = reading.neckline.value, bodyLength = reading.bodyLength.value;
  // The hem as read replaces any set before: a level, closed hem leaves neither field.
  const unhemmed: StyleOptions = { ...style };
  delete unhemmed.hem;
  delete unhemmed.hasSideSlits;
  return {
    kind: "tee",
    style: {
      ...unhemmed, neckline: neck === "vneck" ? "vneck" : "crew", ...collarOf(reading),
      ...(reading.hemShape.value !== "straight" && { hem: reading.hemShape.value === "high_low" ? "highLow" : "shirttail" }),
      ...(reading.sideSlits.value === "slits" && { hasSideSlits: true }),
      sleeveStyle: sleeveStyleRead(reading),
      // Cuffs seen on long sleeves open as rib cuffs (E1); a short sleeve's band is its hem.
      hasCuffs: (reading.details.includes("cuffs") && reading.sleeve.value === "long") || undefined,
      // Pockets seen on a tee open as the chest pocket, the one a tee is drafted with (D-55); a hoodie's front pocket is another one.
      hasPocket: (reading.details.includes("pockets") && !reading.details.includes("hood")) || undefined,
    },
    measurements: {
      ...spec.measurements,
      sleeve: TEE_PHOTO_LENGTHS_CM.sleeve[reading.sleeve.value],
      length: bodyLength === "regular" ? spec.measurements.length : TEE_PHOTO_LENGTHS_CM.body[bodyLength],
    },
  };
}
