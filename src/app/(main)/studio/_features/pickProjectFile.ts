"use client";

import type { FileAccessWindow, FileHandle } from "@/types/fileAccess";
import { PROJECT_FILE_TYPES } from "./projectFileTypes";

/** A file input's choice, or null when the dialog is closed without one. */
function chooseWithInput(): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.addEventListener("change", () => resolve(input.files?.[0] ?? null), { once: true });
    input.addEventListener("cancel", () => resolve(null), { once: true });
    input.click();
  });
}

/**
 * The open dialog (File ▸ Open): the chosen file's text, with its handle where the browser gives one so Save can write back to
 * it. Null when the user closes the dialog.
 */
export async function pickProjectFile(): Promise<{ text: string; handle: FileHandle | null; fileName: string } | null> {
  const picker = (window as FileAccessWindow).showOpenFilePicker;
  if (!picker) {
    const file = await chooseWithInput();
    return file ? { text: await file.text(), handle: null, fileName: file.name } : null;
  }
  try {
    const [handle] = await picker({ types: PROJECT_FILE_TYPES, multiple: false });
    const file = await handle.getFile();
    return { text: await file.text(), handle, fileName: file.name };
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") return null;
    throw error;
  }
}
