import type { SavedButtons } from "@/types/buttons";
import type { DrapeTrims } from "@/types/drapeTrims";

/**
 * What of the garment's buttons the drape needs (G1): only buttons buttoned through a hole, with those holes, since only they hold
 * the cloth (`trimTacks`). Nothing buttoned gives undefined, so a garment with loose buttons is asked for, and kept, as before.
 */
export function buttonTrimsOf(saved: SavedButtons | null | undefined): DrapeTrims | undefined {
  const buttons = saved?.buttons.filter(({ holeId }) => holeId && saved.holes.some(({ id }) => id === holeId)) ?? [];
  if (!saved || !buttons.length) return undefined;
  const used = new Set(buttons.map(({ holeId }) => holeId));
  return { buttons: { kind: saved.kind, buttons, holes: saved.holes.filter(({ id }) => used.has(id)) } };
}
