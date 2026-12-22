import type { StudioCommandId } from "@/types/studioCommands";
import type { CommandStates } from "./createCommandStore";
import { STUDIO_MENUS } from "./studioMenus";

/** What the selection bar can offer for a picked piece: a studio command, or (2D only) a turn of its place on the sheet. */
export type PieceActionKey = "move" | "editPoints" | "flip" | "turn" | "mirror" | "duplicate" | "cut" | "resetPlace" | "hide" | "delete";
export type PieceAction = { key: PieceActionKey; command?: StudioCommandId; shortcut?: string; isOn?: boolean; isDanger?: boolean };

/** Each action's command, in the order the bar shows them; flip and turn change the piece's place directly. */
const ORDER: { key: PieceActionKey; command?: StudioCommandId; on: ("2d" | "3d")[] }[] = [
  { key: "move", command: "tool.transform", on: ["2d"] },
  { key: "editPoints", command: "tool.edit", on: ["2d"] },
  { key: "flip", on: ["2d"] },
  { key: "turn", on: ["2d"] },
  { key: "mirror", command: "pattern.symmetric", on: ["2d"] },
  { key: "duplicate", command: "piece.duplicate", on: ["2d", "3d"] },
  { key: "cut", command: "pattern.cutSew", on: ["2d"] },
  { key: "resetPlace", command: "piece.resetPlace", on: ["3d"] },
  { key: "hide", command: "piece.hide", on: ["2d", "3d"] },
  { key: "delete", command: "piece.delete", on: ["2d", "3d"] },
];

const shortcutOf = (id: StudioCommandId) => STUDIO_MENUS.flatMap(({ entries }) => entries).find((entry) => entry.id === id)?.shortcut;

/**
 * The actions the studio already has for the picked piece, as the bar beside it shows them: only commands available now (a drafted
 * piece cannot be deleted, only hidden; cut needs an internal line picked), with their shortcuts. `canPlace`: the piece may be
 * flipped and turned on the 2D sheet (not locked).
 */
export function pieceActionsOf(states: CommandStates, where: "2d" | "3d", canPlace: boolean): PieceAction[] {
  const actions: PieceAction[] = [];
  for (const { key, command, on } of ORDER) {
    if (!on.includes(where)) continue;
    if (!command) {
      if (canPlace) actions.push({ key });
      continue;
    }
    const state = states[command];
    if (!state?.isEnabled) continue;
    // Hide is offered only for a piece that can't be deleted: one control per job.
    if (key === "hide" && states["piece.delete"]?.isEnabled) continue;
    actions.push({ key, command, shortcut: shortcutOf(command), isOn: key === "move" || key === "editPoints" ? Boolean(state.isChecked) : undefined, isDanger: key === "delete" || key === "hide" });
  }
  return actions;
}
