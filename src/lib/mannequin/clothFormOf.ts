import { VIEWER } from "@/lib/constants";
import type { DistanceField, Mannequin, MannequinRequest } from "@/types/mannequin";
import { buildMannequin } from "./buildMannequin";
import { distanceField } from "./distanceField";

/** Cloth hangs from just above the neck point to at least this far below it (m), or to this far below its own hem. */
const ABOVE_NECK = 0.065;
const LOWEST = 0.75;
const BELOW_HEM = 0.06;
/** Mannequins kept ready in this thread: the same one is dressed in one fabric after another. */
const REMEMBERED = 4;

const ready = new Map<string, { mannequin: Mannequin; field: DistanceField }>();

/** The mannequin with the distance field cloth falls on, made once and remembered for the next fabric. */
export function clothFormOf(request: MannequinRequest): { mannequin: Mannequin; field: DistanceField } {
  const { measurements: { chest, waist, hip, length }, mannequin: { kind, gender, display, pose } } = request;
  const key = [chest, waist, hip, length, kind, gender, display, pose].join("|");
  const known = ready.get(key);
  if (known) return known;
  const mannequin = buildMannequin(request);
  const field = distanceField(mannequin.surface, VIEWER.neckY - Math.max(LOWEST, length / 100 + BELOW_HEM), VIEWER.neckY + ABOVE_NECK);
  for (const oldest of ready.keys()) { if (ready.size < REMEMBERED) break; ready.delete(oldest); }
  ready.set(key, { mannequin, field });
  return { mannequin, field };
}
