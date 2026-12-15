import { projectFileSchema, type ProjectFile } from "./projectFileSchema";
import { PROJECT_FILE } from "./projectFileSettings";

/** Why a file could not be opened: not JSON or not ours, or ours from a newer studio. */
export type ProjectReadError = "unreadable" | "newer";

/** A project file's text checked in full; never throws. */
export function readProjectFile(text: string): { ok: true; project: ProjectFile } | { ok: false; error: ProjectReadError } {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: "unreadable" };
  }
  const parsed = projectFileSchema.safeParse(raw);
  if (parsed.success) return { ok: true, project: parsed.data };
  const version = (raw as { app?: unknown; version?: unknown } | null)?.version;
  const isOurs = (raw as { app?: unknown } | null)?.app === PROJECT_FILE.app;
  return { ok: false, error: isOurs && typeof version === "number" && version > PROJECT_FILE.version ? "newer" : "unreadable" };
}
