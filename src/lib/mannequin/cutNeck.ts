import type { Surface } from "@/types/mannequin";
import { VIEWER } from "@/lib/constants";
import { cutSurface } from "./cutSurface";

/** How steeply the cut rises from front to back (m per m): it runs under the jaw, square to a neck that leans forward. */
const RISE = 0.45;
/** Room (m) left between the cut and the underside of the chin, and the highest it may cross the middle of the neck. */
const UNDER_CHIN = 0.012;
const HIGHEST = 0.05;

/** Takes a body's head off just under the chin; the rim left is the neck's own outline. `above` is how far (m) a place at some height and depth lies above the cut. */
export function cutNeck(body: Surface) {
  const { positions, parts } = body;
  const slanted = (v: number) => positions[v * 3 + 1] + RISE * positions[v * 3 + 2];
  // The chin and jaw: where the head overhangs the neck. The cut passes below all of it.
  let front = -Infinity;
  for (let v = 0; v < parts.length; v++) if (parts[v] === "head") front = Math.max(front, positions[v * 3 + 2]);
  let jaw = VIEWER.neckY + HIGHEST + UNDER_CHIN;
  for (let v = 0; v < parts.length; v++) if (parts[v] === "head" && positions[v * 3 + 2] > front * 0.5) jaw = Math.min(jaw, slanted(v));
  // Worked out in this order, the cut stays bit for bit where cloth has always met it.
  return { ...cutSurface(body, (v) => (parts[v].startsWith("arm") ? -1 : slanted(v) - jaw + UNDER_CHIN)), above: (y: number, z: number) => y + RISE * z - jaw + UNDER_CHIN };
}
