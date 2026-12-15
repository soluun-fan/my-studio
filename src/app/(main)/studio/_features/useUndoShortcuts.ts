"use client";

import { useEffect } from "react";

/** Controls whose value is not text: Ctrl+Z there undoes the studio's last edit, not typing. */
const NOT_TEXT = new Set(["range", "checkbox", "radio", "color", "button"]);

const isTextField = (target: EventTarget | null) => target instanceof HTMLElement && (target.isContentEditable || target.tagName === "TEXTAREA"
  || (target instanceof HTMLInputElement && !NOT_TEXT.has(target.type)));

/**
 * Ctrl/Cmd+Z undoes, Ctrl/Cmd+Shift+Z and Ctrl+Y redo, as in CLO. In a text field the browser keeps its own undo of the typing.
 */
export function useUndoShortcuts(undo: () => void, redo: () => void) {
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.altKey || isTextField(event.target)) return;
      const key = event.key.toLowerCase();
      const isRedo = (key === "z" && event.shiftKey) || (key === "y" && event.ctrlKey && !event.shiftKey);
      if (!isRedo && !(key === "z" && !event.shiftKey)) return;
      event.preventDefault();
      if (isRedo) redo();
      else undo();
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, [undo, redo]);
}
