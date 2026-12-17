import { designGarment } from "@/lib/garment/designGarment";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { seamGroups } from "@/lib/sewing/seamGroups";
import { seamLengths } from "@/lib/sewing/seamLengths";
import type { MannequinSettings } from "@/types/garment3d";
import type { Mannequin } from "@/types/mannequin";
import type { GarmentSpec } from "@/types/pattern";
import type { SeamGroup } from "@/types/seamList";

/** The mannequin only places the pieces; seam lengths come from the flat pattern, so a plain form does for measuring. */
const FORM: MannequinSettings = { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" };
/** Mannequins already built (about 0.8 s each), by what they were built for; the oldest goes past this many. */
const KEPT = 8;
const built = new Map<string, Mannequin>();

function mannequinFor(spec: GarmentSpec): Mannequin {
  const request = wearerOf(spec, FORM), key = JSON.stringify(request);
  const known = built.get(key);
  if (known) return known;
  if (built.size >= KEPT) built.delete(built.keys().next().value!);
  const mannequin = buildMannequin(request);
  built.set(key, mannequin);
  return mannequin;
}

/**
 * Every drafted seam of a garment as the seam list shows it (C4/C5, server only): sides' lengths as cut now, against the same
 * garment without hand edits, so only a seam an edit threw off reads as wrong. Seams sewn by hand and unpicked drafted seams are
 * left out here (the list adds the first from the 2D pattern and marks the second from `spec.seams.removed`).
 */
export function measureSeams(spec: GarmentSpec): SeamGroup[] {
  const mannequin = mannequinFor(spec);
  const asCut = { ...spec, seams: undefined };
  const asDrafted = { ...asCut, pointMoves: undefined, pieceScales: undefined, outlineEdits: undefined };
  const design = (each: GarmentSpec) => designGarment(each, draftPattern(each), mannequin);
  return seamGroups(seamLengths(design(asCut), design(asDrafted)));
}
