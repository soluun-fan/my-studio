import type { TeePhotoReading, UndraftedDetail } from "@/types/ai";
import type { GarmentTypeMake } from "@/types/garmentType";
import { garmentTypeMakeOf } from "./garmentTypeMakeOf";

/** A choice the garment's name settles: as sure as a choice seen. */
const named = <Value,>(value: Value) => ({ value, confidence: "high" as const, source: "detected" as const });

/** The details read, with those the type's name says it has and less those its draft makes (a blazer's lapels). */
function detailsOf(read: readonly UndraftedDetail[], make: GarmentTypeMake): UndraftedDetail[] {
  const all = [...read, ...(make.details ?? []).filter((detail) => !read.includes(detail))];
  return all.filter((detail) => !(make.drafts ?? []).includes(detail));
}

/**
 * A photo reading as the garment its `garmentType` names is made (D-88): the drafted garment that type opens as, the details and
 * style choices its name settles (`GARMENT_TYPE_MAKES`), a cape collar named among the parts, trousers named as worn under a
 * jumpsuit. The type, the more particular word, wins over `garment` when the two disagree. Unchanged without a type, or for
 * "other_clothing" (a garment kept as `garment` read it) and "not_clothing".
 */
export function readingOfType(reading: TeePhotoReading): TeePhotoReading {
  const make = garmentTypeMakeOf(reading.garmentType);
  if (!make) return reading;
  const { sleeve, bodyLength, lengthClass, legShape, fit, collar, part, hasLegsUnder } = make;
  const parts = reading.parts ?? [];
  return {
    ...reading,
    garment: make.kind,
    details: detailsOf(reading.details, make).slice(0, 6),
    ...(sleeve && { sleeve: named(sleeve) }),
    ...(bodyLength && { bodyLength: named(bodyLength) }),
    ...(lengthClass && { lengthClass: named(lengthClass) }),
    ...(legShape && { legShape: named(legShape) }),
    ...(fit && { fit: named(fit) }),
    ...(collar && { collar: named(collar) }),
    ...(part && !parts.some(({ name }) => name === part) && {
      parts: [{ name: part, on: "neckline" as const, depth: "deep" as const, gather: "none" as const, flare: "full" as const, tiers: "one" as const, confidence: "high" as const }, ...parts].slice(0, 4),
    }),
    ...(hasLegsUnder && { lowerGarment: named("trousers" as const), lowerLength: named("long" as const), ...(fit && { lowerFit: named(fit) }) }),
  };
}
