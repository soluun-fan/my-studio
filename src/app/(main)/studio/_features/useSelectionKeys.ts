"use client";

import { useEffect, useRef } from "react";

type Command = { run: () => void; isEnabled: boolean };
type SelectionCommands = Record<"select.all" | "select.none" | "piece.copy" | "piece.paste" | "piece.pasteMirror" | "piece.duplicate" | "piece.delete", Command>;

/** Keys typed into a field or a list's own controls stay theirs. */
const isTyping = (target: EventTarget | null) => target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName));

/** The command a key press asks for: Ctrl/Cmd with A, C, V (Shift for mirror), D; Delete or Backspace; Escape. */
const commandOf = (event: KeyboardEvent): keyof SelectionCommands | null => {
  const key = event.key.toLowerCase(), withCtrl = event.metaKey || event.ctrlKey;
  if (event.altKey) return null;
  if (!withCtrl) return key === "escape" ? "select.none" : key === "delete" || key === "backspace" ? "piece.delete" : null;
  if (key === "v") return event.shiftKey ? "piece.pasteMirror" : "piece.paste";
  return event.shiftKey ? null : ({ a: "select.all", c: "piece.copy", d: "piece.duplicate" } as const)[key as "a"] ?? null;
};

/**
 * The selection's keyboard shortcuts (CLO's Ctrl+A / C / V / D, Del, Esc). A key does something only when its command can run;
 * otherwise the browser keeps it (Ctrl+C still copies selected text, Esc still closes a menu).
 */
export function useSelectionKeys(commands: SelectionCommands) {
  const latest = useRef(commands);
  useEffect(() => { latest.current = commands; });
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if (isTyping(event.target) || event.defaultPrevented) return;
      const id = commandOf(event), command = id && latest.current[id];
      if (!command || !command.isEnabled) return;
      if (id === "piece.copy" && window.getSelection()?.toString()) return;
      event.preventDefault();
      command.run();
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, []);
}
