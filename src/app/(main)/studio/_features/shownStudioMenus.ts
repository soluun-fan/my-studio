import type { StudioCommandId, StudioMenuEntry, StudioMenuKey } from "@/types/studioCommands";
import { PLANNED_COMMANDS } from "./plannedCommands";
import { STUDIO_MENUS } from "./studioMenus";

/**
 * The menus as shown: the catalogue without the commands still to be built. A removed entry's rule passes to the next
 * kept one, a menu never opens on a rule, and a menu left empty (Animation) is not shown at all.
 */
export function shownStudioMenus(
  planned: ReadonlySet<StudioCommandId> = PLANNED_COMMANDS,
): { key: StudioMenuKey; entries: StudioMenuEntry[] }[] {
  return STUDIO_MENUS.map(({ key, entries }) => {
    const kept: StudioMenuEntry[] = [];
    let hasPendingRule = false;
    for (const entry of entries) {
      if (planned.has(entry.id)) { hasPendingRule ||= Boolean(entry.separatorBefore); continue; }
      const separatorBefore = kept.length > 0 && (Boolean(entry.separatorBefore) || hasPendingRule);
      kept.push({ ...entry, separatorBefore });
      hasPendingRule = false;
    }
    return { key, entries: kept };
  }).filter(({ entries }) => entries.length > 0);
}
