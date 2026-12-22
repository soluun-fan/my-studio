import type { AddedPart, PartLook } from "@/types/addedPart";

/** Gathered or flared less than this, a part reads as plain. */
const PLAIN = 1.15;
/** A plain part no deeper than this (cm) is a band; deeper round the neck, a cape collar. */
const BAND_CM = 8;

/** What a generated part looks like, by where it is sewn and its numbers: its name when it was given none (`pattern.pieces` in the dictionaries). */
export function partLookOf(part: AddedPart): PartLook {
  if (part.kind === "patch") return part.look ?? "patch";
  if (part.kind !== "edge") return part.kind;
  if (part.look) return part.look;
  // A part round a sleeveless armhole is a sleeve: plain, a cap; fuller, a flutter (D-67).
  if (part.on === "armhole") return part.gather < PLAIN && part.flare < PLAIN ? "capSleeve" : "flutterSleeve";
  const isPlain = part.gather < PLAIN && part.flare < PLAIN;
  if (isPlain && part.depth <= BAND_CM) return "band";
  if (part.on === "waist") return "peplum";
  if (part.on === "sleeveHem" && part.gather < PLAIN) return "bellCuff";
  if (part.on === "neckline" && part.gather < PLAIN) return "capeCollar";
  if (part.gather >= PLAIN) return part.on.startsWith("part-") ? "tier" : "ruffle";
  return part.flare >= PLAIN ? "flounce" : "tier";
}
