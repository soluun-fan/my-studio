import type { DressingForm, MannequinRequest } from "@/types/mannequin";
import { buildMannequin } from "./buildMannequin";
import { dressingForm } from "./dressingForm";

/** Mannequins kept ready in this thread: the same one is dressed in one fabric after another. */
const REMEMBERED = 4;

const ready = new Map<string, DressingForm>();

/** The mannequin with the distance fields cloth falls on, made once and remembered for the next fabric. */
export function clothFormOf(request: MannequinRequest): DressingForm {
  const { measurements: { chest, waist, hip, length }, mannequin: settings } = request;
  // Every mannequin setting shapes the body: all of them are in the key (height was once left out, and every height got one body).
  const key = [chest, waist, hip, length, JSON.stringify(settings), ...(request.hasHood ? ["hood"] : [])].join("|");
  const { kind, display, pose, armPose, legPose } = settings;
  const known = ready.get(key);
  if (known) return known;
  const mannequin = buildMannequin(request);
  const isArmless = kind === "form" && display === "torso";
  const relaxed = isArmless || (pose === "relaxed" && !armPose && !legPose) ? mannequin : buildMannequin({ ...request, mannequin: { ...request.mannequin, pose: "relaxed", armPose: undefined, legPose: undefined } });
  const form = dressingForm(request, mannequin, relaxed);
  for (const oldest of ready.keys()) { if (ready.size < REMEMBERED) break; ready.delete(oldest); }
  ready.set(key, form);
  return form;
}
