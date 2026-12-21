/** What kind of edit a step was, so Undo and Redo can say what they will change. */
export type EditPart = "addedPart" | "pieces" | "lines" | "seams" | "points" | "curves" | "transform" | "size" | "style" | "fabric" | "colour" | "physics" | "pieceFabric" | "layer" | "pieceFlags" | "outfit" | "topstitch" | "buttons" | "look" | "avatar" | "pose" | "project";

/** One step back (or forward): the whole design as it was, and the kind of edit that left it. */
export type HistoryEntry<T> = { snapshot: T; part: EditPart };

/**
 * The edit history (CLO's Undo / Redo): the design now, the steps before it and the steps undone. `gesture` is the press or key
 * burst that made the last change: every change in one gesture (a slider or handle drag) is one step. Gesture 0 means no input
 * yet, so what the page restores on load is the start, not a step.
 */
export type EditHistory<T> = { present: T; past: HistoryEntry<T>[]; future: HistoryEntry<T>[]; gesture: number | null };

export type HistoryAction<T> =
  | { kind: "change" | "apply"; snapshot: T; part: EditPart; gesture: number }
  | { kind: "undo" }
  | { kind: "redo" };

/** The most steps kept; the oldest go first. */
const MOST_STEPS = 100;

/** The history after one change (or a whole state applied), undo or redo. Pure: the same history and action always give the same result. */
export function editHistoryStep<T>(history: EditHistory<T>, action: HistoryAction<T>): EditHistory<T> {
  const { present, past, future } = history;
  if (action.kind === "undo") {
    const back = past.at(-1);
    if (!back) return history;
    return { present: back.snapshot, past: past.slice(0, -1), future: [{ snapshot: present, part: back.part }, ...future], gesture: null };
  }
  if (action.kind === "redo") {
    const [ahead, ...rest] = future;
    if (!ahead) return history;
    return { present: ahead.snapshot, past: [...past, { snapshot: present, part: ahead.part }], future: rest, gesture: null };
  }
  const { snapshot, part, gesture } = action;
  // Before any input (the page loading what was saved) or within the gesture that made the last step: no new step. A state
  // applied whole (a project opened) is always a step of its own.
  if (action.kind === "change" && (gesture === 0 || gesture === history.gesture)) return { ...history, present: snapshot };
  return { present: snapshot, past: [...past, { snapshot: present, part }].slice(-MOST_STEPS), future: [], gesture };
}

/** What the menus and buttons need from a history: the two moves and what each would change (null: nothing to step to). */
export type HistoryControls = { undo: () => void; redo: () => void; undoPart: EditPart | null; redoPart: EditPart | null };

/** A history that can also put a whole new state in place as one named step (a project opened, a new one started). */
export type HistoryWithApply<T> = HistoryControls & { apply: (snapshot: T, part: EditPart) => void };
