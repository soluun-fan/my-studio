import { PROJECT_FILE } from "./projectFileSettings";

/** A project's name from the file it was saved as: the file name without the studio's ending (or a plain .json). */
export function projectNameOf(fileName: string): string {
  const name = fileName.endsWith(PROJECT_FILE.extension) ? fileName.slice(0, -PROJECT_FILE.extension.length) : fileName.replace(/\.json$/i, "");
  return name.trim().slice(0, PROJECT_FILE.nameMax) || fileName;
}
