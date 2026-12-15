"use client";

import type { FileAccessWindow, FileHandle } from "@/types/fileAccess";
import { PROJECT_FILE } from "./projectFileSettings";
import { PROJECT_FILE_TYPES } from "./projectFileTypes";

/** The project downloaded as a file, where the browser cannot write to one the user picks. */
function download(text: string, fileName: string) {
  const url = URL.createObjectURL(new Blob([text], { type: PROJECT_FILE.mimeType }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

/**
 * Writes the project (File ▸ Save / Save As): to `handle` when there is one, else to a file the user picks in the save dialog,
 * else as a download. Returns the handle to save to next time, "cancelled" when the dialog was closed, or null after a download.
 */
export async function writeProjectFile(text: string, name: string, handle: FileHandle | null): Promise<FileHandle | null | "cancelled"> {
  const picker = (window as FileAccessWindow).showSaveFilePicker;
  const suggestedName = `${name}${PROJECT_FILE.extension}`;
  let target = handle;
  if (!target) {
    if (!picker) {
      download(text, suggestedName);
      return null;
    }
    try {
      target = await picker({ suggestedName, types: PROJECT_FILE_TYPES });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return "cancelled";
      throw error;
    }
  }
  const writable = await target.createWritable();
  await writable.write(text);
  await writable.close();
  return target;
}
