"use client";

import { useEffect, useState } from "react";
import type { PatternProject } from "@/types/project";

/** Bounded project history. Selection and viewport changes do not create revisions. */
export function useProjectHistory(initial: PatternProject) {
  const [history, setHistory] = useState({ past: [] as PatternProject[], present: initial, future: [] as PatternProject[] });
  const commit = (next: PatternProject) => setHistory((h) => JSON.stringify(next) === JSON.stringify(h.present) ? h : ({ past: [...h.past, h.present].slice(-50), present: next, future: [] }));
  const undo = () => setHistory((h) => h.past.length ? ({ past: h.past.slice(0, -1), present: h.past.at(-1)!, future: [h.present, ...h.future] }) : h);
  const redo = () => setHistory((h) => h.future.length ? ({ past: [...h.past, h.present], present: h.future[0], future: h.future.slice(1) }) : h);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "z") return;
      if ((event.target as Element).closest("input, textarea, [contenteditable]")) return;
      event.preventDefault();
      if (event.shiftKey) redo(); else undo();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return { project: history.present, commit, undo, redo, canUndo: history.past.length > 0, canRedo: history.future.length > 0 };
}
