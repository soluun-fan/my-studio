"use client";

import { useState } from "react";
import { stableJson } from "@/lib/format/stableJson";
import { currentGesture } from "./currentGesture";
import { editHistoryStep, type EditHistory, type EditPart, type HistoryWithApply } from "./editHistoryStep";

type Tracked<T> = EditHistory<T> & { key: string };

/**
 * Undo and redo over a value made of the studio's state (CLO's Edit ▸ Undo). It watches the value: each change becomes a step,
 * one per gesture, and undoing hands the earlier value to `restore`, which puts every part of the studio back at once.
 */
export function useEditHistory<T>(snapshot: T, restore: (snapshot: T) => void, partOf: (before: T, after: T) => EditPart): HistoryWithApply<T> {
  const key = stableJson(snapshot);
  // Read on every render so the gesture listeners are in place before the first edit.
  const gesture = currentGesture();
  const [history, setHistory] = useState<Tracked<T>>(() => ({ present: snapshot, past: [], future: [], gesture: null, key }));
  // A change made since the last render (React's "adjust state while rendering", no effect needed).
  if (key !== history.key) {
    const next = editHistoryStep(history, { kind: "change", snapshot, part: partOf(history.present, snapshot), gesture });
    setHistory({ ...next, key });
  }
  const move = (kind: "undo" | "redo") => {
    const next = editHistoryStep(history, { kind });
    if (next === history) return;
    setHistory({ ...next, key: stableJson(next.present) });
    restore(next.present);
  };
  return {
    apply: (next: T, part: EditPart) => {
      setHistory({ ...editHistoryStep(history, { kind: "apply", snapshot: next, part, gesture: currentGesture() }), key: stableJson(next) });
      restore(next);
    },
    undo: () => move("undo"),
    redo: () => move("redo"),
    /** What Undo and Redo would change, or null when there is nothing to undo or redo. */
    undoPart: history.past.at(-1)?.part ?? null,
    redoPart: history.future[0]?.part ?? null,
  };
}
