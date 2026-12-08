import { VIEWER } from "@/lib/constants";
import type { DistanceField, Mannequin, MannequinRequest } from "@/types/mannequin";
import { buildMannequin } from "./buildMannequin";
import { cutArm } from "./cutArm";
import { distanceField } from "./distanceField";

/** Cloth hangs from just above the neck point to at least this far below it (m), or to this far below its own hem. */
const ABOVE_NECK = 0.065;
const LOWEST = 0.75;
const BELOW_HEM = 0.06;
/** Mannequins kept ready in this thread: the same one is dressed in one fabric after another. */
const REMEMBERED = 4;

/** `trunk` is the field of the same mannequin with its arms taken off: what trunk pieces meet while they are sewn round it. */
type DressingForm = { mannequin: Mannequin; field: DistanceField; trunk: DistanceField };

const ready = new Map<string, DressingForm>();

/** The mannequin with the distance field cloth falls on, made once and remembered for the next fabric. */
export function clothFormOf(request: MannequinRequest): DressingForm {
  const { measurements: { chest, waist, hip, length }, mannequin: { kind, gender, display, pose } } = request;
  const key = [chest, waist, hip, length, kind, gender, display, pose].join("|");
  const known = ready.get(key);
  if (known) return known;
  const mannequin = buildMannequin(request);
  const lowY = VIEWER.neckY - Math.max(LOWEST, length / 100 + BELOW_HEM), highY = VIEWER.neckY + ABOVE_NECK;
  const field = distanceField(mannequin.surface, lowY, highY);
  const isArmless = kind === "form" && display === "torso";
  // Arms are taken off where they hang free: crossed ones lie in front of the chest.
  const free = isArmless || pose === "relaxed" ? mannequin : buildMannequin({ ...request, mannequin: { ...request.mannequin, pose: "relaxed" } });
  const bare = isArmless ? free.surface : free.arms.reduce((surface, arm) => cutArm(surface, free.landmarks.armpitY, arm, "armhole"), free.surface);
  const trunk = isArmless ? field : distanceField(bare, lowY, highY);
  for (const oldest of ready.keys()) { if (ready.size < REMEMBERED) break; ready.delete(oldest); }
  const form = { mannequin, field, trunk };
  ready.set(key, form);
  return form;
}
